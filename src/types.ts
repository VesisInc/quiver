export interface Prompt {
  id: string;
  title: string;
  description: string;
  tags: string[];
  content: string;
  author: string;
}

export type PromptCategory = 'Trending' | 'All Prompts' | 'My Contributions';
