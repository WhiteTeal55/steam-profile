<div align="center">

# Steam Profile

「 自托管的 Steam 个人资料查看器 」

</div>

基于 [Vue 3](https://vuejs.org/)、[Vite](https://vite.dev/) 与 [Node.js](https://nodejs.org/) 原生 HTTP 服务。

[📦 从源码构建](#从源码构建)

[🐳 Docker 部署](#docker-部署)

[⚙ 环境变量](#环境变量)

[🔐 隐私声明](#隐私声明)

[📄 开源许可](#开源许可)

# 从源码构建

需要 **[Node.js](https://nodejs.org/en/download)**（>= 24）与 **[pnpm](https://pnpm.io/installation)**。

```sh
# 开发（http://127.0.0.1:19968）
pnpm install
pnpm run dev

# 构建与启动（http://127.0.0.1:<port>，可以传端口如 node dist/server/index.ts 8080）
pnpm run build
pnpm start
```

| 命令                  | 说明                         |
| --------------------- | ---------------------------- |
| `pnpm run type`       | 进行 `vue-tsc` 类型检查      |
| `pnpm run lint-check` | 进行 ESLint 与 Prettier 检查 |
| `pnpm run lint`       | 自动修复 ESLint 问题         |
| `pnpm run format`     | 进行 Prettier 格式化         |

# Docker 部署

基于 [compose.yaml](./compose.yaml) 与 [Dockerfile](./Dockerfile)（[node:24-alpine](https://hub.docker.com/_/node/tags?name=24-alpine)）：

1. 在服务器创建目录并放置 `compose.yaml`。
2. 如果需要非本机访问，必须在 `compose.yaml` 中配置 `ALLOWED_HOSTS`。
3. 在该目录执行 `docker compose up -d`，访问 `http://<host>:<port>`。

- **更新应用 / 镜像**：`docker compose pull && docker compose up -d && docker image prune -f`
- **查看日志**：`docker compose logs -f`
- **返回 `403 Forbidden`**：检查 `ALLOWED_HOSTS` 是否包含了访问主机名并执行 `docker compose up -d`；反向代理需要保留原始 `Host` 头。

# 环境变量

| 变量            | 默认值      | 说明                                 |
| --------------- | ----------- | ------------------------------------ |
| `HOST`          | `127.0.0.1` | 监听地址（Docker 中设为 `0.0.0.0`）  |
| `PORT`          | `20039`     | 监听端口（未设置时取首个命令行参数） |
| `ALLOWED_HOSTS` | 仅本机      | 额外允许的主机名，逗号分隔           |

默认仅放行 `127.0.0.1`、`localhost`、`[::1]` 的同源 `http(s):` 请求。

# 隐私声明

首次使用请在右上角填入 [Steam Web API Key](https://steamcommunity.com/dev/apikey)。密钥仅存储于浏览器 `localStorage`，查询时通过 `X-Steam-API-Key` 请求头转发，不写入服务端。

# 开源许可

见 [LICENSE](./LICENSE)。
