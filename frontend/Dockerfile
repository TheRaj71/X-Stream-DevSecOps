# Stage 1: Use official Node 24 Alpine image to compile the Vite React frontend
FROM node:24-alpine AS build
# Set working directory inside the build container
WORKDIR /app
# Copy package manifests first so Docker layer caching reuses npm install when deps are unchanged
COPY package*.json ./
# Install exact dependencies from package-lock.json
RUN npm ci
# Copy the remaining frontend source code into the build container
COPY . .
# Build the optimized static production bundle into /app/dist
RUN npm run build

# Stage 2: Use lightweight stable Alpine Nginx image to serve static files in production
FROM nginx:stable-alpine
# Apply latest Alpine security patches so Trivy image scans pass with zero HIGH/CRITICAL OS CVEs
RUN apk upgrade --no-cache
# Prepare writable Nginx cache, log, and PID directories so non-root USER nginx starts cleanly
RUN mkdir -p /var/cache/nginx /var/log/nginx && \
    chown -R nginx:nginx /var/cache/nginx /var/log/nginx /etc/nginx/conf.d && \
    sed -i 's|/run/nginx.pid|/tmp/nginx.pid|' /etc/nginx/nginx.conf
# Replace default Nginx server config with our non-root SPA + /health + /nginx_status config
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Copy only the compiled static dist/ artifacts from Stage 1 (excludes Node.js and source code)
COPY --from=build /app/dist /usr/share/nginx/html
# Document the unprivileged listening port used by Nginx
EXPOSE 8080
# Run container as the non-root nginx user for container security hardening
USER nginx
# Keep Nginx in the foreground so Docker/Kubernetes monitors the container process
CMD ["nginx", "-g", "daemon off;"]
