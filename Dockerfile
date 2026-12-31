FROM node:24-alpine
WORKDIR /app
COPY dist/ ./
CMD ["node", "server/index.ts"]
