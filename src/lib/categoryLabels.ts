// How a category's fields read, on the organiser's pages and the public registration form.
export const FORMAT: Record<string, string> = { knockout: 'Knockout', league: 'League', hybrid: 'Groups + knockout', team_league: 'Team league' };
export const GENDER: Record<string, string> = { male: 'Men', female: 'Women', mixed: 'Mixed' };
export const matchTypeLabel = (matchType?: string) => (matchType === 'doubles' ? 'Doubles' : matchType === 'singles' ? 'Singles' : '');
