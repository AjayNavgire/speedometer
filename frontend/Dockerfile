# ── Frontend Dockerfile ─────────────────────────────────────────────────────
# Stage 1: Build the React app
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json ./
RUN npm install

COPY public/ ./public/
COPY src/     ./src/

# Bake in API URLs at build time
ENV REACT_APP_API_BASE_URL=http://localhost:4000
ENV REACT_APP_WS_URL=ws://localhost:4000
ENV REACT_APP_MAX_HISTORY=60

RUN npm run build

# ── Stage 2: Serve with Nginx ────────────────────────────────────────────────
FROM nginx:alpine

COPY --from=builder /app/build /usr/share/nginx/html
COPY ../nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
