variable "project_id" {
  description = "The GCP project ID"
  type        = string
}

variable "region" {
  description = "The GCP region for resources"
  type        = string
  default     = "us-central1"
}

variable "zone" {
  description = "The GCP zone for resources"
  type        = string
  default     = "us-central1-a"
}

variable "project_prefix" {
  description = "Prefix for resource names"
  type        = string
  default     = "renexus"
}

variable "db_tier" {
  description = "The machine type for the PostgreSQL instance"
  type        = string
  default     = "db-g1-small"
}

variable "db_password" {
  description = "Password for the database user"
  type        = string
  sensitive   = true
}

variable "private_subnet_cidr" {
  description = "CIDR range for the private subnet"
  type        = string
  default     = "10.0.0.0/20"
}

variable "alert_email_address" {
  description = "Email address to send alerts to"
  type        = string
  default     = "alerts@renexus.com"
}

variable "slack_webhook_url" {
  description = "Slack webhook URL for sending alerts"
  type        = string
  default     = ""
  sensitive   = true
}

variable "slack_channel_name" {
  description = "Slack channel name for sending alerts"
  type        = string
  default     = "renexus-alerts"
} 