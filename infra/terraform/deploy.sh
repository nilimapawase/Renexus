#!/bin/bash

# Deployment script for Terraform infrastructure
# This script validates and applies the Terraform configuration

set -e

# Configuration
PROJECT_ID=${1:-$(gcloud config get-value project)}
ENV=${2:-"dev"}
WORKSPACE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Check if state bucket exists, if not create it
if ! gsutil ls -b gs://renexus-terraform-state > /dev/null 2>&1; then
  echo "Terraform state bucket not found. Creating it first..."
  bash "${WORKSPACE_DIR}/setup-remote-state.sh" ${PROJECT_ID}
fi

# Create a terraform.tfvars file if it doesn't exist
if [ ! -f "${WORKSPACE_DIR}/terraform.tfvars" ]; then
  echo "Creating terraform.tfvars file..."
  cat > "${WORKSPACE_DIR}/terraform.tfvars" <<EOF
project_id = "${PROJECT_ID}"
project_prefix = "renexus-${ENV}"
db_password = "$(openssl rand -base64 16)"
EOF

  echo "terraform.tfvars created with default values."
  echo "Please review and edit the file as needed before continuing."
  exit 0
fi

# Initialize Terraform
echo "Initializing Terraform..."
terraform -chdir="${WORKSPACE_DIR}" init

# Select workspace
echo "Selecting workspace: ${ENV}"
terraform -chdir="${WORKSPACE_DIR}" workspace select ${ENV} || terraform -chdir="${WORKSPACE_DIR}" workspace new ${ENV}

# Validate the configuration
echo "Validating Terraform configuration..."
terraform -chdir="${WORKSPACE_DIR}" validate

# Plan the changes
echo "Planning Terraform changes..."
terraform -chdir="${WORKSPACE_DIR}" plan -out=tfplan

# Prompt for confirmation
read -p "Do you want to apply these changes? (y/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  echo "Applying Terraform changes..."
  terraform -chdir="${WORKSPACE_DIR}" apply tfplan
  
  echo "Deployment complete!"
  
  # Output important information
  echo "Web URL: $(terraform -chdir="${WORKSPACE_DIR}" output -raw web_url)"
  echo "Admin URL: $(terraform -chdir="${WORKSPACE_DIR}" output -raw admin_url)"
  echo "API URL: $(terraform -chdir="${WORKSPACE_DIR}" output -raw api_url)"
else
  echo "Deployment canceled."
fi 