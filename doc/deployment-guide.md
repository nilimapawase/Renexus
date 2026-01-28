# Renuxes Deployment Guide

## Overview
This guide provides detailed instructions for deploying the Renuxes platform across different environments.

## Prerequisites

### System Requirements
- Docker 20.10+
- Docker Compose 2.0+
- Kubernetes 1.24+ (for production)
- PostgreSQL 14+
- Redis 6+
- Node.js 18+
- npm 8+

### Required Accounts
- GitHub account
- Docker Hub account
- AWS/GCP/Azure account (for production)
- Domain name and SSL certificate

## Local Development Setup

### 1. Clone Repository
```bash
git clone https://github.com/your-org/renuxes.git
cd renuxes
```

### 2. Environment Configuration
```bash
# Copy environment files
cp .env.example .env
cp .env.example.frontend .env.frontend
cp .env.example.backend .env.backend

# Edit environment variables
nano .env
```

### 3. Start Development Environment
```bash
# Install dependencies
npm install

# Start all services
docker-compose -f docker-compose.dev.yml up -d

# Start frontend development server
cd frontend/renuxes-react
npm run dev

# Start backend development server
cd backend/renuxes-api
npm run dev
```

## Staging Environment

### 1. Infrastructure Setup
```bash
# Initialize Terraform
cd infra/devops
terraform init

# Plan infrastructure
terraform plan -var-file=staging.tfvars

# Apply infrastructure
terraform apply -var-file=staging.tfvars
```

### 2. Database Setup
```bash
# Create database
psql -h staging-db.renuxes.com -U admin
CREATE DATABASE renuxes_staging;

# Run migrations
npm run migrate:staging
```

### 3. Deploy Services
```bash
# Build and push Docker images
./scripts/build-images.sh staging

# Deploy to Kubernetes
kubectl apply -f k8s/staging/
```

## Production Environment

### 1. Infrastructure Setup

#### AWS Setup
```bash
# Configure AWS CLI
aws configure

# Create VPC and networking
cd infra/devops/aws
terraform init
terraform apply -var-file=production.tfvars
```

#### Database Setup
```bash
# Create RDS instance
aws rds create-db-instance \
    --db-instance-identifier renuxes-prod \
    --db-instance-class db.r5.large \
    --engine postgres \
    --allocated-storage 100 \
    --master-username admin \
    --master-user-password <password>

# Configure read replicas
aws rds create-db-instance-read-replica \
    --db-instance-identifier renuxes-prod-replica-1 \
    --source-db-instance-identifier renuxes-prod
```

### 2. Kubernetes Cluster Setup

#### EKS Cluster
```bash
# Create EKS cluster
eksctl create cluster \
    --name renuxes-prod \
    --region us-west-2 \
    --nodegroup-name standard-workers \
    --node-type t3.large \
    --nodes 3 \
    --nodes-min 1 \
    --nodes-max 4 \
    --managed
```

#### Configure kubectl
```bash
aws eks update-kubeconfig --name renuxes-prod --region us-west-2
```

### 3. Deploy Services

#### Build and Push Images
```bash
# Build images
./scripts/build-images.sh production

# Push to ECR
aws ecr get-login-password --region us-west-2 | docker login --username AWS --password-stdin $ECR_REGISTRY
docker push $ECR_REGISTRY/renuxes-frontend:latest
docker push $ECR_REGISTRY/renuxes-backend:latest
docker push $ECR_REGISTRY/renuxes-ai:latest
```

#### Deploy to Kubernetes
```bash
# Apply secrets
kubectl apply -f k8s/production/secrets/

# Deploy services
kubectl apply -f k8s/production/
```

### 4. Configure Load Balancer
```bash
# Create ALB
aws elbv2 create-load-balancer \
    --name renuxes-prod-alb \
    --subnets subnet-xxxxx subnet-yyyyy \
    --security-groups sg-zzzzz

# Configure target groups
aws elbv2 create-target-group \
    --name renuxes-prod-tg \
    --protocol HTTP \
    --port 80 \
    --vpc-id vpc-xxxxx \
    --health-check-path /health
```

### 5. SSL Configuration
```bash
# Request SSL certificate
aws acm request-certificate \
    --domain-name renuxes.com \
    --validation-method DNS

# Configure DNS records
aws route53 change-resource-record-sets \
    --hosted-zone-id ZXXXXXXXXXXXXX \
    --change-batch file://dns-changes.json
```

## Monitoring Setup

### 1. Prometheus & Grafana
```bash
# Deploy monitoring stack
kubectl apply -f k8s/monitoring/

# Configure Grafana dashboards
kubectl port-forward svc/grafana 3000:3000
```

### 2. Logging Setup
```bash
# Deploy ELK stack
kubectl apply -f k8s/logging/

# Configure log shipping
kubectl apply -f k8s/logging/fluentd-config/
```

## Backup Configuration

### 1. Database Backups
```bash
# Configure automated backups
aws rds create-db-snapshot \
    --db-instance-identifier renuxes-prod \
    --db-snapshot-identifier renuxes-prod-snapshot-$(date +%Y%m%d)
```

### 2. File Storage Backups
```bash
# Configure S3 lifecycle rules
aws s3api put-bucket-lifecycle-configuration \
    --bucket renuxes-prod-storage \
    --lifecycle-configuration file://backup-lifecycle.json
```

## Security Configuration

### 1. Network Security
```bash
# Configure security groups
aws ec2 create-security-group \
    --group-name renuxes-prod-sg \
    --description "Renuxes production security group"

# Configure WAF rules
aws wafv2 create-web-acl \
    --name renuxes-prod-waf \
    --scope REGIONAL \
    --default-action Allow \
    --visibility-config SampledRequestsEnabled=true,CloudWatchMetricsEnabled=true,MetricName=renuxes-prod-waf
```

### 2. IAM Configuration
```bash
# Create IAM roles
aws iam create-role \
    --role-name renuxes-prod-role \
    --assume-role-policy-document file://trust-policy.json

# Attach policies
aws iam attach-role-policy \
    --role-name renuxes-prod-role \
    --policy-arn arn:aws:iam::aws:policy/AmazonS3ReadOnlyAccess
```

## Scaling Configuration

### 1. Auto Scaling
```bash
# Configure auto scaling
kubectl apply -f k8s/production/autoscaling/

# Set up HPA
kubectl autoscale deployment renuxes-frontend \
    --cpu-percent=70 \
    --min=3 \
    --max=10
```

### 2. Database Scaling
```bash
# Configure read replicas
aws rds create-db-instance-read-replica \
    --db-instance-identifier renuxes-prod-replica-2 \
    --source-db-instance-identifier renuxes-prod
```

## Maintenance Procedures

### 1. Database Maintenance
```bash
# Run vacuum
psql -h prod-db.renuxes.com -U admin -d renuxes_prod -c "VACUUM ANALYZE;"

# Update statistics
psql -h prod-db.renuxes.com -U admin -d renuxes_prod -c "ANALYZE;"
```

### 2. Application Updates
```bash
# Deploy new version
kubectl set image deployment/renuxes-frontend \
    renuxes-frontend=$ECR_REGISTRY/renuxes-frontend:new-version

# Rollback if needed
kubectl rollout undo deployment/renuxes-frontend
```

## Troubleshooting

### Common Issues

#### Database Connection Issues
```bash
# Check database connectivity
psql -h prod-db.renuxes.com -U admin -d renuxes_prod -c "\conninfo"

# Check database logs
aws rds describe-db-log-files \
    --db-instance-identifier renuxes-prod
```

#### Kubernetes Issues
```bash
# Check pod status
kubectl get pods -n production

# Check pod logs
kubectl logs -f deployment/renuxes-frontend -n production

# Check events
kubectl get events -n production
```

#### Load Balancer Issues
```bash
# Check target health
aws elbv2 describe-target-health \
    --target-group-arn $TARGET_GROUP_ARN

# Check SSL certificate
aws acm describe-certificate \
    --certificate-arn $CERTIFICATE_ARN
```

## Disaster Recovery

### 1. Backup Restoration
```bash
# Restore database from snapshot
aws rds restore-db-instance-from-db-snapshot \
    --db-instance-identifier renuxes-prod-restore \
    --db-snapshot-identifier renuxes-prod-snapshot-20240315

# Restore files from S3
aws s3 sync s3://renuxes-prod-backup/20240315/ /restore/path/
```

### 2. Failover Procedures
```bash
# Promote read replica
aws rds promote-read-replica \
    --db-instance-identifier renuxes-prod-replica-1

# Update DNS records
aws route53 change-resource-record-sets \
    --hosted-zone-id $HOSTED_ZONE_ID \
    --change-batch file://failover-dns.json
``` 