# Infrastructure

This directory contains infrastructure configurations for deploying the Renexus platform.

## Structure

- `terraform/` - Terraform configurations for cloud resources
- `docker/` - Docker configurations for containerization
- `k8s/` - Kubernetes manifests for orchestration

## Usage

### Terraform

```bash
cd terraform
terraform init
terraform apply
```

### Docker

```bash
cd docker
docker-compose up -d
```

### Kubernetes

```bash
cd k8s
kubectl apply -f .
``` 