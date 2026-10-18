### Nginx & Application Setup

Quick guide for starting the application and managing the local Docker environment through the `Makefile`.

---

#### 1. Quick Start

##### Step 1: Set up the environment

```bash
cp .env.example .env
```

Review the required values in `.env` before starting the application.

##### Step 2: Start the application

```bash
make
```

> `make` generates the self-signed development TLS certificates in `nginx/ssl/` if they do not exist, then starts the Docker Compose services in detached mode.

---

#### 2. Application Access

Nginx is the public entry point for the application.

- **HTTP:** `http://localhost:8080` → redirects to HTTPS
- **Frontend:** `https://localhost:8443`
- **Backend API:** `https://localhost:8443/api/`

> **NOTE:** Frontend, backend, and PostgreSQL ports are not published directly to the host.

---

#### 3. Makefile Commands

| Command             | Action                                                                                |
| ------------------- | ------------------------------------------------------------------------------------- |
| `make` / `make all` | Generates development TLS certificates if needed and starts all services              |
| `make up`           | Starts the Docker Compose services                                                    |
| `make down`         | Stops and removes the project containers                                              |
| `make restart`      | Restarts the application                                                              |
| `make logs`         | Follows logs from all Docker Compose services                                         |
| `make clean`        | Stops and cleans the project's temporary Docker resources                             |
| `make fclean`       | Removes the project environment, persistent database data, and local TLS certificates |
| `make re`           | Recreates the local environment from scratch                                          |

> **Warning:** `make fclean` removes persistent local database data.

---

#### 4. TLS Certificates

##### Development

Local development uses a self-signed TLS certificate generated with OpenSSL and stored in:

```text
nginx/ssl/
```

Because the certificate is self-signed, browsers do not trust it by default and will display a certificate warning.

This is expected in the local development environment.

HTTP requests are redirected to HTTPS.

##### Production

Production must use a certificate issued by a trusted Certificate Authority, such as Let's Encrypt.

The production deployment must provide Nginx with:

- the trusted certificate or full certificate chain
- the corresponding private key

The self-signed development certificate must not be used in production.
