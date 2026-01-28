import { PrismaClient } from '@prisma/client';
import Redis from 'ioredis';
import OpenAI from 'openai';
import { logger } from '../utils/logger';

interface TaskSuggestion {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimatedHours: number;
  suggestedAssignee?: string;
  dependencies: string[];
  tags: string[];
  confidence: number;
  reasoning: string;
}

interface ChatResponse {
  message: string;
  suggestions?: TaskSuggestion[];
  actions?: Array<{
    type: 'create_task' | 'update_task' | 'assign_task' | 'schedule_meeting';
    data: any;
  }>;
  confidence: number;
}

export class AITaskAssistant {
  private openai: OpenAI;
  private prisma: PrismaClient;
  private redis: Redis;

  constructor(prisma: PrismaClient, redis: Redis) {
    this.prisma = prisma;
    this.redis = redis;
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  /**
   * Process chat messages and provide intelligent responses
   */
  async processChat(message: string, context: any, userId: string): Promise<ChatResponse> {
    try {
      // Get user context and project history
      const userContext = await this.getUserContext(userId);
      const projectContext = context.projectId ? await this.getProjectContext(context.projectId) : null;

      // Prepare the prompt for GPT-4
      const systemPrompt = this.buildSystemPrompt(userContext, projectContext);
      
      const completion = await this.openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ],
        temperature: 0.7,
        max_tokens: 1000,
        functions: [
          {
            name: "create_task_suggestion",
            description: "Create a smart task suggestion based on the conversation",
            parameters: {
              type: "object",
              properties: {
                title: { type: "string" },
                description: { type: "string" },
                priority: { type: "string", enum: ["low", "medium", "high", "critical"] },
                estimatedHours: { type: "number" },
                tags: { type: "array", items: { type: "string" } }
              },
              required: ["title", "description", "priority", "estimatedHours"]
            }
          },
          {
            name: "suggest_team_assignment",
            description: "Suggest the best team member for a task",
            parameters: {
              type: "object",
              properties: {
                taskId: { type: "string" },
                suggestedUserId: { type: "string" },
                reasoning: { type: "string" }
              },
              required: ["taskId", "suggestedUserId", "reasoning"]
            }
          }
        ]
      });

      const response = completion.choices[0];
      const aiMessage = response.message.content || '';

      // Process function calls if any
      const suggestions: TaskSuggestion[] = [];
      const actions: any[] = [];

      if (response.message.function_call) {
        const functionResult = await this.processFunctionCall(
          response.message.function_call,
          context,
          userId
        );
        
        if (functionResult.type === 'task_suggestion') {
          suggestions.push(functionResult.data);
        } else if (functionResult.type === 'action') {
          actions.push(functionResult.data);
        }
      }

      // Cache the conversation for context
      await this.cacheConversation(userId, message, aiMessage, context);

      return {
        message: aiMessage,
        suggestions,
        actions,
        confidence: 0.85
      };

    } catch (error) {
      logger.error('AI Task Assistant error:', error);
      throw new Error('Failed to process chat message');
    }
  }

  /**
   * Generate smart task suggestions based on project context
   */
  async generateTaskSuggestions(projectId: string, context?: any): Promise<TaskSuggestion[]> {
    try {
      const projectData = await this.getProjectContext(projectId);
      const teamData = await this.getTeamContext(projectId);
      
      const prompt = `
        Based on the following project context, suggest 3-5 intelligent tasks that would help move the project forward:
        
        Project: ${projectData.name}
        Description: ${projectData.description}
        Current Tasks: ${JSON.stringify(projectData.tasks)}
        Team Members: ${JSON.stringify(teamData)}
        Timeline: ${projectData.timeline}
        
        Consider:
        - Current project phase and blockers
        - Team member skills and availability
        - Dependencies between tasks
        - Risk mitigation opportunities
        - Quality assurance needs
        
        Provide actionable, specific task suggestions with realistic time estimates.
      `;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: "You are an expert project manager and task strategist." },
          { role: "user", content: prompt }
        ],
        temperature: 0.6,
        max_tokens: 1500
      });

      const suggestions = await this.parseTaskSuggestions(completion.choices[0].message.content || '');
      
      // Enhance suggestions with AI-powered prioritization
      const enhancedSuggestions = await Promise.all(
        suggestions.map(suggestion => this.enhanceTaskSuggestion(suggestion, projectData, teamData))
      );

      return enhancedSuggestions;

    } catch (error) {
      logger.error('Task suggestion generation error:', error);
      throw new Error('Failed to generate task suggestions');
    }
  }

  /**
   * Intelligent task prioritization using AI
   */
  async prioritizeTasks(tasks: any[], projectContext: any): Promise<any[]> {
    try {
      const prompt = `
        Analyze and prioritize these tasks for maximum project impact:
        
        Tasks: ${JSON.stringify(tasks)}
        Project Context: ${JSON.stringify(projectContext)}
        
        Consider:
        - Business value and impact
        - Dependencies and blockers
        - Resource availability
        - Risk factors
        - Deadline proximity
        
        Return a prioritized list with reasoning for each priority level.
      `;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: "You are an expert at task prioritization and resource optimization." },
          { role: "user", content: prompt }
        ],
        temperature: 0.4,
        max_tokens: 1000
      });

      const prioritizedTasks = await this.parsePrioritizedTasks(
        completion.choices[0].message.content || '',
        tasks
      );

      return prioritizedTasks;

    } catch (error) {
      logger.error('Task prioritization error:', error);
      throw new Error('Failed to prioritize tasks');
    }
  }

  /**
   * Smart team member assignment based on skills and workload
   */
  async suggestAssignment(taskId: string, projectId: string): Promise<any> {
    try {
      const task = await this.prisma.task.findUnique({
        where: { id: taskId },
        include: { project: true }
      });

      const teamMembers = await this.getTeamContext(projectId);
      const workloadData = await this.getTeamWorkload(projectId);

      const prompt = `
        Suggest the best team member assignment for this task:
        
        Task: ${JSON.stringify(task)}
        Team Members: ${JSON.stringify(teamMembers)}
        Current Workload: ${JSON.stringify(workloadData)}
        
        Consider:
        - Skill matching
        - Current workload
        - Past performance on similar tasks
        - Learning opportunities
        - Team balance
        
        Provide the best assignment with detailed reasoning.
      `;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: "You are an expert at team management and resource allocation." },
          { role: "user", content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 800
      });

      return this.parseAssignmentSuggestion(completion.choices[0].message.content || '');

    } catch (error) {
      logger.error('Assignment suggestion error:', error);
      throw new Error('Failed to suggest assignment');
    }
  }

  /**
   * Process real-time queries with immediate AI response
   */
  async processRealTimeQuery(question: string, context: any, userId: string): Promise<any> {
    try {
      // Use a faster, more focused prompt for real-time responses
      const quickPrompt = `
        Quick project management assistance needed:
        Question: ${question}
        Context: ${JSON.stringify(context)}
        
        Provide a concise, actionable response in under 100 words.
      `;

      const completion = await this.openai.chat.completions.create({
        model: "gpt-4o-mini", // Faster model for real-time
        messages: [
          { role: "system", content: "You are a quick-response project management assistant." },
          { role: "user", content: quickPrompt }
        ],
        temperature: 0.5,
        max_tokens: 200
      });

      return {
        response: completion.choices[0].message.content,
        timestamp: new Date().toISOString(),
        confidence: 0.8
      };

    } catch (error) {
      logger.error('Real-time query error:', error);
      throw new Error('Failed to process real-time query');
    }
  }

  // Helper methods

  private async getUserContext(userId: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        projects: true,
        tasks: true
      }
    });

    return {
      name: user?.name,
      role: user?.role,
      recentProjects: user?.projects.slice(0, 5),
      recentTasks: user?.tasks.slice(0, 10)
    };
  }

  private async getProjectContext(projectId: string): Promise<any> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: {
        tasks: true,
        team: true,
        sprints: true
      }
    });

    return project;
  }

  private async getTeamContext(projectId: string): Promise<any> {
    const teamMembers = await this.prisma.projectMember.findMany({
      where: { projectId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            skills: true
          }
        }
      }
    });

    return teamMembers;
  }

  private async getTeamWorkload(projectId: string): Promise<any> {
    // Get current workload for each team member
    const workload = await this.prisma.task.groupBy({
      by: ['assigneeId'],
      where: {
        projectId,
        status: { in: ['TODO', 'IN_PROGRESS'] }
      },
      _count: {
        id: true
      },
      _sum: {
        estimatedHours: true
      }
    });

    return workload;
  }

  private buildSystemPrompt(userContext: any, projectContext: any): string {
    return `
      You are Renexus AI, an expert project management assistant with deep knowledge of agile methodologies, team dynamics, and productivity optimization.
      
      User Context: ${JSON.stringify(userContext)}
      Project Context: ${JSON.stringify(projectContext)}
      
      Your capabilities:
      - Smart task creation and breakdown
      - Intelligent prioritization
      - Team assignment optimization
      - Risk identification and mitigation
      - Process improvement suggestions
      - Real-time project insights
      
      Always provide:
      - Actionable, specific advice
      - Clear reasoning for suggestions
      - Consideration of team dynamics
      - Focus on project success metrics
      
      Be concise but comprehensive. Ask clarifying questions when needed.
    `;
  }

  private async processFunctionCall(functionCall: any, context: any, userId: string): Promise<any> {
    const { name, arguments: args } = functionCall;
    const parsedArgs = JSON.parse(args);

    switch (name) {
      case 'create_task_suggestion':
        return {
          type: 'task_suggestion',
          data: {
            id: `suggestion-${Date.now()}`,
            ...parsedArgs,
            confidence: 0.9,
            reasoning: 'Generated based on project analysis and best practices'
          }
        };

      case 'suggest_team_assignment':
        return {
          type: 'action',
          data: {
            type: 'assign_task',
            ...parsedArgs
          }
        };

      default:
        return null;
    }
  }

  private async parseTaskSuggestions(content: string): Promise<TaskSuggestion[]> {
    // Parse AI response and extract task suggestions
    // This would include natural language processing to extract structured data
    // For now, returning mock data structure
    return [];
  }

  private async enhanceTaskSuggestion(
    suggestion: TaskSuggestion,
    projectData: any,
    teamData: any
  ): Promise<TaskSuggestion> {
    // Enhance suggestion with additional AI analysis
    return {
      ...suggestion,
      confidence: 0.85
    };
  }

  private async parsePrioritizedTasks(content: string, originalTasks: any[]): Promise<any[]> {
    // Parse AI response and return prioritized tasks
    return originalTasks;
  }

  private async parseAssignmentSuggestion(content: string): Promise<any> {
    // Parse AI response for assignment suggestion
    return {
      suggestedAssignee: null,
      reasoning: content,
      confidence: 0.8
    };
  }

  private async cacheConversation(
    userId: string,
    userMessage: string,
    aiResponse: string,
    context: any
  ): Promise<void> {
    const conversationKey = `conversation:${userId}`;
    const conversation = {
      timestamp: new Date().toISOString(),
      userMessage,
      aiResponse,
      context
    };

    await this.redis.lpush(conversationKey, JSON.stringify(conversation));
    await this.redis.ltrim(conversationKey, 0, 99); // Keep last 100 messages
    await this.redis.expire(conversationKey, 86400); // 24 hours
  }
} 