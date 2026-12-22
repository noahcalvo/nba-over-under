// Crawlers that name themselves in their user agent. Cubot is a phone brand, not a bot.
const CRAWLER = /(?<!cu)bot\b|crawler|spider|meta-external|facebookexternalhit/i;

/** True when the user agent names a crawler. Only for skipping work that is useless to one, never for access control. */
export function isCrawler(userAgent: string | null): boolean {
  return userAgent !== null && CRAWLER.test(userAgent);
}
