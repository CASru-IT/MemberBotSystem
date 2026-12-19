# Migration reproducibility: better-sqlite3 11.9.1 does not build on Node 26.
# This is the exact Node base used by the last known-good Snap Docker image.
FROM node:25.9.0-bookworm-slim@sha256:e49fd70491eb042270f974167c874d6245287263ffc16422fcf93b3c150409d8 AS base

# 必要なシステムパッケージをインストール
# zbar-tools: QRコードの読み取りに必要
# fonts-noto-cjk: QRコードに含める文字列の文字化け対策
RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
  --mount=type=cache,target=/var/lib/apt,sharing=locked \
  rm -f /etc/apt/apt.conf.d/docker-clean \
  && apt-get update && apt-get install -y --no-install-recommends \
  zbar-tools       \
  fonts-noto-cjk   \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*

FROM base AS deps

WORKDIR /app

# better-sqlite3はNode.jsのネイティブモジュールであり、ビルドにPythonとC/C++のビルドツールが必要です。
# python3: better-sqlite3のビルドに必要
# build-essential: SQLite3のネイティブモジュールをビルドするため
RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
  --mount=type=cache,target=/var/lib/apt,sharing=locked \
  rm -f /etc/apt/apt.conf.d/docker-clean \
  && apt-get update && apt-get install -y --no-install-recommends \
  python3         \
  build-essential \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./

RUN --mount=type=cache,target=/root/.npm \
  npm ci

FROM deps AS dev-deps

WORKDIR /app

RUN --mount=type=cache,target=/root/.npm \
  npm ci --include=dev

COPY . .

FROM dev-deps AS formatter

WORKDIR /app

CMD ["npx", "biome", "format"]

FROM dev-deps AS linter

WORKDIR /app

CMD ["npx", "biome", "lint"]

FROM deps AS dev-deps

WORKDIR /app

RUN --mount=type=cache,target=/root/.npm \
  npm ci --include=dev

COPY . .

FROM dev-deps AS formatter

WORKDIR /app

CMD ["npx", "biome", "format"]

FROM dev-deps AS linter

WORKDIR /app

CMD ["npx", "biome", "lint"]

FROM base AS runner

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

CMD ["npm", "start"]
