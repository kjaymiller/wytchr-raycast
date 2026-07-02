# Wytchr — Raycast Extension

Subscribe YouTube channels to your self-hosted [Wytchr](https://github.com/kjaymiller/wytchr)
instance and browse the latest unwatched videos, without leaving Raycast.

## Commands

- **Latest Videos** — a grid of the newest unwatched videos across all your subscribed
  channels. Open a video, copy its link, or mark it **watched**, **favorite**, or **hide**
  it right from Raycast.
- **Add Channel** — a form that subscribes to the channel behind a YouTube **video or
  channel URL**. Prefills the URL from your active browser tab (falling back to a URL on the
  clipboard) and lets you set an optional name, profile label, and favorite it.
- **Add Channel from Active Tab** — a one-shot command that subscribes to the channel behind
  the current browser tab immediately. Accepts an optional **profile** argument typed right
  in the root search.

## Setup

Open the extension preferences and set:

| Preference   | Required | Default                        | Notes                                          |
| ------------ | -------- | ------------------------------ | ---------------------------------------------- |
| Instance URL | no       | `http://localhost:5000`        | Base URL of your Wytchr instance.              |
| API Token    | **yes**  | —                              | Your instance's `API_TOKEN`, sent as `Authorization: Bearer <token>`. |

Adding a channel resolves the URL server-side, so your Wytchr instance must have its
`YOUTUBE_API_KEY` configured.

## Reading the active tab

The browser commands resolve the current tab in two ways, in order:

1. The **[Raycast Browser Extension](https://www.raycast.com/browser-extension)** — broadest
   browser support with no automation prompts. Install it for the best experience.
2. **AppleScript** fallback against running browsers — Chromium-family (Chrome, Arc, Brave,
   Edge, Vivaldi, Opera, …) and WebKit (Safari, Orion). macOS will ask to allow automation
   the first time.

If neither finds a tab, **Add Channel** falls back to a URL on the clipboard.

## How it works

- **Add Channel** posts to `POST /channels/add`, which resolves the URL to a YouTube channel
  and subscribes to it. Re-adding a channel you already follow is reported as
  "already subscribed."
- **Latest Videos** reads the `/board` view and lists the `new` (unwatched) videos, newest
  first. The video actions map to `POST /videos/<id>/watched`, `/hide`, and `/favorite`.

All requests authenticate with `Authorization: Bearer <API Token>`.

## Development

```bash
npm install
npm run dev      # launches the extension in Raycast (requires the Raycast app)
npm run build
npm run lint
```
