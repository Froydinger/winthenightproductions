import type { Handler } from "@netlify/functions";

const FEED_URL = "https://www.spreaker.com/show/7775527/episodes/feed";

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return { statusCode: 405, headers: { Allow: "GET" }, body: "Method not allowed" };
  }
  try {
    const response = await fetch(FEED_URL, {
      signal: AbortSignal.timeout(8000),
      headers: { Accept: "application/rss+xml, application/xml, text/xml" },
    });
    if (!response.ok) throw new Error("Feed unavailable");
    const xml = await response.text();
    if (xml.length > 2_000_000 || !/<rss\b/i.test(xml) || !/<item>/i.test(xml)) {
      throw new Error("Unexpected feed");
    }
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=300",
        "X-Content-Type-Options": "nosniff",
      },
      body: xml,
    };
  } catch {
    return { statusCode: 502, headers: { "Cache-Control": "no-store" }, body: "Podcast feed temporarily unavailable" };
  }
};
