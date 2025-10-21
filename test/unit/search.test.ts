import { Prompt } from '../../src/types';
import { expect } from 'chai';
import { fuzzySearch } from '../../src/utils/search';

suite('Search Utils', () => {
  const prompts: Prompt[] = [
    { id: '1', title: 'Sort Array', description: 'Sort numbers ascending', tags: ['sort', 'array'], content: '...', author: 'a' },
    { id: '2', title: 'Filter List', description: 'Filter items', tags: ['filter'], content: '...', author: 'b' },
    { id: '3', title: 'Map Values', description: 'Map items to values', tags: ['map'], content: '...', author: 'c' },
  ];

  test('returns all when empty query', () => {
    const result = fuzzySearch(prompts, '');
    expect(result.length).to.equal(3);
  });

  test('finds by title', () => {
    const result = fuzzySearch(prompts, 'sort');
    expect(result[0].title).to.equal('Sort Array');
  });

  test('finds by description and tags', () => {
    const byDesc = fuzzySearch(prompts, 'numbers');
    const byTag = fuzzySearch(prompts, 'filter');
    expect(byDesc[0].id).to.equal('1');
    expect(byTag[0].id).to.equal('2');
  });
});
