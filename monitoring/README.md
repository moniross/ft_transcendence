# Monitoring — Prometheus & Grafana

## Overview

Eventra uses **Prometheus** to collect application and infrastructure metrics and **Grafana** to visualize metrics and evaluate alert rules.

Monitoring services run through Docker Compose.

## Access

Start the project from the repository root:

```bash
make
```

Grafana is **not exposed through a host port by default**. It is accessible internally at `http://grafana:3000` from containers on `app-network`.

### Local Development Access

To access Grafana from your browser, run this temporary Docker Compose override from the project root:

```bash
docker compose -f compose.yaml -f - up -d --no-deps --force-recreate grafana <<'YAML'
services:
  grafana:
    ports:
      - "127.0.0.1:3001:3000"
    environment:
      GF_SERVER_ROOT_URL: "http://localhost:3001/"
      GF_SERVER_SERVE_FROM_SUB_PATH: "false"
YAML
```

Open **http://localhost:3001** and log in using the credentials configured in `.env`:

- `GRAFANA_ADMIN_USER`
- `GRAFANA_ADMIN_PASSWORD`

This override is temporary and binds Grafana only to the local machine. No additional Compose file is required.

To return Grafana to its default private configuration:

```bash
docker compose up -d --no-deps --force-recreate grafana
```

**Planned:** Access through the Eventra System Status admin page will be implemented in a separate PR, using Nginx and server-side ADMIN authorization.

## Dashboards

| Dashboard              | Purpose                                                                  |
| ---------------------- | ------------------------------------------------------------------------ |
| Application Monitoring | HTTP request rate, 5xx errors, latency, status codes, and Node.js memory |
| Infrastructure Health  | Backend availability, PostgreSQL availability, and database connections  |

Dashboards are automatically provisioned from the repository.

## Alert Rules

| Alert               | Trigger                                              |
| ------------------- | ---------------------------------------------------- |
| `BackendDown`       | Express backend is unavailable                       |
| `PostgreSQLDown`    | PostgreSQL monitoring reports a failure              |
| `HighHTTPErrorRate` | HTTP 5xx error rate exceeds the configured threshold |

View alert states under **Grafana → Alerting → Alert rules**.

**Note:** Alerts are evaluated and displayed in Grafana only. No external notification contact point is currently configured.

## Useful Commands

```bash
# Check monitoring containers
docker compose ps grafana prometheus postgres-exporter

# View Grafana logs
docker compose logs --tail=100 grafana

# Recreate Grafana without deleting persistent data
docker compose up -d --force-recreate grafana
```

## Configuration

- `monitoring/prometheus/prometheus.yml` — Prometheus scrape configuration
- `monitoring/grafana/dashboards/` — Dashboard definitions
- `monitoring/grafana/provisioning/` — Data source, dashboard, and alert provisioning

Grafana stores persistent data in the `grafana_data` Docker volume.

Do not use `docker compose down -v` unless you intentionally want to remove persistent project data.
