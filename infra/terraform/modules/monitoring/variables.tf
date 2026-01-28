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

variable "cpu_threshold" {
  description = "Threshold for CPU usage alerts (0.0-1.0)"
  type        = number
  default     = 0.8
}

variable "memory_threshold" {
  description = "Threshold for memory usage alerts (0.0-1.0)"
  type        = number
  default     = 0.8
}

variable "latency_threshold" {
  description = "Threshold for latency alerts in milliseconds"
  type        = number
  default     = 1000
}

variable "error_threshold" {
  description = "Threshold for error log count alerts"
  type        = number
  default     = 5
} 