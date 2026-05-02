FROM node:20-slim AS base
WORKDIR /app

# 安裝依賴
COPY package.json package-lock.json ./
COPY client/package.json client/
COPY server/package.json server/
RUN npm ci

# 複製原始碼
COPY client/ client/
COPY server/ server/

# 建置前端
RUN npm run build -w client

# 建置後端
RUN npm run build -w server 2>/dev/null || true

EXPOSE 3099
CMD ["npm", "run", "start", "-w", "server"]
