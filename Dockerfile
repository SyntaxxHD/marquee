FROM oven/bun:1 AS builder
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 python3-dev python3-venv python-is-python3 libpython3.13 binutils gcc g++ git \
    && rm -rf /var/lib/apt/lists/*

RUN python3 -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
RUN pip install --upgrade pip
RUN pip install "pyinstaller>=6,<7"

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY src/ src/
COPY scripts/ scripts/
COPY svelte.config.js vite.config.ts tsconfig.json ./

RUN bun run download-bins
RUN bun run scripts/build-atvremote.ts
COPY .hutch/devkit/ .hutch/devkit/
RUN bun x vite build

FROM oven/bun:1
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --production --frozen-lockfile --ignore-scripts

COPY src/ src/
COPY tsconfig.json ./
COPY --from=builder /app/dist dist/
COPY --from=builder /app/vendor vendor/

EXPOSE 4242
ENV MARQUEE_BIND=0.0.0.0
CMD ["bun", "run", "src/server/index.ts"]
