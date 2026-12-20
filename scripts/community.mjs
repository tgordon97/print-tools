// Refreshes src/data/community.json from GitHub: the most voted ideas and the contributors.
// Run by .github/workflows/community.yml once a day; needs GITHUB_TOKEN and GITHUB_REPOSITORY.
// The file carries no timestamp on purpose: when nothing changed, nothing is committed.
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = 'src/data/community.json';
const token = process.env.GITHUB_TOKEN;
const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
if (!token || !owner || !repo) throw new Error('Set GITHUB_TOKEN and GITHUB_REPOSITORY (owner/name).');

const headers = { Authorization: `Bearer ${token}`, 'User-Agent': 'community-refresh', Accept: 'application/vnd.github+json' };

async function graphql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub GraphQL: ${res.status} ${JSON.stringify(json.errors ?? json)}`);
  return json.data;
}

/** An idea is listed once somebody other than its author has voted for it. */
const MIN_VOTES = 2;
const MAX_IDEAS = 10;

async function ideas() {
  const cats = await graphql(
    'query($owner:String!,$repo:String!){repository(owner:$owner,name:$repo){discussionCategories(first:25){nodes{id slug}}}}',
    { owner, repo },
  );
  const category = cats.repository.discussionCategories.nodes.find((c) => c.slug === 'ideas');
  if (!category) return [];
  const data = await graphql(
    `query($owner:String!,$repo:String!,$cat:ID!){repository(owner:$owner,name:$repo){
      discussions(first:100,categoryId:$cat,orderBy:{field:UPDATED_AT,direction:DESC}){
        nodes{number title url upvoteCount closed locked}}}}`,
    { owner, repo, cat: category.id },
  );
  return data.repository.discussions.nodes
    .filter((d) => !d.closed && !d.locked && d.upvoteCount >= MIN_VOTES)
    .sort((a, b) => b.upvoteCount - a.upvoteCount || a.number - b.number)
    .slice(0, MAX_IDEAS)
    .map((d) => ({
      number: d.number,
      title: d.title.replace(/\s+/g, ' ').trim().slice(0, 120),
      url: d.url,
      votes: d.upvoteCount,
    }));
}

async function contributors() {
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contributors?per_page=100`, { headers });
  if (!res.ok) throw new Error(`GitHub contributors: ${res.status}`);
  const list = await res.json();
  return list
    .filter((c) => c.type === 'User')
    .map((c) => ({ login: c.login, url: c.html_url }));
}

const next = `${JSON.stringify({ ideas: await ideas(), contributors: await contributors() }, null, 2)}\n`;
const before = readFileSync(FILE, 'utf8');
if (next === before) {
  console.log('No changes.');
} else {
  writeFileSync(FILE, next);
  console.log('Updated', FILE);
}
