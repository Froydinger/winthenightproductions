import { useQuery } from "@tanstack/react-query";

export interface SubstackPodcastEpisode {
  id: string;
  title: string;
  description: string;
  audioUrl: string;
  pubDate: string;
  duration?: string;
  episodeLink?: string;
  imageUrl?: string;
}

export function parsePodcastFeed(xml: string): SubstackPodcastEpisode[] {
  const document = new DOMParser().parseFromString(xml, "application/xml");
  if (document.querySelector("parsererror") || !document.querySelector("rss channel")) {
    throw new Error("Invalid podcast feed");
  }
  const seen = new Set<string>();
  return [...document.querySelectorAll("rss channel > item")].flatMap((item) => {
    const enclosure = item.querySelector("enclosure");
    const audioUrl = enclosure?.getAttribute("url") || "";
    if (!enclosure?.getAttribute("type")?.startsWith("audio/") || !audioUrl.startsWith("https://")) return [];
    const get = (tag: string) => item.getElementsByTagName(tag)[0]?.textContent?.trim() || "";
    const id = get("guid") || get("link") || audioUrl;
    if (seen.has(id)) return [];
    seen.add(id);
    const episodeLink = get("link");
    const imageUrl = item.getElementsByTagName("itunes:image")[0]?.getAttribute("href") || "";
    return [{
      id,
      title: get("title") || "Untitled Episode",
      description: get("description").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200),
      audioUrl,
      pubDate: get("pubDate"),
      duration: get("itunes:duration") || undefined,
      episodeLink: episodeLink.startsWith("https://") ? episodeLink : undefined,
      imageUrl: imageUrl.startsWith("https://") ? imageUrl : undefined,
    }];
  });
}

const fetchEpisodes = async (): Promise<SubstackPodcastEpisode[]> => {
  const response = await fetch("/.netlify/functions/podcast-feed", { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error("Podcast feed temporarily unavailable");
  return parsePodcastFeed(await response.text());
};

// Keep the original hook export for callers; audio now comes from the public Spreaker feed.
export const useSubstackPodcast = (limit: number = 5) => useQuery({
  queryKey: ["spreaker-podcast"],
  queryFn: fetchEpisodes,
  select: (episodes) => episodes.slice(0, limit),
  staleTime: 5 * 60 * 1000,
  refetchOnWindowFocus: false,
  retry: 2,
});
