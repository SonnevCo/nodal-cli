FROM node:22-slim

WORKDIR /app
COPY package.json tsconfig.json ./
COPY src ./src
RUN npm install && npm run build

ENTRYPOINT ["node", "/app/dist/index.js", "mcp"]
