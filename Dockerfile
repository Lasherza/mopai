# ---- Build stage ----
FROM harbor.cicd.rain.co.za/docker.io/node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .
RUN npm run build

# ---- Production stage ----
FROM harbor.cicd.rain.co.za/docker.io/nginx:1.27-alpine

# Remove default configs
RUN rm /etc/nginx/conf.d/default.conf

# Custom nginx.conf: non-root, pid in /tmp, no "user" directive
COPY <<'NGINXCONF' /etc/nginx/nginx.conf
worker_processes auto;
pid /tmp/nginx.pid;
error_log /var/log/nginx/error.log warn;

events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';
    access_log /var/log/nginx/access.log main;

    sendfile on;
    keepalive_timeout 65;

    # Use /tmp for all temp paths (writable by non-root)
    client_body_temp_path /tmp/client_temp;
    proxy_temp_path       /tmp/proxy_temp;
    fastcgi_temp_path     /tmp/fastcgi_temp;
    uwsgi_temp_path       /tmp/uwsgi_temp;
    scgi_temp_path        /tmp/scgi_temp;

    server {
        listen       8080;
        server_name  _;
        root         /usr/share/nginx/html;
        index        index.html;

        # gzip compression
        gzip on;
        gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;
        gzip_min_length 256;

        # Serve runtime env config from writable /tmp
        location = /env.js {
            alias /tmp/env.js;
            add_header Cache-Control "no-cache";
        }

        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }

        # SPA fallback — serve index.html for all routes
        location / {
            try_files $uri $uri/ /index.html;
        }
    }
}
NGINXCONF

# Docker entrypoint: generates /tmp/env.js from VITE_* env vars, then starts nginx
COPY <<'ENTRYPOINT' /docker-entrypoint-custom.sh
#!/bin/sh
set -e

# Generate /tmp/env.js from all VITE_* environment variables
echo "window.__ENV__ = {" > /tmp/env.js
env | grep '^VITE_' | while IFS='=' read -r key value; do
  echo "  \"${key}\": \"${value}\"," >> /tmp/env.js
done
echo "};" >> /tmp/env.js

echo "Generated /tmp/env.js with runtime config"
cat /tmp/env.js

exec nginx -g "daemon off;"
ENTRYPOINT

# Fix permissions for non-root
RUN chmod +x /docker-entrypoint-custom.sh \
    && chown -R nginx:nginx /usr/share/nginx/html \
    && chown -R nginx:nginx /var/cache/nginx \
    && chown -R nginx:nginx /var/log/nginx \
    && chmod -R 755 /var/log/nginx

# Copy built assets from build stage
COPY --from=build --chown=nginx:nginx /app/dist /usr/share/nginx/html

# Run as non-root
USER nginx

EXPOSE 8080

ENTRYPOINT ["/docker-entrypoint-custom.sh"]
