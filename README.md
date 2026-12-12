# Larkspur House

A first-person botanical mystery set on an English seaside estate. On the last day of her lighthouse watch, Nell sends Ada a sea chest with six locked drawers. Grow 18 fictional plants, follow 54 clues and use the flowers to open each drawer. Inside, six puzzles piece together their life on the coast. Six optional stained-glass puzzles unlock keepsakes and hang the finished glass in the estate. The game is designed for a leisurely evening, with no timers, penalties or sign-in.

![Larkspur House and its garden](assets/larkspur.webp)

## Play offline

Download **Larkspur-House.html** from the [latest release](https://github.com/ncecere/larkspur-house/releases/latest) and open it in a current browser with WebGL 2. All art, fonts, 3D models and music run locally. No server or internet connection is needed.

Use WASD to walk, drag to look around and select an object or its gold diamond to inspect it. You can also click the ground to walk, use the arrow keys to look and press E to interact. On touchscreens, use the movement buttons and drag to look. J opens the journal, M opens the map and Escape pauses. Find the golden seed packet in the Sun Court first.

Progress autosaves in your current browser where storage is available. To move to a different computer, browser, web address or local file, use **Settings → Export save** first, then **Load file** at your destination. Clearing site data can erase local progress.

Finished a chapter in the first version? Open that chapter’s chest from the journal and choose **Replay puzzle**. This leaves your later chapters and saved progress intact.

## Develop

Use Node 22.13 or newer and Chrome for the browser tests.

```sh
npm ci
npm run dev
```

| Command | What it verifies or creates |
| --- | --- |
| `npm run check` | Lint, deterministic tests, optimized build and standalone packaging checks |
| `npm run play` | First interaction and save recovery in an isolated Chrome profile |
| `npm run play:all` | Automated run from title to ending including all 54 clues, six drawers and six windows |
| `npm run touch` | Mobile Chrome emulation through a first bloom, walking and a reload |
| `npm run scenes` | Desktop and mobile screenshots for visual review |
| `npm run gift` | Single-file game with embedded third-party notices |

The checks follow the approach discussed by Lauren Tan and Matt Palmer in [their conversation about feedback loops](https://youtu.be/7_kbBlaCQ9k?t=1290), [property testing](https://youtu.be/7_kbBlaCQ9k?t=1944) and [short project instructions](https://youtu.be/7_kbBlaCQ9k?t=2365). An independent walkthrough exercises each control. Randomized tests check reversible moves, tile placements, hints and save recovery. The browser test uses known solutions, so it cannot measure human playtime or puzzle difficulty.

## Credits

Original game, story, puzzles, procedural geometry and synthesized score. [Art sources and prompts](assets/art.md) describe the title painting, botanical plates and closing scene. The game uses Three.js and the Cormorant Garamond, Nunito Sans and Italianno fonts. The offline build includes their license notices.

## Home lab

The container serves the entire game on port 8080 as an unprivileged user. It needs no persistent storage or backend. A device opening a different URL will need an exported save to continue the same game.

Build from this repository with Docker Compose on a Linux AMD64 or ARM64 host.

```sh
docker compose up -d --build
```

Open `http://YOUR-HOST:8080` in a browser. Set `LARKSPUR_PORT` to change the host port. Check `/healthz` for a plain-text health response.

To run a prebuilt image without a registry login, download your architecture’s archive from the [release](https://github.com/ncecere/larkspur-house/releases/latest). Use `arm64` instead of `amd64` on a 64-bit ARM host.

```sh
docker load -i larkspur-house-linux-amd64.tar.gz
docker run -d --name larkspur-house -p 8080:8080 --restart unless-stopped ghcr.io/ncecere/larkspur-house:1.1.0
```

The same version and `latest` are available through GitHub Container Registry to authenticated accounts with package access. The public release includes SHA-256 checksums.
