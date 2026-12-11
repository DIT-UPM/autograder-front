# SPDX-License-Identifier: AGPL-3.0-or-later
# The web application: a static build served by nginx, which also proxies /api to the back end
# (with the /api prefix stripped), so the browser sees one origin and no CORS is needed.
#   docker build -t autograder-front .
#   docker run -p 8080:8080 -e BACKEND_URL=http://autograder-back:8000 autograder-front
FROM node:25-alpine@sha256:bdf2cca6fe3dabd014ea60163eca3f0f7015fbd5c7ee1b0e9ccb4ced6eb02ef4 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.30-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03

LABEL org.opencontainers.image.source=https://github.com/DIT-UPM/autograder-front

# Where nginx reaches the back end, from inside the container network.
ENV BACKEND_URL=http://autograder-back:8000
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

# Runs as the unprivileged nginx user, on port 8080.
EXPOSE 8080
