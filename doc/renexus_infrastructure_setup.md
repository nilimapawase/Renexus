# RENEXUS INFRASTRUCTURE SETUP GUIDE

## 1. REPOSITORY STRUCTURE SETUP

### 1.1 GitHub Organization Setup

1. Create a GitHub organization named `renexus-org`
2. Configure organization settings:
   - Enable two-factor authentication requirement
   - Configure SAML SSO (if applicable)
   - Set up team structures:
     - Frontend Team
     - Backend Team
     - DevOps Team
     - AI Team
     - QA Team

### 1.2 Repository Creation

Create the following repositories within the organization:

```bash
# Create main repositories
gh repo create renexus-org/renexus-frontend --private -d "Frontend application for Renexus" --team Frontend
gh repo create renexus-org/renexus-backend --private -d "Backend services for Renexus" --team Backend
gh repo create renexus-org/renexus-ai --private -d "AI services for Renexus" --team AI
gh repo create renexus-org/renexus-infrastructure --private -d "Infrastructure as code for Renexus" --team DevOps
gh repo create renexus-org/renexus-mobile --private -d "Mobile application for Renexus" --team Frontend
gh repo create renexus-org/renexus-docs --private -d "Documentation for Renexus" --team-all
```

### 1.3 Repository Structure

For each repository, set up the following initial structure:

#### Frontend Repository
```bash
mkdir -p renexus-frontend/{public/{assets/{images,icons,fonts},locales},src/{assets/{styles/{themes,animations},images},components/{common,layout,views,tasks,sprints,ai,dashboards},contexts,hooks,routes,services,store,utils},tests/{unit,integration,e2e}}

# Create initial files
touch renexus-frontend/{README.md,LICENSE,.gitignore,.env.example,package.json,tsconfig.json,tailwind.config.js}
```

#### Backend Repository
```bash
mkdir -p renexus-backend/{src/{api/{auth/{controllers,middlewares,routes},users,tasks,sprints,automations,reports,integrations,analytics/{metrics,trends,forecasts},ai/{task-suggestions,sprint-planning,risk-analysis,code-review,natural-language-query,chat-endpoints,anomaly-detection}},services/{email,notification,storage,ai,integration,analytics,scheduler},middlewares/{auth,validation,error,logging,rate-limiting,cache},utils/{helpers,constants,types}},swagger,tests/{unit,integration,e2e},prisma}

# Create initial files
touch renexus-backend/{README.md,LICENSE,.gitignore,.env.example,package.json,tsconfig.json,prisma/schema.prisma}
```

#### AI Repository
```bash
mkdir -p renexus-ai/{agents/{task_planner,sprint_suggester,risk_detector,code_reviewer,documentation_generator,meeting_summarizer,resource_optimizer,natural_language_processor,anomaly_detector},memory/{vector_store,cache},prompts,chains,models/{openai,anthropic,cohere,huggingface,local},embeddings,ml/{training/{fine_tuning,synthetic_data},models/{regression,classification,clustering,time_series},feature_engineering,evaluation},optimization/{prompt_optimization,token_efficiency,cost_management},tests/{unit,integration,e2e}}

# Create initial files
touch renexus-ai/{README.md,LICENSE,.gitignore,.env.example,package.json,requirements.txt}
```

#### Infrastructure Repository
```bash
mkdir -p renexus-infrastructure/{terraform/{modules,environments/{dev,staging,prod},global},kubernetes/{base,overlays/{dev,staging,prod}},docker,scripts,github-actions}

# Create initial files
touch renexus-infrastructure/{README.md,LICENSE,.gitignore,.env.example}
```

## 2. INFRASTRUCTURE SETUP

### 2.1 AWS Account Setup

1. Create an AWS account for the Renexus project
2. Set up AWS Organizations for multi-environment management:
   - Create separate accounts for Development, Staging, and Production
   - Implement AWS SSO for centralized access management

3. Create IAM roles and policies:
```bash
# Create IAM roles
aws iam create-role --role-name RenexusAdmin --assume-role-policy-document file://admin-trust-policy.json
aws iam create-role --role-name RenexusDeveloper --assume-role-policy-document file://developer-trust-policy.json
aws iam create-role --role-name RenexusDeployment --assume-role-policy-document file://deployment-trust-policy.json

# Attach policies
aws iam attach-role-policy --role-name RenexusAdmin --policy-arn arn:aws:iam::aws:policy/AdministratorAccess
aws iam attach-role-policy --role-name RenexusDeveloper --policy-arn arn:aws:iam::aws:policy/PowerUserAccess
aws iam attach-role-policy --role-name RenexusDeployment --policy-arn arn:aws:iam::aws:policy/AmazonECR-FullAccess
aws iam attach-role-policy --role-name RenexusDeployment --policy-arn arn:aws:iam::aws:policy/AmazonEKSClusterPolicy
```

### 2.2 Base Infrastructure Setup with Terraform

Create the base Terraform configuration in the infrastructure repository:

```hcl
# File: terraform/environments/dev/main.tf
provider "aws" {
  region = "us-east-1"
}

terraform {
  backend "s3" {
    bucket = "renexus-terraform-state-dev"
    key    = "terraform.tfstate"
    region = "us-east-1"
  }
  
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 4.0"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.0"
    }
  }
}

module "networking" {
  source = "../../modules/networking"
  
  vpc_cidr             = "10.0.0.0/16"
  availability_zones   = ["us-east-1a", "us-east-1b", "us-east-1c"]
  private_subnet_cidrs = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]
  public_subnet_cidrs  = ["10.0.101.0/24", "10.0.102.0/24", "10.0.103.0/24"]
  environment          = "dev"
}

module "eks" {
  source = "../../modules/eks"
  
  cluster_name    = "renexus-dev"
  cluster_version = "1.24"
  vpc_id          = module.networking.vpc_id
  subnet_ids      = module.networking.private_subnet_ids
  environment     = "dev"
}

module "databases" {
  source = "../../modules/databases"
  
  vpc_id              = module.networking.vpc_id
  subnet_ids          = module.networking.private_subnet_ids
  postgres_instance   = "db.t3.medium"
  mongodb_instance    = "db.t3.medium"
  redis_instance      = "cache.t3.medium"
  elasticsearch_instance = "t3.medium.elasticsearch"
  environment         = "dev"
}

module "s3_buckets" {
  source = "../../modules/s3"
  
  document_bucket_name = "renexus-documents-dev"
  assets_bucket_name   = "renexus-assets-dev"
  logs_bucket_name     = "renexus-logs-dev"
  environment          = "dev"
}
```

### 2.3 CI/CD Setup with GitHub Actions

Create the initial GitHub Actions workflows:

#### Frontend CI/CD Workflow

```yaml
# File: .github/workflows/frontend-ci-cd.yml
name: Frontend CI/CD

on:
  push:
    branches: [ main ]
    paths:
      - 'src/**'
      - 'public/**'
      - 'package.json'
      - '.github/workflows/frontend-ci-cd.yml'
  pull_request:
    branches: [ main ]
    paths:
      - 'src/**'
      - 'public/**'
      - 'package.json'

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Lint
        run: npm run lint
      
      - name: Type check
        run: npm run type-check
      
      - name: Test
        run: npm run test
      
      - name: Build
        run: npm run build
      
      - name: Upload build artifacts
        uses: actions/upload-artifact@v3
        with:
          name: build
          path: build/
  
  deploy:
    needs: build
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v1
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
      
      - name: Download build artifacts
        uses: actions/download-artifact@v3
        with:
          name: build
          path: build
      
      - name: Deploy to S3
        run: aws s3 sync build/ s3://renexus-frontend-dev/ --delete
      
      - name: Invalidate CloudFront cache
        run: aws cloudfront create-invalidation --distribution-id ${{ secrets.CLOUDFRONT_DISTRIBUTION_ID }} --paths "/*"
```

#### Backend CI/CD Workflow

```yaml
# File: .github/workflows/backend-ci-cd.yml
name: Backend CI/CD

on:
  push:
    branches: [ main ]
    paths:
      - 'src/**'
      - 'prisma/**'
      - 'package.json'
      - '.github/workflows/backend-ci-cd.yml'
  pull_request:
    branches: [ main ]
    paths:
      - 'src/**'
      - 'prisma/**'
      - 'package.json'

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:14
        env:
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: renexus_test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Lint
        run: npm run lint
      
      - name: Generate Prisma client
        run: npx prisma generate
      
      - name: Run migrations
        run: npx prisma migrate deploy
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/renexus_test
      
      - name: Test
        run: npm run test
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/renexus_test
  
  build-and-push:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v1
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
      
      - name: Login to Amazon ECR
        id: login-ecr
        uses: aws-actions/amazon-ecr-login@v1
      
      - name: Build, tag, and push image to Amazon ECR
        env:
          ECR_REGISTRY: ${{ steps.login-ecr.outputs.registry }}
          ECR_REPOSITORY: renexus-backend
          IMAGE_TAG: ${{ github.sha }}
        run: |
          docker build -t $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG .
          docker push $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG
          docker tag $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG $ECR_REGISTRY/$ECR_REPOSITORY:latest
          docker push $ECR_REGISTRY/$ECR_REPOSITORY:latest
  
  deploy:
    needs: build-and-push
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v1
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
      
      - name: Update kubeconfig
        run: aws eks update-kubeconfig --name renexus-dev --region us-east-1
      
      - name: Deploy to EKS
        run: |
          kubectl set image deployment/renexus-backend renexus-backend=${{ steps.login-ecr.outputs.registry }}/renexus-backend:${{ github.sha }}
          kubectl rollout status deployment/renexus-backend
```

### 2.4 Docker Configuration

Create the base Dockerfile for each service:

#### Backend Dockerfile

```dockerfile
# File: docker/backend.dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/prisma ./prisma

EXPOSE 4000

CMD ["node", "dist/index.js"]
```

#### Frontend Dockerfile

```dockerfile
# File: docker/frontend.dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine

COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### AI Service Dockerfile

```dockerfile
# File: docker/ai.dockerfile
FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 2.5 Kubernetes Configuration

Create the base Kubernetes manifests:

#### Backend Deployment

```yaml
# File: kubernetes/base/backend-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: renexus-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: renexus-backend
  template:
    metadata:
      labels:
        app: renexus-backend
    spec:
      containers:
      - name: renexus-backend
        image: ${ECR_REGISTRY}/renexus-backend:latest
        ports:
        - containerPort: 4000
        env:
        - name: NODE_ENV
          value: "production"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: renexus-secrets
              key: database-url
        resources:
          limits:
            cpu: "1"
            memory: "1Gi"
          requests:
            cpu: "500m"
            memory: "512Mi"
        readinessProbe:
          httpGet:
            path: /health
            port: 4000
          initialDelaySeconds: 5
          periodSeconds: 10
        livenessProbe:
          httpGet:
            path: /health
            port: 4000
          initialDelaySeconds: 15
          periodSeconds: 20
```

#### AI Service Deployment

```yaml
# File: kubernetes/base/ai-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: renexus-ai
spec:
  replicas: 2
  selector:
    matchLabels:
      app: renexus-ai
  template:
    metadata:
      labels:
        app: renexus-ai
    spec:
      containers:
      - name: renexus-ai
        image: ${ECR_REGISTRY}/renexus-ai:latest
        ports:
        - containerPort: 8000
        env:
        - name: ENVIRONMENT
          value: "production"
        - name: OPENAI_API_KEY
          valueFrom:
            secretKeyRef:
              name: renexus-secrets
              key: openai-api-key
        resources:
          limits:
            cpu: "2"
            memory: "4Gi"
          requests:
            cpu: "1"
            memory: "2Gi"
        readinessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 10
          periodSeconds: 15
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 20
          periodSeconds: 30
```

## 3. DATABASE SETUP

### 3.1 PostgreSQL Schema Setup

Create the initial Prisma schema for the PostgreSQL database:

```prisma
// File: prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(uuid())
  email         String    @unique
  name          String
  passwordHash  String
  role          Role      @default(USER)
  tenantId      String
  settings      Json?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  tenant        Tenant    @relation(fields: [tenantId], references: [id])
  projects      ProjectMember[]
  tasks         Task[]    @relation("Assignee")
  reportedTasks Task[]    @relation("Reporter")
  comments      Comment[]
  
  @@index([tenantId])
}

model Tenant {
  id            String    @id @default(uuid())
  name          String
  domain        String?
  planId        String
  settings      Json?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  users         User[]
  projects      Project[]
  
  plan          SubscriptionPlan @relation(fields: [planId], references: [id])
}

model SubscriptionPlan {
  id            String    @id @default(uuid())
  name          String
  price         Float
  features      Json
  limitations   Json
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  tenants       Tenant[]
}

model Project {
  id            String    @id @default(uuid())
  name          String
  description   String?
  tenantId      String
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  tenant        Tenant    @relation(fields: [tenantId], references: [id])
  members       ProjectMember[]
  tasks         Task[]
  sprints       Sprint[]
  documents     Document[]
  
  @@index([tenantId])
}

model ProjectMember {
  id            String    @id @default(uuid())
  userId        String
  projectId     String
  role          ProjectRole
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  user          User      @relation(fields: [userId], references: [id])
  project       Project   @relation(fields: [projectId], references: [id])
  
  @@unique([userId, projectId])
  @@index([projectId])
  @@index([userId])
}

model Sprint {
  id            String    @id @default(uuid())
  name          String
  description   String?
  startDate     DateTime
  endDate       DateTime
  status        SprintStatus @default(PLANNED)
  projectId     String
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  project       Project   @relation(fields: [projectId], references: [id])
  tasks         Task[]
  
  @@index([projectId])
}

model Task {
  id            String    @id @default(uuid())
  title         String
  description   String?
  status        TaskStatus @default(TODO)
  priority      Priority  @default(MEDIUM)
  dueDate       DateTime?
  assigneeId    String?
  reporterId    String
  projectId     String
  sprintId      String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  assignee      User?     @relation("Assignee", fields: [assigneeId], references: [id])
  reporter      User      @relation("Reporter", fields: [reporterId], references: [id])
  project       Project   @relation(fields: [projectId], references: [id])
  sprint        Sprint?   @relation(fields: [sprintId], references: [id])
  comments      Comment[]
  documents     Document[]
  aiSuggestions AISuggestion[]
  
  @@index([projectId])
  @@index([sprintId])
  @@index([assigneeId])
  @@index([reporterId])
}

model Comment {
  id            String    @id @default(uuid())
  content       String
  taskId        String
  userId        String
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  task          Task      @relation(fields: [taskId], references: [id])
  user          User      @relation(fields: [userId], references: [id])
  
  @@index([taskId])
  @@index([userId])
}

model Document {
  id            String    @id @default(uuid())
  title         String
  content       String?
  filePath      String?
  version       Int       @default(1)
  projectId     String
  taskId        String?
  ownerId       String
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  project       Project   @relation(fields: [projectId], references: [id])
  task          Task?     @relation(fields: [taskId], references: [id])
  
  @@index([projectId])
  @@index([taskId])
}

model AISuggestion {
  id            String    @id @default(uuid())
  content       String
  confidence    Float
  category      String
  source        String
  context       Json?
  taskId        String?
  userId        String?
  createdAt     DateTime  @default(now())
  
  task          Task?     @relation(fields: [taskId], references: [id])
  
  @@index([taskId])
}

enum Role {
  ADMIN
  MANAGER
  USER
}

enum ProjectRole {
  OWNER
  ADMIN
  MEMBER
  VIEWER
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  REVIEW
  DONE
}

enum SprintStatus {
  PLANNED
  ACTIVE
  COMPLETED
  CANCELLED
}

enum Priority {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}
```

### 3.2 MongoDB Collections Setup

Create scripts for initializing MongoDB collections:

```javascript
// File: scripts/init-mongodb.js
db = db.getSiblingDB('renexus');

// Create collections with validation
db.createCollection('ai_feedback', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['content', 'userId', 'modelId', 'createdAt'],
      properties: {
        content: {
          bsonType: 'string'
        },
        userId: {
          bsonType: 'string'
        },
        modelId: {
          bsonType: 'string'
        },
        rating: {
          bsonType: 'int',
          minimum: 1,
          maximum: 5
        },
        context: {
          bsonType: 'object'
        },
        createdAt: {
          bsonType: 'date'
        }
      }
    }
  }
});

db.createCollection('ai_models', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'provider', 'version', 'createdAt'],
      properties: {
        name: {
          bsonType: 'string'
        },
        provider: {
          bsonType: 'string'
        },
        version: {
          bsonType: 'string'
        },
        parameters: {
          bsonType: 'object'
        },
        metrics: {
          bsonType: 'object'
        },
        createdAt: {
          bsonType: 'date'
        },
        updatedAt: {
          bsonType: 'date'
        }
      }
    }
  }
});

db.createCollection('embeddings', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['content', 'vector', 'createdAt'],
      properties: {
        content: {
          bsonType: 'string'
        },
        vector: {
          bsonType: 'array'
        },
        metadata: {
          bsonType: 'object'
        },
        projectId: {
          bsonType: 'string'
        },
        documentId: {
          bsonType: 'string'
        },
        createdAt: {
          bsonType: 'date'
        }
      }
    }
  }
});

// Create indexes
db.ai_feedback.createIndex({ userId: 1 });
db.ai_feedback.createIndex({ modelId: 1 });
db.ai_feedback.createIndex({ createdAt: 1 });

db.ai_models.createIndex({ name: 1, provider: 1, version: 1 }, { unique: true });
db.ai_models.createIndex({ createdAt: 1 });

db.embeddings.createIndex({ projectId: 1 });
db.embeddings.createIndex({ documentId: 1 });
```

## 4. SECRETS MANAGEMENT

### 4.1 AWS Secrets Manager Setup

Create scripts for setting up AWS Secrets Manager:

```bash
#!/bin/bash
# File: scripts/setup-secrets.sh

# Create secrets in AWS Secrets Manager
aws secretsmanager create-secret \
    --name renexus/dev/database \
    --description "Database credentials for Renexus Dev" \
    --secret-string '{"username":"renexus_admin","password":"REPLACE_WITH_SECURE_PASSWORD","host":"renexus-postgres-dev.cluster-xyz.us-east-1.rds.amazonaws.com","port":5432,"dbname":"renexus"}'

aws secretsmanager create-secret \
    --name renexus/dev/openai \
    --description "OpenAI API credentials for Renexus Dev" \
    --secret-string '{"api_key":"REPLACE_WITH_OPENAI_API_KEY"}'

aws secretsmanager create-secret \
    --name renexus/dev/jwt \
    --description "JWT secret for Renexus Dev" \
    --secret-string '{"secret":"REPLACE_WITH_SECURE_JWT_SECRET"}'

aws secretsmanager create-secret \
    --name renexus/dev/stripe \
    --description "Stripe API credentials for Renexus Dev" \
    --secret-string '{"public_key":"REPLACE_WITH_STRIPE_PUBLIC_KEY","secret_key":"REPLACE_WITH_STRIPE_SECRET_KEY"}'
```

### 4.2 Kubernetes Secrets Setup

Create Kubernetes secrets from AWS Secrets Manager:

```yaml
# File: kubernetes/base/secrets.yaml
apiVersion: kubernetes-client.io/v1
kind: ExternalSecret
metadata:
  name: renexus-database-secret
spec:
  backendType: secretsManager
  data:
    - key: renexus/dev/database
      name: database-url
      property: connectionString

---
apiVersion: kubernetes-client.io/v1
kind: ExternalSecret
metadata:
  name: renexus-openai-secret
spec:
  backendType: secretsManager
  data:
    - key: renexus/dev/openai
      name: openai-api-key
      property: api_key

---
apiVersion: kubernetes-client.io/v1
kind: ExternalSecret
metadata:
  name: renexus-jwt-secret
spec:
  backendType: secretsManager
  data:
    - key: renexus/dev/jwt
      name: jwt-secret
      property: secret

---
apiVersion: kubernetes-client.io/v1
kind: ExternalSecret
metadata:
  name: renexus-stripe-secret
spec:
  backendType: secretsManager
  data:
    - key: renexus/dev/stripe
      name: stripe-public-key
      property: public_key
    - key: renexus/dev/stripe
      name: stripe-secret-key
      property: secret_key
```

## 5. INITIAL DEVELOPMENT ENVIRONMENT SETUP

### 5.1 Local Development Setup Script

Create a script for setting up the local development environment:

```bash
#!/bin/bash
# File: scripts/setup-dev-env.sh

# Check for required tools
command -v docker >/dev/null 2>&1 || { echo "Docker is required but not installed. Aborting." >&2; exit 1; }
command -v docker-compose >/dev/null 2>&1 || { echo "Docker Compose is required but not installed. Aborting." >&2; exit 1; }
command -v node >/dev/null 2>&1 || { echo "Node.js is required but not installed. Aborting." >&2; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "npm is required but not installed. Aborting." >&2; exit 1; }

# Create .env files
echo "Creating .env files..."

# Frontend .env
cat > renexus-frontend/.env.development << EOL
REACT_APP_API_URL=http://localhost:4000
REACT_APP_AI_API_URL=http://localhost:8000
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_your_stripe_public_key
EOL

# Backend .env
cat > renexus-backend/.env.development << EOL
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/renexus_dev
MONGODB_URI=mongodb://mongo:mongo@localhost:27017/renexus_dev
REDIS_URL=redis://localhost:6379
JWT_SECRET=development_jwt_secret
OPENAI_API_KEY=your_openai_api_key
EOL

# AI Service .env
cat > renexus-ai/.env.development << EOL
ENVIRONMENT=development
API_PORT=8000
OPENAI_API_KEY=your_openai_api_key
MONGODB_URI=mongodb://mongo:mongo@localhost:27017/renexus_dev
VECTOR_DB_URL=http://localhost:6333
EOL

# Create docker-compose for local development
cat > docker-compose.yml << EOL
version: '3.8'

services:
  postgres:
    image: postgres:14
    container_name: renexus-postgres
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: renexus_dev
    volumes:
      - postgres-data:/var/lib/postgresql/data

  mongodb:
    image: mongo:6
    container_name: renexus-mongodb
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_ROOT_USERNAME: mongo
      MONGO_INITDB_ROOT_PASSWORD: mongo
      MONGO_INITDB_DATABASE: renexus_dev
    volumes:
      - mongo-data:/data/db
      - ./scripts/init-mongodb.js:/docker-entrypoint-initdb.d/init-mongodb.js

  redis:
    image: redis:7
    container_name: renexus-redis
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data

  qdrant:
    image: qdrant/qdrant:latest
    container_name: renexus-qdrant
    ports:
      - "6333:6333"
      - "6334:6334"
    volumes:
      - qdrant-data:/qdrant/storage

volumes:
  postgres-data:
  mongo-data:
  redis-data:
  qdrant-data:
EOL

# Start the containers
echo "Starting development containers..."
docker-compose up -d

# Initialize the database
echo "Initializing the database..."
cd renexus-backend
npm install
npx prisma migrate dev --name init

echo "Development environment setup complete!"
```

### 5.2 Development Documentation

Create initial developer documentation:

```markdown
# Renexus Development Guide

## Getting Started

### Prerequisites

- Node.js v18 or later
- Docker and Docker Compose
- AWS CLI configured with appropriate credentials
- Git

### Setting Up Your Development Environment

1. Clone the repositories:
   ```bash
   git clone git@github.com:renexus-org/renexus-frontend.git
   git clone git@github.com:renexus-org/renexus-backend.git
   git clone git@github.com:renexus-org/renexus-ai.git
   git clone git@github.com:renexus-org/renexus-infrastructure.git
   ```

2. Run the development environment setup script:
   ```bash
   cd renexus-infrastructure
   ./scripts/setup-dev-env.sh
   ```

3. Start the backend service:
   ```bash
   cd ../renexus-backend
   npm install
   npm run dev
   ```

4. Start the frontend service:
   ```bash
   cd ../renexus-frontend
   npm install
   npm run dev
   ```

5. Start the AI service:
   ```bash
   cd ../renexus-ai
   pip install -r requirements.txt
   python -m uvicorn app.main:app --reload
   ```

### Development Workflow

1. Create a new feature branch from main:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes, commit, and push:
   ```bash
   git add .
   git commit -m "Description of your changes"
   git push origin feature/your-feature-name
   ```

3. Create a pull request in GitHub for review.

4. After approval, merge your changes into main.

### Running Tests

```bash
# Frontend tests
cd renexus-frontend
npm run test

# Backend tests
cd renexus-backend
npm run test

# AI service tests
cd renexus-ai
pytest
```

### Deployment

Deployments are handled automatically through GitHub Actions CI/CD pipelines when changes are merged to the main branch.

## Architecture Overview

Refer to the architecture diagrams and documentation in the `renexus-infrastructure/docs` directory for detailed information about the system architecture.

## Contributing

Please follow the coding standards and guidelines outlined in the team documentation. All code should include appropriate tests and documentation.
```

## 6. NEXT STEPS

1. Complete the initial repository setup according to the structure above
2. Deploy the base infrastructure using Terraform
3. Set up CI/CD pipelines with GitHub Actions
4. Configure the development database schemas
5. Implement the basic authentication service
6. Create the initial frontend scaffolding
7. Establish team development workflows and conventions