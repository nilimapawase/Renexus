import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

interface RealTimeUser {
  id: string;
  name: string;
  avatar?: string;
  cursor?: { x: number; y: number };
  activeView?: string;
  lastActivity: string;
}

interface LiveChange {
  id: string;
  type: 'task' | 'project' | 'comment' | 'user_action';
  action: 'create' | 'update' | 'delete' | 'move';
  data: any;
  userId: string;
  userName: string;
  timestamp: string;
  projectId?: string;
}

interface RealTimeContextType {
  // Connection
  socket: Socket | null;
  isConnected: boolean;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error';

  // Users
  activeUsers: RealTimeUser[];
  currentUser: RealTimeUser | null;

  // Live Changes
  liveChanges: LiveChange[];
  addLiveChange: (change: Omit<LiveChange, 'id' | 'timestamp'>) => void;
  clearLiveChanges: () => void;

  // Collaboration
  joinProject: (projectId: string) => void;
  leaveProject: (projectId: string) => void;
  broadcastCursor: (position: { x: number; y: number }) => void;
  broadcastUserAction: (action: string, data: any) => void;
  
  // Document Collaboration (Yjs integration)
  joinDocument: (documentId: string) => void;
  leaveDocument: (documentId: string) => void;
  
  // Notifications
  sendNotification: (userId: string, notification: any) => void;
  
  // Voice/Video
  startVoiceCall: (projectId: string, participants: string[]) => void;
  joinVoiceCall: (callId: string) => void;
  leaveVoiceCall: () => void;
  
  // Screen Sharing
  startScreenShare: () => Promise<MediaStream | null>;
  stopScreenShare: () => void;
  
  // Utilities
  reconnect: () => void;
  disconnect: () => void;
}

const RealTimeContext = createContext<RealTimeContextType | undefined>(undefined);

interface RealTimeProviderProps {
  children: ReactNode;
}

export const RealTimeProvider: React.FC<RealTimeProviderProps> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  
  // State
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [activeUsers, setActiveUsers] = useState<RealTimeUser[]>([]);
  const [currentUser, setCurrentUser] = useState<RealTimeUser | null>(null);
  const [liveChanges, setLiveChanges] = useState<LiveChange[]>([]);
  
  // Refs
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const heartbeatIntervalRef = useRef<NodeJS.Interval>();
  const cursorThrottleRef = useRef<NodeJS.Timeout>();
  
  // Initialize socket connection
  useEffect(() => {
    if (isAuthenticated && user) {
      initializeSocket();
    } else {
      disconnectSocket();
    }

    return () => {
      disconnectSocket();
    };
  }, [isAuthenticated, user]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (heartbeatIntervalRef.current) {
        clearInterval(heartbeatIntervalRef.current);
      }
      if (cursorThrottleRef.current) {
        clearTimeout(cursorThrottleRef.current);
      }
    };
  }, []);

  const initializeSocket = () => {
    if (socket) {
      socket.disconnect();
    }

    setConnectionStatus('connecting');

    const newSocket = io(process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001', {
      auth: {
        token: localStorage.getItem('token'),
        userId: user?.id,
        userName: user?.name
      },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      maxReconnectionAttempts: 5
    });

    // Connection events
    newSocket.on('connect', () => {
      console.log('Real-time connection established');
      setIsConnected(true);
      setConnectionStatus('connected');
      
      // Set current user
      setCurrentUser({
        id: user?.id || '',
        name: user?.name || '',
        avatar: user?.profileImage,
        lastActivity: new Date().toISOString()
      });

      // Start heartbeat
      startHeartbeat(newSocket);
    });

    newSocket.on('disconnect', (reason) => {
      console.log('Real-time connection lost:', reason);
      setIsConnected(false);
      setConnectionStatus('disconnected');
      setActiveUsers([]);
      
      // Stop heartbeat
      if (heartbeatIntervalRef.current) {
        clearInterval(heartbeatIntervalRef.current);
      }

      // Auto-reconnect
      if (reason === 'io server disconnect') {
        // Server initiated disconnect, don't reconnect
        return;
      }
      
      scheduleReconnect();
    });

    newSocket.on('connect_error', (error) => {
      console.error('Real-time connection error:', error);
      setConnectionStatus('error');
      scheduleReconnect();
    });

    // User events
    newSocket.on('user-joined', (userData: RealTimeUser) => {
      setActiveUsers(prev => {
        const existing = prev.find(u => u.id === userData.id);
        if (existing) {
          return prev.map(u => u.id === userData.id ? userData : u);
        }
        return [...prev, userData];
      });
      
      addLiveChange({
        type: 'user_action',
        action: 'create',
        data: { action: 'joined', user: userData },
        userId: userData.id,
        userName: userData.name
      });
    });

    newSocket.on('user-left', (userId: string) => {
      setActiveUsers(prev => prev.filter(u => u.id !== userId));
      
      const user = activeUsers.find(u => u.id === userId);
      if (user) {
        addLiveChange({
          type: 'user_action',
          action: 'delete',
          data: { action: 'left', userId },
          userId,
          userName: user.name
        });
      }
    });

    newSocket.on('user-cursor', (data: { userId: string; position: { x: number; y: number } }) => {
      setActiveUsers(prev => prev.map(u => 
        u.id === data.userId 
          ? { ...u, cursor: data.position, lastActivity: new Date().toISOString() }
          : u
      ));
    });

    newSocket.on('user-activity', (data: { userId: string; activity: string }) => {
      setActiveUsers(prev => prev.map(u => 
        u.id === data.userId 
          ? { ...u, activeView: data.activity, lastActivity: new Date().toISOString() }
          : u
      ));
    });

    // Project events
    newSocket.on('project-update', (data: any) => {
      addLiveChange({
        type: 'project',
        action: 'update',
        data,
        userId: data.userId,
        userName: data.userName,
        projectId: data.projectId
      });
    });

    // Task events
    newSocket.on('task-created', (data: any) => {
      addLiveChange({
        type: 'task',
        action: 'create',
        data,
        userId: data.userId,
        userName: data.userName,
        projectId: data.projectId
      });
    });

    newSocket.on('task-updated', (data: any) => {
      addLiveChange({
        type: 'task',
        action: 'update',
        data,
        userId: data.userId,
        userName: data.userName,
        projectId: data.projectId
      });
    });

    newSocket.on('task-deleted', (data: any) => {
      addLiveChange({
        type: 'task',
        action: 'delete',
        data,
        userId: data.userId,
        userName: data.userName,
        projectId: data.projectId
      });
    });

    newSocket.on('task-moved', (data: any) => {
      addLiveChange({
        type: 'task',
        action: 'move',
        data,
        userId: data.userId,
        userName: data.userName,
        projectId: data.projectId
      });
    });

    // Comment events
    newSocket.on('comment-added', (data: any) => {
      addLiveChange({
        type: 'comment',
        action: 'create',
        data,
        userId: data.userId,
        userName: data.userName,
        projectId: data.projectId
      });
    });

    // Notification events
    newSocket.on('notification', (notification: any) => {
      // Handle real-time notifications
      console.log('Real-time notification:', notification);
    });

    setSocket(newSocket);
  };

  const disconnectSocket = () => {
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }
    setIsConnected(false);
    setConnectionStatus('disconnected');
    setActiveUsers([]);
    setCurrentUser(null);
  };

  const scheduleReconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    reconnectTimeoutRef.current = setTimeout(() => {
      if (isAuthenticated && user) {
        initializeSocket();
      }
    }, 3000);
  };

  const startHeartbeat = (socket: Socket) => {
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
    }

    heartbeatIntervalRef.current = setInterval(() => {
      if (socket.connected) {
        socket.emit('heartbeat', { timestamp: Date.now() });
      }
    }, 30000); // Every 30 seconds
  };

  // Live changes management
  const addLiveChange = (change: Omit<LiveChange, 'id' | 'timestamp'>) => {
    const newChange: LiveChange = {
      ...change,
      id: `${Date.now()}-${Math.random()}`,
      timestamp: new Date().toISOString()
    };

    setLiveChanges(prev => {
      const updated = [newChange, ...prev];
      // Keep only last 50 changes
      return updated.slice(0, 50);
    });

    // Auto-clear old changes after 5 minutes
    setTimeout(() => {
      setLiveChanges(prev => prev.filter(c => c.id !== newChange.id));
    }, 5 * 60 * 1000);
  };

  const clearLiveChanges = () => {
    setLiveChanges([]);
  };

  // Collaboration functions
  const joinProject = (projectId: string) => {
    if (socket && isConnected) {
      socket.emit('join-project', { projectId, userId: user?.id });
    }
  };

  const leaveProject = (projectId: string) => {
    if (socket && isConnected) {
      socket.emit('leave-project', { projectId, userId: user?.id });
    }
  };

  const broadcastCursor = (position: { x: number; y: number }) => {
    if (!socket || !isConnected) return;

    // Throttle cursor updates
    if (cursorThrottleRef.current) {
      clearTimeout(cursorThrottleRef.current);
    }

    cursorThrottleRef.current = setTimeout(() => {
      socket.emit('cursor-move', {
        userId: user?.id,
        position,
        timestamp: Date.now()
      });
    }, 100); // Throttle to 10fps
  };

  const broadcastUserAction = (action: string, data: any) => {
    if (socket && isConnected) {
      socket.emit('user-action', {
        userId: user?.id,
        userName: user?.name,
        action,
        data,
        timestamp: Date.now()
      });
    }
  };

  // Document collaboration
  const joinDocument = (documentId: string) => {
    if (socket && isConnected) {
      socket.emit('join-document', { documentId, userId: user?.id });
    }
  };

  const leaveDocument = (documentId: string) => {
    if (socket && isConnected) {
      socket.emit('leave-document', { documentId, userId: user?.id });
    }
  };

  // Notifications
  const sendNotification = (userId: string, notification: any) => {
    if (socket && isConnected) {
      socket.emit('send-notification', {
        targetUserId: userId,
        notification,
        fromUserId: user?.id,
        fromUserName: user?.name
      });
    }
  };

  // Voice/Video calls
  const startVoiceCall = (projectId: string, participants: string[]) => {
    if (socket && isConnected) {
      socket.emit('start-voice-call', {
        projectId,
        participants,
        initiatorId: user?.id,
        initiatorName: user?.name
      });
    }
  };

  const joinVoiceCall = (callId: string) => {
    if (socket && isConnected) {
      socket.emit('join-voice-call', {
        callId,
        userId: user?.id,
        userName: user?.name
      });
    }
  };

  const leaveVoiceCall = () => {
    if (socket && isConnected) {
      socket.emit('leave-voice-call', {
        userId: user?.id
      });
    }
  };

  // Screen sharing
  const startScreenShare = async (): Promise<MediaStream | null> => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });

      if (socket && isConnected) {
        socket.emit('start-screen-share', {
          userId: user?.id,
          userName: user?.name
        });
      }

      return stream;
    } catch (error) {
      console.error('Failed to start screen share:', error);
      return null;
    }
  };

  const stopScreenShare = () => {
    if (socket && isConnected) {
      socket.emit('stop-screen-share', {
        userId: user?.id
      });
    }
  };

  // Utility functions
  const reconnect = () => {
    if (isAuthenticated && user) {
      initializeSocket();
    }
  };

  const disconnect = () => {
    disconnectSocket();
  };

  const contextValue: RealTimeContextType = {
    // Connection
    socket,
    isConnected,
    connectionStatus,

    // Users
    activeUsers,
    currentUser,

    // Live Changes
    liveChanges,
    addLiveChange,
    clearLiveChanges,

    // Collaboration
    joinProject,
    leaveProject,
    broadcastCursor,
    broadcastUserAction,

    // Document Collaboration
    joinDocument,
    leaveDocument,

    // Notifications
    sendNotification,

    // Voice/Video
    startVoiceCall,
    joinVoiceCall,
    leaveVoiceCall,

    // Screen Sharing
    startScreenShare,
    stopScreenShare,

    // Utilities
    reconnect,
    disconnect
  };

  return (
    <RealTimeContext.Provider value={contextValue}>
      {children}
    </RealTimeContext.Provider>
  );
};

export const useRealTime = (): RealTimeContextType => {
  const context = useContext(RealTimeContext);
  if (!context) {
    throw new Error('useRealTime must be used within a RealTimeProvider');
  }
  return context;
}; 