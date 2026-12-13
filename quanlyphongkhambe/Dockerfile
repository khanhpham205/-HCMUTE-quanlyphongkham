# # 1. Build
# FROM node:20-alpine AS builder
# WORKDIR /app
# COPY package*.json ./
# RUN npm install
# COPY . .
# RUN npm run build

# # 2. Production
# FROM node:20-alpine
# WORKDIR /app
# COPY package*.json ./
# RUN npm install --only=production
# COPY --from=builder /app/dist ./dist

# EXPOSE 8080
# CMD ["node", "dist/main.js"]


# 1. Build
FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 2. Production
FROM node:24-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=builder /app/dist ./dist
USER node

EXPOSE 8080
CMD ["node", "dist/main.js"]