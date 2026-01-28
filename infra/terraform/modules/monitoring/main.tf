/**
 * Monitoring module for Renexus infrastructure
 * This module creates monitoring resources, dashboards, and alerting policies
 */

# Create a monitoring notification channel (email)
resource "google_monitoring_notification_channel" "email" {
  display_name = "Email Notification Channel"
  type         = "email"
  labels = {
    email_address = var.alert_email_address
  }
}

# Create a monitoring notification channel (slack)
resource "google_monitoring_notification_channel" "slack" {
  count        = var.slack_webhook_url != "" ? 1 : 0
  display_name = "Slack Notification Channel"
  type         = "slack"
  labels = {
    channel_name  = var.slack_channel_name
    auth_token    = var.slack_webhook_url
  }
}

# Create a CPU usage alerting policy
resource "google_monitoring_alert_policy" "cpu_usage" {
  display_name = "High CPU Usage Alert Policy"
  combiner     = "OR"
  conditions {
    display_name = "CPU usage exceeding threshold"
    condition_threshold {
      filter     = "resource.type = \"cloud_run_revision\" AND metric.type=\"run.googleapis.com/container/cpu/utilization\""
      duration   = "60s"
      comparison = "COMPARISON_GT"
      threshold_value = var.cpu_threshold
      aggregations {
        alignment_period   = "60s"
        per_series_aligner = "ALIGN_PERCENTILE_99"
      }
    }
  }

  notification_channels = concat(
    [google_monitoring_notification_channel.email.name],
    var.slack_webhook_url != "" ? [google_monitoring_notification_channel.slack[0].name] : []
  )
}

# Create a memory usage alerting policy
resource "google_monitoring_alert_policy" "memory_usage" {
  display_name = "High Memory Usage Alert Policy"
  combiner     = "OR"
  conditions {
    display_name = "Memory usage exceeding threshold"
    condition_threshold {
      filter     = "resource.type = \"cloud_run_revision\" AND metric.type=\"run.googleapis.com/container/memory/utilization\""
      duration   = "60s"
      comparison = "COMPARISON_GT"
      threshold_value = var.memory_threshold
      aggregations {
        alignment_period   = "60s"
        per_series_aligner = "ALIGN_PERCENTILE_99"
      }
    }
  }

  notification_channels = concat(
    [google_monitoring_notification_channel.email.name],
    var.slack_webhook_url != "" ? [google_monitoring_notification_channel.slack[0].name] : []
  )
}

# Create a latency alerting policy
resource "google_monitoring_alert_policy" "latency" {
  display_name = "High Latency Alert Policy"
  combiner     = "OR"
  conditions {
    display_name = "Request latency exceeding threshold"
    condition_threshold {
      filter     = "resource.type = \"cloud_run_revision\" AND metric.type=\"run.googleapis.com/request_latencies\""
      duration   = "60s"
      comparison = "COMPARISON_GT"
      threshold_value = var.latency_threshold
      aggregations {
        alignment_period   = "60s"
        per_series_aligner = "ALIGN_PERCENTILE_95"
      }
    }
  }

  notification_channels = concat(
    [google_monitoring_notification_channel.email.name],
    var.slack_webhook_url != "" ? [google_monitoring_notification_channel.slack[0].name] : []
  )
}

# Create a custom dashboard for Renexus services
resource "google_monitoring_dashboard" "renexus_dashboard" {
  dashboard_json = <<EOF
{
  "displayName": "Renexus Services Dashboard",
  "gridLayout": {
    "widgets": [
      {
        "title": "CPU Utilization",
        "xyChart": {
          "dataSets": [
            {
              "timeSeriesQuery": {
                "timeSeriesFilter": {
                  "filter": "resource.type = \"cloud_run_revision\" AND metric.type=\"run.googleapis.com/container/cpu/utilization\"",
                  "aggregation": {
                    "perSeriesAligner": "ALIGN_PERCENTILE_99",
                    "crossSeriesReducer": "REDUCE_MEAN",
                    "groupByFields": [
                      "metadata.system_labels.service_name"
                    ]
                  }
                }
              },
              "plotType": "LINE"
            }
          ],
          "yAxis": {
            "label": "CPU Utilization",
            "scale": "LINEAR"
          }
        }
      },
      {
        "title": "Memory Utilization",
        "xyChart": {
          "dataSets": [
            {
              "timeSeriesQuery": {
                "timeSeriesFilter": {
                  "filter": "resource.type = \"cloud_run_revision\" AND metric.type=\"run.googleapis.com/container/memory/utilization\"",
                  "aggregation": {
                    "perSeriesAligner": "ALIGN_PERCENTILE_99",
                    "crossSeriesReducer": "REDUCE_MEAN",
                    "groupByFields": [
                      "metadata.system_labels.service_name"
                    ]
                  }
                }
              },
              "plotType": "LINE"
            }
          ],
          "yAxis": {
            "label": "Memory Utilization",
            "scale": "LINEAR"
          }
        }
      },
      {
        "title": "Request Count",
        "xyChart": {
          "dataSets": [
            {
              "timeSeriesQuery": {
                "timeSeriesFilter": {
                  "filter": "resource.type = \"cloud_run_revision\" AND metric.type=\"run.googleapis.com/request_count\"",
                  "aggregation": {
                    "perSeriesAligner": "ALIGN_RATE",
                    "crossSeriesReducer": "REDUCE_SUM",
                    "groupByFields": [
                      "metadata.system_labels.service_name"
                    ]
                  }
                }
              },
              "plotType": "LINE"
            }
          ],
          "yAxis": {
            "label": "Requests per second",
            "scale": "LINEAR"
          }
        }
      },
      {
        "title": "Request Latency",
        "xyChart": {
          "dataSets": [
            {
              "timeSeriesQuery": {
                "timeSeriesFilter": {
                  "filter": "resource.type = \"cloud_run_revision\" AND metric.type=\"run.googleapis.com/request_latencies\"",
                  "aggregation": {
                    "perSeriesAligner": "ALIGN_PERCENTILE_95",
                    "crossSeriesReducer": "REDUCE_MEAN",
                    "groupByFields": [
                      "metadata.system_labels.service_name"
                    ]
                  }
                }
              },
              "plotType": "LINE"
            }
          ],
          "yAxis": {
            "label": "Latency (ms)",
            "scale": "LINEAR"
          }
        }
      }
    ]
  }
}
EOF
}

# Set up log-based metrics for error monitoring
resource "google_logging_metric" "error_count" {
  name        = "renexus-error-count"
  description = "Count of error log entries across Renexus services"
  filter      = "resource.type=cloud_run_revision AND severity>=ERROR"
  metric_descriptor {
    metric_kind = "DELTA"
    value_type  = "INT64"
    labels {
      key         = "service"
      value_type  = "STRING"
      description = "The Cloud Run service"
    }
  }
  label_extractors = {
    "service" = "REGEXP_EXTRACT(resource.labels.service_name, \"(.*)\")"
  }
}

# Create an alerting policy for error logs
resource "google_monitoring_alert_policy" "error_logs" {
  display_name = "Error Logs Alert Policy"
  combiner     = "OR"
  conditions {
    display_name = "Error logs exceeding threshold"
    condition_threshold {
      filter     = "metric.type=\"logging.googleapis.com/user/${google_logging_metric.error_count.name}\" AND resource.type=\"cloud_run_revision\""
      duration   = "60s"
      comparison = "COMPARISON_GT"
      threshold_value = var.error_threshold
      aggregations {
        alignment_period   = "60s"
        per_series_aligner = "ALIGN_RATE"
      }
    }
  }

  notification_channels = concat(
    [google_monitoring_notification_channel.email.name],
    var.slack_webhook_url != "" ? [google_monitoring_notification_channel.slack[0].name] : []
  )
} 