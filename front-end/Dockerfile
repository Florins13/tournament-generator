# ---- Build stage: compile the React app into static files (dist/) ----
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Vite inlines VITE_* variables into the bundle at BUILD time (a static bundle has no runtime env).
# A real environment variable wins over .env.production.
ARG VITE_API_URL=http://localhost:8080
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# ---- Runtime stage: nginx serves dist/ (SPA fallback to index.html in nginx/default.conf) ----
FROM nginx:1.27-alpine
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
