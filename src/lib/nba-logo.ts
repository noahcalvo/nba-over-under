export function teamLogoUrl(nbaId: number): string {
  return `https://cdn.nba.com/logos/nba/${nbaId}/global/D/logo.svg`;
}

/** The team's simpler primary mark, which stands in for the app's ball under a team theme. */
export function teamMarkUrl(nbaId: number): string {
  return `https://cdn.nba.com/logos/nba/${nbaId}/primary/D/logo.svg`;
}
