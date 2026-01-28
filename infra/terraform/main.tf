/**
 * Main Terraform configuration for Renexus infrastructure
 */

provider "google" {
  project = var.project_id
  region  = var.region
  zone    = var.zone
}

provider "google-beta" {
  project = var.project_id
  region  = var.region
  zone    = var.zone
}

# Enable required GCP APIs
resource "google_project_service" "cloud_run_api" {
  service = "run.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "cloud_sql_api" {
  service = "sqladmin.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "redis_api" {
  service = "redis.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "monitoring_api" {
  service = "monitoring.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "logging_api" {
  service = "logging.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "artifact_registry_api" {
  service = "artifactregistry.googleapis.com"
  disable_on_destroy = false
}

# Networking setup
module "networking" {
  source = "./modules/networking"
  
  vpc_name            = "${var.project_prefix}-vpc"
  region              = var.region
  private_subnet_cidr = var.private_subnet_cidr
}

# Monitoring and logging setup
module "monitoring" {
  source = "./modules/monitoring"
  
  alert_email_address = var.alert_email_address
  slack_webhook_url   = var.slack_webhook_url
  slack_channel_name  = var.slack_channel_name
  
  # Wait for the monitoring API to be enabled
  depends_on = [
    google_project_service.monitoring_api,
    google_project_service.logging_api
  ]
}

# PostgreSQL database
resource "google_sql_database_instance" "postgres" {
  name             = "${var.project_prefix}-postgres"
  database_version = "POSTGRES_14"
  region           = var.region
  
  settings {
    tier = var.db_tier
    
    backup_configuration {
      enabled    = true
      start_time = "02:00"
    }
    
    maintenance_window {
      day          = 7  # Sunday
      hour         = 1
      update_track = "stable"
    }
    
    insights_config {
      query_insights_enabled  = true
      query_string_length     = 1024
      record_application_tags = true
      record_client_address   = true
    }
    
    ip_configuration {
      ipv4_enabled    = false
      private_network = module.networking.vpc_id
    }
  }
  
  deletion_protection = true
  
  depends_on = [
    google_project_service.cloud_sql_api,
    module.networking
  ]
}

# PostgreSQL database
resource "google_sql_database" "database" {
  name     = "renexus"
  instance = google_sql_database_instance.postgres.name
}

# PostgreSQL user
resource "google_sql_user" "users" {
  name     = "renexus-app"
  instance = google_sql_database_instance.postgres.name
  password = var.db_password
}

# Redis cache
resource "google_redis_instance" "cache" {
  name           = "${var.project_prefix}-redis"
  tier           = "BASIC"
  memory_size_gb = 1
  
  region                  = var.region
  authorized_network      = module.networking.vpc_id
  connect_mode            = "PRIVATE_SERVICE_ACCESS"
  redis_version           = "REDIS_6_X"
  display_name            = "Renexus Redis Cache"
  
  depends_on = [
    google_project_service.redis_api,
    module.networking
  ]
}

# Storage bucket for assets
resource "google_storage_bucket" "assets" {
  name          = "${var.project_prefix}-assets"
  location      = var.region
  force_destroy = false
  
  uniform_bucket_level_access = true
  
  versioning {
    enabled = true
  }
  
  lifecycle_rule {
    condition {
      age = 30
    }
    action {
      type = "Delete"
    }
  }
  
  cors {
    origin          = ["https://*.renexus.app"]
    method          = ["GET", "HEAD", "PUT", "POST", "DELETE"]
    response_header = ["*"]
    max_age_seconds = 3600
  }
}

# Artifact Registry repository for container images
resource "google_artifact_registry_repository" "renexus" {
  location      = var.region
  repository_id = "${var.project_prefix}-containers"
  format        = "DOCKER"
  
  depends_on = [
    google_project_service.artifact_registry_api
  ]
}

# Cloud Run service for Web
resource "google_cloud_run_service" "web" {
  name     = "${var.project_prefix}-web"
  location = var.region
  
  template {
    spec {
      containers {
        image = "gcr.io/${var.project_id}/renexus-web:latest"
        
        env {
          name  = "DATABASE_URL"
          value = "postgresql://${google_sql_user.users.name}:${var.db_password}@${google_sql_database_instance.postgres.private_ip_address}:5432/${google_sql_database.database.name}"
        }
        
        env {
          name  = "REDIS_URL"
          value = "redis://${google_redis_instance.cache.host}:${google_redis_instance.cache.port}"
        }
        
        env {
          name  = "API_URL"
          value = "https://${google_cloud_run_service.api.status[0].url}"
        }
        
        env {
          name  = "STORAGE_BUCKET"
          value = google_storage_bucket.assets.name
        }
        
        resources {
          limits = {
            cpu    = "1000m"
            memory = "512Mi"
          }
        }
      }
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }
  
  depends_on = [google_cloud_run_service.api]
}

# Cloud Run service for Admin
resource "google_cloud_run_service" "admin" {
  name     = "${var.project_prefix}-admin"
  location = var.region
  
  template {
    spec {
      containers {
        image = "gcr.io/${var.project_id}/renexus-admin:latest"
        
        env {
          name  = "DATABASE_URL"
          value = "postgresql://${google_sql_user.users.name}:${var.db_password}@${google_sql_database_instance.postgres.private_ip_address}:5432/${google_sql_database.database.name}"
        }
        
        env {
          name  = "REDIS_URL"
          value = "redis://${google_redis_instance.cache.host}:${google_redis_instance.cache.port}"
        }
        
        env {
          name  = "API_URL"
          value = "https://${google_cloud_run_service.api.status[0].url}"
        }
        
        env {
          name  = "STORAGE_BUCKET"
          value = google_storage_bucket.assets.name
        }
        
        resources {
          limits = {
            cpu    = "1000m"
            memory = "512Mi"
          }
        }
      }
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }
  
  depends_on = [google_cloud_run_service.api]
}

# Cloud Run service for API
resource "google_cloud_run_service" "api" {
  name     = "${var.project_prefix}-api"
  location = var.region
  
  template {
    spec {
      containers {
        image = "gcr.io/${var.project_id}/renexus-api:latest"
        
        env {
          name  = "DATABASE_URL"
          value = "postgresql://${google_sql_user.users.name}:${var.db_password}@${google_sql_database_instance.postgres.private_ip_address}:5432/${google_sql_database.database.name}"
        }
        
        env {
          name  = "REDIS_URL"
          value = "redis://${google_redis_instance.cache.host}:${google_redis_instance.cache.port}"
        }
        
        env {
          name  = "STORAGE_BUCKET"
          value = google_storage_bucket.assets.name
        }
        
        resources {
          limits = {
            cpu    = "1000m"
            memory = "512Mi"
          }
        }
      }
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }
  
  depends_on = [
    google_sql_database_instance.postgres,
    google_redis_instance.cache
  ]
}

# Make services public
resource "google_cloud_run_service_iam_member" "web_public" {
  location = google_cloud_run_service.web.location
  service  = google_cloud_run_service.web.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}

resource "google_cloud_run_service_iam_member" "admin_public" {
  location = google_cloud_run_service.admin.location
  service  = google_cloud_run_service.admin.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}

resource "google_cloud_run_service_iam_member" "api_public" {
  location = google_cloud_run_service.api.location
  service  = google_cloud_run_service.api.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}

# Cloud Monitoring Alert Policy
resource "google_monitoring_alert_policy" "api_latency" {
  display_name = "API High Latency"
  combiner     = "OR"
  conditions {
    display_name = "API Latency > 500ms"
    condition_threshold {
      filter     = "resource.type = \"cloud_run_revision\" AND resource.labels.service_name = \"renexus-api\" AND metric.type = \"run.googleapis.com/request_latencies\""
      duration   = "60s"
      comparison = "COMPARISON_GT"
      threshold_value = 500
      aggregations {
        alignment_period   = "60s"
        per_series_aligner = "ALIGN_PERCENTILE_99"
      }
    }
  }
  
  notification_channels = [
    google_monitoring_notification_channel.email.name
  ]
}

# Cloud Monitoring Notification Channel
resource "google_monitoring_notification_channel" "email" {
  display_name = "Email Notification Channel"
  type         = "email"
  labels = {
    email_address = "devops@renexus.com"
  }
} 