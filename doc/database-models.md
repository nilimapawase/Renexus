# Renuxes Database Models

## Core Models

### User Model
```typescript
interface User {
  id: UUID;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  role: UserRole; // 'admin' | 'manager' | 'member' | 'client'
  status: UserStatus; // 'active' | 'inactive' | 'pending'
  preferences: UserPreferences;
  lastLogin: DateTime;
  createdAt: DateTime;
  updatedAt: DateTime;
}

interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  notifications: NotificationPreferences;
  timezone: string;
  language: string;
  dashboardLayout?: DashboardConfig;
  emailDigest: 'daily' | 'weekly' | 'none';
}
```

### Organization Model
```typescript
interface Organization {
  id: UUID;
  name: string;
  slug: string;
  logoUrl?: string;
  plan: 'free' | 'pro' | 'enterprise';
  billingEmail: string;
  address?: Address;
  settings: OrganizationSettings;
  createdAt: DateTime;
  updatedAt: DateTime;
}

interface OrganizationSettings {
  defaultProjectTemplate?: UUID;
  securitySettings: SecuritySettings;
  featureFlags: Record<string, boolean>;
  integrationSettings: IntegrationSettings;
  customFields: CustomField[];
}
```

### Project Model
```typescript
interface Project {
  id: UUID;
  organizationId: UUID;
  name: string;
  description?: string;
  key: string; // Short project identifier
  icon?: string;
  status: ProjectStatus; // 'active' | 'archived' | 'completed'
  visibility: 'public' | 'private' | 'team';
  startDate?: DateTime;
  targetDate?: DateTime;
  completedDate?: DateTime;
  metadata: ProjectMetadata;
  settings: ProjectSettings;
  createdBy: UUID;
  createdAt: DateTime;
  updatedAt: DateTime;
}

interface ProjectMetadata {
  tags: string[];
  category?: string;
  priority: 'low' | 'medium' | 'high';
  customProperties: Record<string, any>;
}

interface ProjectSettings {
  taskStatuses: TaskStatus[];
  taskPriorities: TaskPriority[];
  defaultAssignee?: UUID;
  notificationSettings: NotificationSettings;
  viewSettings: ViewSettings;
  automationRules: AutomationRule[];
}
```

### Task Model
```typescript
interface Task {
  id: UUID;
  projectId: UUID;
  title: string;
  description?: string;
  type: TaskType; // 'task' | 'bug' | 'feature' | 'epic'
  status: string; // Custom status from project settings
  priority: string; // Custom priority from project settings
  assigneeId?: UUID;
  reporterId: UUID;
  epicId?: UUID; // Parent epic if applicable
  storyPoints?: number;
  startDate?: DateTime;
  dueDate?: DateTime;
  completedDate?: DateTime;
  estimatedHours?: number;
  actualHours?: number;
  tags: string[];
  attachments: Attachment[];
  customFields: Record<string, any>;
  metadata: TaskMetadata;
  createdAt: DateTime;
  updatedAt: DateTime;
}

interface TaskMetadata {
  source?: 'manual' | 'ai_generated' | 'imported';
  aiConfidence?: number;
  complexity?: 'simple' | 'medium' | 'complex';
  riskScore?: number;
  priorityScore?: number;
}
```

### Sprint Model
```typescript
interface Sprint {
  id: UUID;
  projectId: UUID;
  name: string;
  goal?: string;
  startDate: DateTime;
  endDate: DateTime;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  capacity: number; // Story points or hours
  tasksIds: UUID[];
  metrics: SprintMetrics;
  retrospective?: SprintRetrospective;
  createdBy: UUID;
  createdAt: DateTime;
  updatedAt: DateTime;
}

interface SprintMetrics {
  totalStoryPoints: number;
  completedStoryPoints: number;
  velocity: number;
  burndown: BurndownPoint[];
  taskCompletion: number; // Percentage
  scopeChange: number; // Points added/removed during sprint
  aiPredictedCompletion?: DateTime;
}
```

## Relationship Models

### Project Membership
```typescript
interface ProjectMember {
  id: UUID;
  projectId: UUID;
  userId: UUID;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  permissions: string[];
  joinedAt: DateTime;
}
```

### Task Relationships
```typescript
interface TaskDependency {
  id: UUID;
  taskId: UUID;
  dependentTaskId: UUID;
  type: 'blocks' | 'is_blocked_by' | 'relates_to' | 'duplicates';
  createdBy: UUID;
  createdAt: DateTime;
}

interface TaskHistory {
  id: UUID;
  taskId: UUID;
  userId: UUID;
  field: string;
  oldValue: any;
  newValue: any;
  timestamp: DateTime;
}
```

### Comments
```typescript
interface Comment {
  id: UUID;
  taskId: UUID;
  userId: UUID;
  content: string;
  mentions: UUID[];
  attachments: Attachment[];
  parentId?: UUID; // For threaded comments
  isEdited: boolean;
  isResolved: boolean;
  createdAt: DateTime;
  updatedAt: DateTime;
}
```

## AI and Analytics Models

### AI Suggestions
```typescript
interface AISuggestion {
  id: UUID;
  entityType: 'task' | 'sprint' | 'project' | 'comment';
  entityId: UUID;
  suggestionType: 'creation' | 'modification' | 'prioritization' | 'assignment';
  content: any;
  explanation?: string;
  confidence: number;
  modelId: string;
  accepted: boolean;
  feedbackRating?: number;
  createdAt: DateTime;
}
```

### AI Embeddings
```typescript
interface Embedding {
  id: UUID;
  entityType: 'task' | 'document' | 'comment' | 'code';
  entityId: UUID;
  vector: number[];
  modelId: string;
  version: string;
  metadata: Record<string, any>;
  createdAt: DateTime;
}
```

### Analytics Events
```typescript
interface AnalyticsEvent {
  id: UUID;
  userId?: UUID;
  organizationId: UUID;
  projectId?: UUID;
  eventType: string;
  properties: Record<string, any>;
  sessionId?: string;
  clientInfo: ClientInfo;
  timestamp: DateTime;
}

interface ClientInfo {
  ip?: string;
  userAgent?: string;
  device?: string;
  browser?: string;
  os?: string;
}
```

### Metrics
```typescript
interface Metric {
  id: UUID;
  entityType: 'organization' | 'project' | 'sprint' | 'user';
  entityId: UUID;
  metricType: string;
  value: number;
  unit?: string;
  dimensions: Record<string, string>;
  timestamp: DateTime;
}
```

## Integration Models

### Webhook
```typescript
interface Webhook {
  id: UUID;
  organizationId: UUID;
  name: string;
  url: string;
  events: string[];
  headers?: Record<string, string>;
  secret?: string;
  status: 'active' | 'inactive' | 'error';
  errorCount: number;
  lastTriggered?: DateTime;
  lastError?: string;
  createdAt: DateTime;
  updatedAt: DateTime;
}
```

### Integration
```typescript
interface Integration {
  id: UUID;
  organizationId: UUID;
  type: 'github' | 'slack' | 'jira' | 'google' | string;
  name: string;
  config: Record<string, any>;
  credentials: EncryptedData;
  status: 'active' | 'inactive' | 'error';
  lastSyncedAt?: DateTime;
  createdAt: DateTime;
  updatedAt: DateTime;
}
```

### Notification
```typescript
interface Notification {
  id: UUID;
  userId: UUID;
  type: string;
  title: string;
  content: string;
  link?: string;
  metadata: Record<string, any>;
  isRead: boolean;
  createdAt: DateTime;
}
```

## Automation Models

### Automation Rule
```typescript
interface AutomationRule {
  id: UUID;
  projectId: UUID;
  name: string;
  description?: string;
  trigger: RuleTrigger;
  conditions: RuleCondition[];
  actions: RuleAction[];
  isActive: boolean;
  createdBy: UUID;
  createdAt: DateTime;
  updatedAt: DateTime;
}

interface RuleTrigger {
  event: string;
  entityType: 'task' | 'sprint' | 'project' | 'comment';
}

interface RuleCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than' | string;
  value: any;
}

interface RuleAction {
  type: string;
  parameters: Record<string, any>;
}
```

### Workflow
```typescript
interface Workflow {
  id: UUID;
  projectId: UUID;
  name: string;
  description?: string;
  statuses: WorkflowStatus[];
  transitions: WorkflowTransition[];
  isDefault: boolean;
  createdBy: UUID;
  createdAt: DateTime;
  updatedAt: DateTime;
}

interface WorkflowStatus {
  id: string;
  name: string;
  category: 'todo' | 'in_progress' | 'done' | 'custom';
  color: string;
}

interface WorkflowTransition {
  id: string;
  name: string;
  fromStatus: string;
  toStatus: string;
  requiresApproval: boolean;
  approverRoles: string[];
}
```

## Security and Audit Models

### Audit Log
```typescript
interface AuditLog {
  id: UUID;
  organizationId: UUID;
  userId?: UUID;
  action: string;
  entityType: string;
  entityId: UUID;
  changes?: Record<string, any>;
  metadata: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: DateTime;
}
```

### API Key
```typescript
interface APIKey {
  id: UUID;
  organizationId: UUID;
  name: string;
  key: string; // Hashed value
  scopes: string[];
  expiresAt?: DateTime;
  lastUsedAt?: DateTime;
  createdBy: UUID;
  createdAt: DateTime;
}
```

## Database Relationships

```
User
 ├── many ProjectMember
 ├── many Task (assignee)
 ├── many Task (reporter)
 ├── many Comment
 ├── many AuditLog
 └── many Notification

Organization
 ├── many Project
 ├── many Integration
 ├── many Webhook
 ├── many APIKey
 └── many AuditLog

Project
 ├── many Task
 ├── many Sprint
 ├── many ProjectMember
 ├── many Workflow
 └── many AutomationRule

Task
 ├── many TaskDependency
 ├── many Comment
 ├── many TaskHistory
 ├── many Attachment
 └── many AISuggestion

Sprint
 ├── many Task
 └── one SprintRetrospective

Comment
 ├── many Comment (replies)
 └── many Attachment
```

## Indexing Strategy

### Primary Indexes
- `users.email` (unique)
- `organizations.slug` (unique)
- `projects.organizationId_key` (unique)
- `tasks.projectId_number` (unique)
- `sprints.projectId_name` (unique)

### Performance Indexes
- `tasks.assigneeId`
- `tasks.status`
- `tasks.dueDate`
- `comments.taskId`
- `taskDependency.taskId`
- `taskDependency.dependentTaskId`
- `auditLog.entityId_entityType`
- `metrics.entityId_metricType`
- `notifications.userId_isRead`
- `embeddings.entityId_entityType`

### Composite Indexes
- `tasks.projectId_status`
- `tasks.projectId_assigneeId`
- `tasks.dueDate_status`
- `auditLog.organizationId_timestamp`
- `metrics.entityId_timestamp`
- `analyticsEvents.projectId_eventType_timestamp`

## Database Partitioning

### Time-Based Partitioning
- `auditLog` - Monthly partitions
- `analyticsEvents` - Weekly partitions
- `metrics` - Monthly partitions

### Entity-Based Partitioning
- `tasks` - By project
- `comments` - By project
- `notifications` - By user 