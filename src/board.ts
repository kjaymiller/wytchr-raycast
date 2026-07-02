import * as cheerio from "cheerio";

export interface Video {
  videoId: string;
  url: string;
  title: string;
  channel: string;
  thumbnailUrl?: string;
  /** Formatted upload date, e.g. "2026-01-02" (undefined when unknown). */
  uploadDate?: string;
  /** Formatted duration, e.g. "12:05". */
  duration?: string;
  status: string;
}

/**
 * Parse Wytchr's `/board` HTML into a flat, newest-first list of videos.
 *
 * The board renders one `article.channel-row` per subscribed channel, each
 * holding `article.card` entries (see wytchr templates/_board.html and
 * _card.html). This parser is intentionally coupled to that markup — if the
 * templates change their class names or ids, update the selectors here.
 */
export function parseBoard(html: string): Video[] {
  const $ = cheerio.load(html);
  const videos: Video[] = [];

  $("article.channel-row").each((_, row) => {
    const $row = $(row);
    const channel = $row.find(".channel-head a.title").first().text().trim() || $row.attr("data-channel") || "";

    $row.find("article.card").each((_, card) => {
      const $card = $(card);
      const videoId = ($card.attr("id") || "").replace(/^card-/, "").trim();
      if (!videoId) return;

      const $link = $card.find(".title a").first();
      const url = $link.attr("href")?.trim() || `https://www.youtube.com/watch?v=${videoId}`;
      const title = $link.text().trim() || videoId;
      const thumbnailUrl = $card.find("img.thumb").attr("src")?.trim() || undefined;
      const status = $card.attr("data-status")?.trim() || "new";

      const metaSpans = $card.find(".meta > span");
      const uploadDateRaw = $(metaSpans.get(0)).text().trim();
      const durationRaw = $(metaSpans.get(1)).text().trim();

      videos.push({
        videoId,
        url,
        title,
        channel,
        thumbnailUrl,
        uploadDate: uploadDateRaw && uploadDateRaw !== "—" ? uploadDateRaw : undefined,
        duration: durationRaw || undefined,
        status,
      });
    });
  });

  // Board is grouped by channel; present a single newest-first stream. Dates are
  // "YYYY-MM-DD" strings, so lexical descending order is chronological.
  videos.sort((a, b) => (b.uploadDate || "").localeCompare(a.uploadDate || ""));
  return videos;
}
