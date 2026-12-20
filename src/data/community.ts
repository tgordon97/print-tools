import data from './community.json';

export interface Idea {
  number: number;
  title: string;
  url: string;
  votes: number;
}
export interface Contributor {
  login: string;
  url: string;
}

/** Refreshed once a day by scripts/community.mjs. */
export const IDEAS: Idea[] = data.ideas;
export const CONTRIBUTORS: Contributor[] = data.contributors;
