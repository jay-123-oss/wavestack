# Wavestack Website

Official responsive landing page for **Wavestack** — a deterministic `#![no_std]` zero-heap Rust collision-avoidance and wind-stability reflex engine for autonomous micro-UAVs and edge robotics.

- **Live Site:** [wavestack.pages.dev](https://wavestack.pages.dev)
- **Contact:** jaydeepprajapati30941@gmail.com
- **Demo:** [QNX 8.0 Flight & Reflex Demo (YouTube)](https://www.youtube.com/watch?v=2bQYYuYMOuo&t=11s)
- **GitHub:** [jay-123-oss](https://github.com/jay-123-oss)

## Deployment (Cloudflare)

This is a static site (zero build step required) with caching and security headers pre-configured in `_headers` (Cloudflare Pages / Workers Static Assets) and `vercel.json`.

- **Cloudflare Dashboard:** Connect `jay-123-oss/wavestack` → Build command: *(none)* → Output directory: `/` → Deploy.
- **Cloudflare CLI (`cf`):** Run `npm.cmd install -g cf` and `cf deploy`.

## Local Preview

Open `index.html` directly in any browser or serve the folder locally with any static server.
