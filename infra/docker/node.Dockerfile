# syntax=docker/dockerfile:1.7
# Builds the API or the worker:
#   docker build -f infra/docker/node.Dockerfile --build-arg APP=api -t trafiloop-api .
#   docker build -f infra/docker/node.Dockerfile --build-arg APP=worker -t trafiloop-worker .

ARG NODE_VERSION=22-alpine

FROM node:${NODE_VERSION} AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH NEXT_TELEMETRY_DISABLED=1 TURBO_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /repo

# Keep only the files the chosen app needs, so unrelated changes don't bust the cache.
FROM base AS pruner
ARG APP
COPY . .
RUN pnpm dlx turbo@2.11.14 prune @trafiloop/${APP} --docker

FROM base AS builder
ARG APP
COPY --from=pruner /repo/out/json/ .
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile
COPY --from=pruner /repo/out/full/ .
RUN pnpm turbo run build --filter=@trafiloop/${APP}
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm --filter @trafiloop/${APP} deploy --prod --legacy /out

FROM node:${NODE_VERSION} AS runner
ARG APP
ENV NODE_ENV=production
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=builder --chown=app:app /out/ .
USER app
EXPOSE 4000
CMD ["node", "dist/main.js"]
