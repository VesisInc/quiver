import { Prompt } from '../types';

export function fuzzySearch(prompts: Prompt[], query: string): Prompt[] {
  if (!query) return prompts.slice(0, 50);
  const q = query.toLowerCase();
  const scored = prompts.map((p) => ({
    p,
    score: scorePrompt(p, q)
  })).filter(s => s.score > 0);
  scored.sort((a, b) => b.score - a.score || a.p.title.localeCompare(b.p.title));
  return scored.map(s => s.p).slice(0, 50);
}

function scorePrompt(p: Prompt, q: string): number {
  let score = 0;
  const inTitle = p.title.toLowerCase().includes(q);
  const inDesc = p.description.toLowerCase().includes(q);
  const inTags = p.tags.some(t => t.toLowerCase().includes(q));
  if (inTitle) score += 5;
  if (inDesc) score += 2;
  if (inTags) score += 3;
  // small boost for exact word matches
  const words = q.split(/\s+/).filter(Boolean);
  for (const w of words) {
    if (p.title.toLowerCase().includes(w)) score += 2;
    if (p.description.toLowerCase().includes(w)) score += 1;
  }
  return score;
}
