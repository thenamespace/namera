# syntax=docker/dockerfile:1.7
# namera.ai. Build from the repository root: docker build -f apps/web/Dockerfile .

FROM node:24-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@12.21.0 --activate

FROM base AS builder
WORKDIR /app
# hog, PostHog's CLI that uploads source maps, uses the system trust store for HTTPS.
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*
# Fetch every package from the lockfile first, so this layer is cached until the lockfile changes.
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY patches ./patches
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm fetch
COPY . .
# Only the site, the workspace packages it imports, and the scripts that generate its API reference before the build;
# no install scripts (Foundry, git hooks) are needed. Without Foundry's build output, the reference reads NatSpec from
# the Solidity sources.
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --offline --ignore-scripts --filter "@namera-ai/web..." --filter "scripts..."
ARG SITE_URL="https://namera.ai"
# The PostHog project key is public (it ships in the browser bundle); without it analytics is off.
ARG POSTHOG_KEY=""
ARG POSTHOG_HOST="https://t.namespace.ninja"
# The commit, as the release events and error stack traces are tagged with.
ARG GIT_SHA="dev"
ARG POSTHOG_PROJECT_ID=""
# Source maps go to PostHog error tracking when the build gets the personal API key as a BuildKit secret
# (`--secret id=posthog_personal_api_key`): a secret never lands in an image layer, unlike a build argument.
RUN --mount=type=secret,id=posthog_personal_api_key \
  VITE_SITE_URL="$SITE_URL" VITE_POSTHOG_KEY="$POSTHOG_KEY" VITE_POSTHOG_HOST="$POSTHOG_HOST" GIT_SHA="$GIT_SHA" \
  POSTHOG_PROJECT_ID="$POSTHOG_PROJECT_ID" \
  POSTHOG_PERSONAL_API_KEY="$(cat /run/secrets/posthog_personal_api_key 2>/dev/null)" \
  pnpm --filter @namera-ai/web build
# Source maps are uploaded and deleted; none may ship.
RUN test -z "$(find apps/web/.output -name '*.map' -print -quit)"
# The OG route renders on demand for pages added after the build. ABC Favorit and Domaine Display ship in public/; the
# fallback serif and the mono labels come from Fontsource, so they're copied beside the server.
RUN mkdir -p /app/og-fonts \
    && cp -L apps/web/node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2 \
      apps/web/node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2 \
      apps/web/node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2 \
      /app/og-fonts/

FROM node:24-bookworm-slim AS runner
ENV NODE_ENV="production"
ENV NITRO_HOST="0.0.0.0"
ENV NITRO_PORT="8080"
WORKDIR /app
COPY --from=builder --chown=node:node /app/apps/web/.output/ ./
COPY --from=builder --chown=node:node /app/og-fonts/ ./og-fonts/
USER node
EXPOSE 8080
CMD ["node", "server/index.mjs"]
