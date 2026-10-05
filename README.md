<div align="center">
  <img src="src/mainview/assets/logo.svg" alt="marquee" width="480" />
  <p>Your own cinema pre-show, for your living room.</p>
</div>

---

marquee builds a reel of ads and trailers, streams it to your Apple TV over AirPlay, and dims your Philips Hue lights as the show begins. When it ends, the lights go off so your movie can start.

marquee comes in two forms: a **desktop app** for direct use, and a **server** you can run headlessly and control from any browser on your network.

## Desktop app

Download for your platform from the [latest release](../../releases/latest):

| Platform | File             |
| -------- | ---------------- |
| macOS    | `marquee.dmg`    |
| Linux    | `marquee.tar.gz` |
| Windows  | `marquee.zip`    |

### Getting started

1. Open the app. It opens to the **Control Room**
2. Click the settings icon in the Playback panel to run the **Setup wizard**
3. Scan for your Apple TV and enter the PIN shown on screen
4. Optionally connect your Philips Hue bridge and pick which lights to control
5. Hit **Assemble Pre-show**. marquee handles the rest

## Server

The server is distributed as a Docker image and exposes the same UI over HTTP.

```sh
docker run -d \
  -p 4242:4242 \
  -v marquee-config:/root/.config/marquee \
  -v marquee-cache:/root/.cache/marquee \
  ghcr.io/syntaxxhd/marquee:latest
```

Or with Docker Compose — copy [`docker-compose.yml`](docker-compose.yml) and run:

```sh
docker compose up -d
```

Open `http://<host>:4242` to access the UI.

## Development

```sh
bun install
bun run download-bins                # fetch ffmpeg, ffprobe, yt-dlp into vendor/
bun run scripts/build-atvremote.ts   # build the atvremote binary
hutch run dev                        # launch the desktop app with watch mode
```

Type check, lint, and format:

```sh
bun run typecheck
bun run lint
bun run format:check
```

## Tech stack

- [Electrobun](https://electrobun.dev) (desktop shell, Bun backend + native webview)
- [Svelte 5](https://svelte.dev) (UI, runes reactivity)
- [Vite](https://vitejs.dev) (webview bundler)
- [pyatv](https://github.com/postlund/pyatv) (AirPlay via `atvremote`, PyInstaller-bundled)
- [fluent-ffmpeg](https://github.com/fluent-ffmpeg/node-fluent-ffmpeg) (pre-show assembly)
- [node-hue-api](https://github.com/peter-murray/node-hue-api) (Philips Hue)
