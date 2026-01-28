/**
 * Terraform backend configuration
 * This sets up remote state storage in Google Cloud Storage
 */

terraform {
  backend "gcs" {
    bucket = "renexus-terraform-state"
    prefix = "terraform/state"
  }
} 