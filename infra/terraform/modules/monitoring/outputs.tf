output "email_notification_channel_id" {
  description = "ID of the email notification channel"
  value       = google_monitoring_notification_channel.email.id
}

output "slack_notification_channel_id" {
  description = "ID of the slack notification channel"
  value       = var.slack_webhook_url != "" ? google_monitoring_notification_channel.slack[0].id : null
}

output "dashboard_name" {
  description = "Name of the Renexus dashboard"
  value       = google_monitoring_dashboard.renexus_dashboard.dashboard_id
}

output "cpu_alert_policy_id" {
  description = "ID of the CPU alert policy"
  value       = google_monitoring_alert_policy.cpu_usage.id
}

output "memory_alert_policy_id" {
  description = "ID of the memory alert policy"
  value       = google_monitoring_alert_policy.memory_usage.id
}

output "latency_alert_policy_id" {
  description = "ID of the latency alert policy"
  value       = google_monitoring_alert_policy.latency.id
}

output "error_alert_policy_id" {
  description = "ID of the error logs alert policy"
  value       = google_monitoring_alert_policy.error_logs.id
} 