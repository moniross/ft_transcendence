NAME         = my_app
COMPOSE_FILE = compose.yaml

SSL_DIR      = ./nginx/ssl
CERT         = $(SSL_DIR)/app.crt
KEY          = $(SSL_DIR)/app.key

all: certs up

certs:
	if [ ! -f $(CERT) ] || [ ! -f $(KEY) ]; then \
		mkdir -p $(SSL_DIR); \
		openssl req -x509 -nodes -days 365 \
			-newkey rsa:2048 \
			-keyout $(KEY) \
			-out $(CERT) \
			-subj "/CN=localhost" \
			-addext "subjectAltName=DNS:localhost,IP:127.0.0.1"; \
		chmod 600 $(KEY); \
		chmod 644 $(CERT); \
	fi

up:
	docker compose -f $(COMPOSE_FILE) up -d

down:
	docker compose -f $(COMPOSE_FILE) down

restart:
	docker compose -f $(COMPOSE_FILE) restart

logs:
	- docker compose -f $(COMPOSE_FILE) logs -f

ps:
	docker compose -f $(COMPOSE_FILE) ps

clean:
	docker compose -f $(COMPOSE_FILE) down

fclean:
	read -p "⛔️ Do you want to Purge containers, volumes, images, and $(SSL_DIR)? [y/N] " ans && [ "$$ans" = "y" ] || exit 1
	docker compose -f $(COMPOSE_FILE) down -v --rmi all --remove-orphans
	rm -rf $(SSL_DIR)

re: fclean all

.SILENT: