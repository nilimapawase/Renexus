#!/bin/bash

# This script creates a GCS bucket for Terraform state management
# It should be run once before initializing Terraform

set -e

# Configuration
PROJECT_ID=${1:-$(gcloud config get-value project)}
BUCKET_NAME="renexus-terraform-state"
BUCKET_LOCATION="us-central1"

# Check if the bucket already exists
if gsutil ls -b gs://${BUCKET_NAME} > /dev/null 2>&1; then
  echo "Bucket gs://${BUCKET_NAME} already exists. Using existing bucket for state management."
else
  # Create a new bucket with versioning enabled
  echo "Creating bucket gs://${BUCKET_NAME} for Terraform state management..."
  gsutil mb -p ${PROJECT_ID} -l ${BUCKET_LOCATION} -b on gs://${BUCKET_NAME}
  
  # Enable versioning
  echo "Enabling versioning on the bucket..."
  gsutil versioning set on gs://${BUCKET_NAME}
  
  # Set lifecycle management
  echo "Setting lifecycle management to expire old versions after 30 days..."
  cat > /tmp/lifecycle.json <<EOF
{
  "rule": [
    {
      "action": {"type": "Delete"},
      "condition": {
        "isLive": false,
        "numNewerVersions": 3,
        "daysSinceNoncurrentTime": 30
      }
    }
  ]
}
EOF
  
  gsutil lifecycle set /tmp/lifecycle.json gs://${BUCKET_NAME}
  rm /tmp/lifecycle.json
  
  # Set appropriate permissions
  echo "Setting bucket permissions..."
  gsutil iam ch serviceAccount:terraform@${PROJECT_ID}.iam.gserviceaccount.com:roles/storage.admin gs://${BUCKET_NAME}
fi

echo ""
echo "Terraform state bucket setup complete."
echo "You can now initialize Terraform with: terraform init"
echo "" 