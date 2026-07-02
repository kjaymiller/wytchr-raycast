import { getPreferenceValues } from "@raycast/api";
import { parseBoard, Video } from "./board";

export interface Preferences {
  baseUrl?: string;
  apiKey: string;
}

export type { Video };

const DEFAULT_BASE_URL = "http://localhost:5000";

function getConfig(): { baseUrl: string; apiKey: string } {
  const prefs = getPreferenceValues<Preferences>();
  const baseUrl = (prefs.baseUrl?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, "");
  return { baseUrl, apiKey: prefs.apiKey.trim() };
}

function authHeaders(): Record<string, string> {
  const { apiKey } = getConfig();
  return { Authorization: `Bearer ${apiKey}` };
}

const UNAUTHORIZED = "Unauthorized — check your API token in extension preferences.";

export function looksLikeUrl(text: string): boolean {
  try {
    const u = new URL(text.trim());
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export interface AddChannelInput {
  url: string;
  /** Override the derived channel name. */
  name?: string;
  /** Free-form profile / section label. */
  profile?: string;
  /** Also fire the channel.added webhook (Wytchr's "add to favorites"). */
  addToFavs?: boolean;
}

/**
 * Subscribe to the channel behind a YouTube video or channel URL.
 *
 * Wytchr's `POST /channels/add` is a form endpoint that answers with a 302:
 * success redirects to `/`, failure redirects back to `/channels/add?error=…`.
 * `fetch` follows the redirect, so both outcomes arrive as 200 — we read the
 * *final* URL to tell them apart and surface the server's error message.
 */
export async function addChannel(input: AddChannelInput): Promise<void> {
  const { baseUrl } = getConfig();

  const body = new URLSearchParams();
  body.set("url", input.url);
  if (input.name?.trim()) body.set("name", input.name.trim());
  if (input.profile?.trim()) body.set("profile", input.profile.trim());
  if (input.addToFavs) body.set("add_to_favs", "1");

  const response = await fetch(`${baseUrl}/channels/add`, {
    method: "POST",
    headers: { ...authHeaders(), "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (response.status === 401) throw new Error(UNAUTHORIZED);

  let finalPath = "/";
  let error: string | null = null;
  try {
    const finalUrl = new URL(response.url);
    finalPath = finalUrl.pathname.replace(/\/+$/, "");
    error = finalUrl.searchParams.get("error");
  } catch {
    // No usable final URL — fall through to the status check below.
  }

  if (finalPath.endsWith("/channels/add")) {
    throw new Error(error || "Could not add channel");
  }
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }
}

/** The newest unwatched videos across all subscribed channels. */
export async function listVideos(): Promise<Video[]> {
  const { baseUrl } = getConfig();
  const response = await fetch(`${baseUrl}/board`, {
    headers: { ...authHeaders(), Accept: "text/html" },
  });

  if (response.status === 401) throw new Error(UNAUTHORIZED);
  // An unauthenticated GET is redirected to the login page.
  try {
    if (new URL(response.url).pathname.endsWith("/login")) throw new Error(UNAUTHORIZED);
  } catch (err) {
    if (err instanceof Error && err.message === UNAUTHORIZED) throw err;
  }
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);

  return parseBoard(await response.text());
}

export type VideoAction = "watched" | "hide" | "unhide" | "favorite";

async function videoAction(videoId: string, action: VideoAction): Promise<{ ok?: boolean; favorited?: boolean }> {
  const { baseUrl } = getConfig();
  const response = await fetch(`${baseUrl}/videos/${encodeURIComponent(videoId)}/${action}`, {
    method: "POST",
    headers: authHeaders(),
  });
  if (response.status === 401) throw new Error(UNAUTHORIZED);
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  try {
    return (await response.json()) as { ok?: boolean; favorited?: boolean };
  } catch {
    return {};
  }
}

export const markWatched = (videoId: string) => videoAction(videoId, "watched");
export const hideVideo = (videoId: string) => videoAction(videoId, "hide");
export const favoriteVideo = (videoId: string) => videoAction(videoId, "favorite");
