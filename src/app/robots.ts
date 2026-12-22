import type { MetadataRoute } from "next";

/**
 * Keeps crawlers off pages that only cost work: the API, sign-in, and the NBA schedule's date, view and conference
 * variations (`/nba` itself stays open). Invite and league links stay open so chat apps can show their previews.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/sign-in", "/account", "/nba?"] } };
}
