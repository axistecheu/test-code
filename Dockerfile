# Dockerfile with real-world issues

# DOCKER ISSUE: Using latest tag - unpredictable builds
FROM node:latest

# DOCKER ISSUE: Running as root
# DOCKER ISSUE: No specific user created

# DOCKER ISSUE: No WORKDIR set initially
WORKDIR /app

# DOCKER ISSUE: Copying entire directory - includes unnecessary files
COPY . .

# DOCKER ISSUE: Installing dependencies after copy - no layer caching
RUN npm install

# DOCKER ISSUE: No .dockerignore - copying node_modules, .git, etc.

# DOCKER ISSUE: Exposing port but not documenting
EXPOSE 3000

# DOCKER ISSUE: No health check
# HEALTHCHECK --interval=30s CMD node healthcheck.js

# DOCKER ISSUE: Using CMD instead of ENTRYPOINT
# DOCKER ISSUE: No signal handling for graceful shutdown
CMD ["node", "server.js"]

# DOCKER ISSUE: No labels for metadata
# LABEL maintainer="team@example.com"
# LABEL version="1.0"

# DOCKER ISSUE: No multi-stage build - includes build tools in final image
# DOCKER ISSUE: Image not optimized for size
