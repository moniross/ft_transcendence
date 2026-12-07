NAME         = my_app
COMPOSE_FILE = compose.yaml

SSL_DIR      = ./nginx/ssl
CERT         = $(SSL_DIR)/app.crt
KEY          = $(SSL_DIR)/app.key
BACKUP_DIR   = ../ft_transcendence_backups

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

backup-dir:
	mkdir -p $(BACKUP_DIR)
	chmod 700 $(BACKUP_DIR)

up: backup-dir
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
	printf "⚠️  Do you want to remove containers and volumes? [y/N] " && read ans && [ "$$ans" = "y" ] || exit 1
	docker compose -f $(COMPOSE_FILE) down -v

fclean:
	printf "⛔️ Do you want to Purge containers, volumes, images, and $(SSL_DIR)? [y/N] " && read ans && [ "$$ans" = "y" ] || exit 1
	docker compose -f $(COMPOSE_FILE) down -v --rmi all --remove-orphans
	rm -rf $(SSL_DIR)

re: fclean all

.PHONY: all certs backup-dir up down restart logs ps clean fclean re
.SILENT: