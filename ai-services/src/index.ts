import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import Redis from 'ioredis';

// Import AI Services
import { AITaskAssistant } from './services/TaskAssistant';
import { RiskPredictor } from './services/RiskPredictor';
import { MeetingIntelligence } from './services/MeetingIntelligence';
import { MLModelManager } from './services/MLModelManager';
import { AIInsightsEngine } from './services/InsightsEngine';

// Import Routes
import taskAssistantRoutes from './routes/taskAssistant';
import riskPredictionRoutes from './routes/riskPrediction';
import meetingRoutes from './routes/meeting';
import insightsRoutes from './routes/insights';
import modelRoutes from './routes/models';

// Import Middleware
import { authMiddleware } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { logger } from './utils/logger';

dotenv.config();

class AIServer {
  private app: express.Application;
  private server: any;
  private io: SocketIOServer;
  private prisma: PrismaClient;
  private redis: Redis;
  private aiServices: {
    taskAssistant: AITaskAssistant;
    riskPredictor: RiskPredictor;
    meetingIntelligence: MeetingIntelligence;
    mlModelManager: MLModelManager;
    insightsEngine: AIInsightsEngine;
  };

  constructor() {
    this.app = express();
    this.server = createServer(this.app);
    this.io = new SocketIOServer(this.server, {
      cors: {
        origin: process.env.CORS_ORIGIN || "http://localhost:3000",
        methods: ["GET", "POST"]
      }
    });
    
    this.prisma = new PrismaClient();
    this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
    
    this.initializeAIServices();
    this.setupMiddleware();
    this.setupRoutes();
    this.setupSocketHandlers();
    this.setupErrorHandling();
  }

  private initializeAIServices() {
    this.aiServices = {
      taskAssistant: new AITaskAssistant(this.prisma, this.redis),
      riskPredictor: new RiskPredictor(this.prisma, this.redis),
      meetingIntelligence: new MeetingIntelligence(this.prisma, this.redis),
      mlModelManager: new MLModelManager(),
      insightsEngine: new AIInsightsEngine(this.prisma, this.redis)
    };
  }

  private setupMiddleware() {
    // Security
    this.app.use(helmet());
    this.app.use(cors({
      origin: process.env.CORS_ORIGIN || "http://localhost:3000",
      credentials: true
    }));

    // Rate limiting
    const limiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
      message: 'Too many AI requests from this IP, please try again later.'
    });
    this.app.use('/api/', limiter);

    // Logging
    this.app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));

    // Body parsing
    this.app.use(express.json({ limit: '50mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '50mb' }));

    // Authentication middleware for protected routes
    this.app.use('/api/', authMiddleware);
  }

  private setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        services: {
          database: 'connected',
          redis: 'connected',
          ai: 'ready'
        }
      });
    });

    // AI Service Routes
    this.app.use('/api/ai/tasks', taskAssistantRoutes);
    this.app.use('/api/ai/risk', riskPredictionRoutes);
    this.app.use('/api/ai/meeting', meetingRoutes);
    this.app.use('/api/ai/insights', insightsRoutes);
    this.app.use('/api/ai/models', modelRoutes);

    // Real-time AI endpoints
    this.app.post('/api/ai/chat', async (req, res) => {
      try {
        const { message, context, userId } = req.body;
        const response = await this.aiServices.taskAssistant.processChat(message, context, userId);
        res.json(response);
      } catch (error) {
        logger.error('AI Chat error:', error);
        res.status(500).json({ error: 'AI processing failed' });
      }
    });

    // Batch AI processing
    this.app.post('/api/ai/batch/analyze', async (req, res) => {
      try {
        const { projectId, analysisType } = req.body;
        const analysis = await this.aiServices.insightsEngine.performBatchAnalysis(projectId, analysisType);
        res.json(analysis);
      } catch (error) {
        logger.error('Batch analysis error:', error);
        res.status(500).json({ error: 'Batch analysis failed' });
      }
    });
  }

  private setupSocketHandlers() {
    this.io.on('connection', (socket) => {
      logger.info(`AI Socket connected: ${socket.id}`);

      // Real-time AI assistance
      socket.on('ai:ask', async (data) => {
        try {
          const { question, context, userId } = data;
          const response = await this.aiServices.taskAssistant.processRealTimeQuery(question, context, userId);
          socket.emit('ai:response', response);
        } catch (error) {
          logger.error('Real-time AI error:', error);
          socket.emit('ai:error', { message: 'AI processing failed' });
        }
      });

      // Real-time risk monitoring
      socket.on('ai:monitor_risk', async (data) => {
        try {
          const { projectId, userId } = data;
          const riskAnalysis = await this.aiServices.riskPredictor.monitorProjectRisk(projectId);
          socket.emit('ai:risk_update', riskAnalysis);
        } catch (error) {
          logger.error('Risk monitoring error:', error);
          socket.emit('ai:error', { message: 'Risk monitoring failed' });
        }
      });

      // Real-time insights generation
      socket.on('ai:generate_insights', async (data) => {
        try {
          const { projectId, userId } = data;
          const insights = await this.aiServices.insightsEngine.generateRealTimeInsights(projectId);
          socket.emit('ai:insights_update', insights);
        } catch (error) {
          logger.error('Insights generation error:', error);
          socket.emit('ai:error', { message: 'Insights generation failed' });
        }
      });

      // Meeting transcription and analysis
      socket.on('ai:process_meeting', async (data) => {
        try {
          const { audioData, meetingId, userId } = data;
          const analysis = await this.aiServices.meetingIntelligence.processAudioStream(audioData, meetingId);
          socket.emit('ai:meeting_analysis', analysis);
        } catch (error) {
          logger.error('Meeting processing error:', error);
          socket.emit('ai:error', { message: 'Meeting processing failed' });
        }
      });

      socket.on('disconnect', () => {
        logger.info(`AI Socket disconnected: ${socket.id}`);
      });
    });
  }

  private setupErrorHandling() {
    this.app.use(errorHandler);

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    });

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      process.exit(1);
    });
  }

  public async start() {
    const port = process.env.PORT || 3002;
    
    try {
      // Test database connection
      await this.prisma.$connect();
      logger.info('Database connected successfully');

      // Test Redis connection
      await this.redis.ping();
      logger.info('Redis connected successfully');

      // Initialize AI models
      await this.aiServices.mlModelManager.initializeModels();
      logger.info('AI models initialized successfully');

      // Start background tasks
      this.startBackgroundTasks();

      this.server.listen(port, () => {
        logger.info(`🤖 AI Services running on port ${port}`);
        logger.info(`🧠 AI Models: Loaded and ready`);
        logger.info(`🔮 Predictive Analytics: Active`);
        logger.info(`💡 Real-time Insights: Enabled`);
      });
    } catch (error) {
      logger.error('Failed to start AI server:', error);
      process.exit(1);
    }
  }

  private startBackgroundTasks() {
    // Schedule periodic model retraining
    setInterval(async () => {
      try {
        await this.aiServices.mlModelManager.checkModelDrift();
        await this.aiServices.riskPredictor.updatePredictionModels();
      } catch (error) {
        logger.error('Background task error:', error);
      }
    }, 60 * 60 * 1000); // Every hour

    // Schedule insights generation
    setInterval(async () => {
      try {
        await this.aiServices.insightsEngine.generatePeriodicInsights();
      } catch (error) {
        logger.error('Insights generation error:', error);
      }
    }, 30 * 60 * 1000); // Every 30 minutes

    logger.info('Background AI tasks scheduled');
  }

  public async shutdown() {
    logger.info('Shutting down AI server...');
    
    await this.prisma.$disconnect();
    await this.redis.quit();
    
    this.server.close(() => {
      logger.info('AI server shut down complete');
    });
  }
}

// Start the AI server
const aiServer = new AIServer();
aiServer.start();

// Graceful shutdown
process.on('SIGTERM', () => aiServer.shutdown());
process.on('SIGINT', () => aiServer.shutdown());

export default aiServer; 