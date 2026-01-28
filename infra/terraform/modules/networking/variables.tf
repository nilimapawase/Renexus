variable "vpc_name" {
  description = "Name of the VPC network"
  type        = string
  default     = "renexus-vpc"
}

variable "region" {
  description = "GCP region for resources"
  type        = string
  default     = "us-central1"
}

variable "private_subnet_cidr" {
  description = "CIDR range for the private subnet"
  type        = string
  default     = "10.0.0.0/20"
} 