output "web_url" {
  description = "URL of the web application"
  value       = google_cloud_run_service.web.status[0].url
}

output "admin_url" {
  description = "URL of the admin application"
  value       = google_cloud_run_service.admin.status[0].url
}

output "api_url" {
  description = "URL of the API service"
  value       = google_cloud_run_service.api.status[0].url
}

output "db_instance_name" {
  description = "Name of the database instance"
  value       = google_sql_database_instance.postgres.name
}

output "db_connection_string" {
  description = "Connection string for the database (sensitive)"
  value       = "postgresql://${google_sql_user.users.name}:${var.db_password}@${google_sql_database_instance.postgres.private_ip_address}:5432/${google_sql_database.database.name}"
  sensitive   = true
}

output "redis_host" {
  description = "Redis instance host"
  value       = google_redis_instance.cache.host
}

output "redis_port" {
  description = "Redis instance port"
  value       = google_redis_instance.cache.port
}

output "assets_bucket" {
  description = "Name of the assets storage bucket"
  value       = google_storage_bucket.assets.name
}

output "container_registry" {
  description = "Artifact Registry repository URL"
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.renexus.repository_id}"
}

output "vpc_name" {
  description = "Name of the VPC network"
  value       = module.networking.vpc_name
}

output "monitoring_dashboard_name" {
  description = "Name of the monitoring dashboard"
  value       = module.monitoring.dashboard_name
} 