import { describe, it, expect } from 'vitest';
import generateBrandNames, { normalizeKeywords } from '../utils/generateBrandNames.js';

describe('normalizeKeywords', () => {
  it('returns default for empty input', () => {
    expect(normalizeKeywords('')).toEqual(['brand']);
    expect(normalizeKeywords(null)).toEqual(['brand']);
    expect(normalizeKeywords(undefined)).toEqual(['brand']);
  });

  it('splits comma-separated string', () => {
    expect(normalizeKeywords('tech, smart, AI')).toEqual(['tech', 'smart', 'ai']);
  });

  it('trims whitespace and lowercases', () => {
    expect(normalizeKeywords('  TECH  ,  SMART  ')).toEqual(['tech', 'smart']);
  });

  it('removes duplicates', () => {
    expect(normalizeKeywords('tech, tech, TECH')).toEqual(['tech']);
  });

  it('limits to 4 keywords', () => {
    expect(normalizeKeywords('a, b, c, d, e, f')).toEqual(['a', 'b', 'c', 'd']);
  });

  it('handles array input', () => {
    expect(normalizeKeywords(['Tech', 'SMART'])).toEqual(['tech', 'smart']);
  });

  it('filters empty tokens', () => {
    expect(normalizeKeywords('tech,,smart,  ,ai')).toEqual(['tech', 'smart', 'ai']);
  });

  it('strips non-alphanumeric characters', () => {
    expect(normalizeKeywords('hello-world, foo@bar')).toEqual(['hello', 'world', 'foo', 'bar']);
  });
});

describe('generateBrandNames', () => {
  it('returns an object with names array and source', async () => {
    const result = await generateBrandNames('tech, smart');
    expect(result).toHaveProperty('names');
    expect(result).toHaveProperty('source');
    expect(Array.isArray(result.names)).toBe(true);
    expect(result.source).toBe('rule');
  });

  it('returns at most the requested count', async () => {
    const result = await generateBrandNames('tech', 8);
    expect(result.names.length).toBeLessThanOrEqual(8);
    expect(result.names.length).toBeGreaterThan(0);
  });

  it('defaults count to 12', async () => {
    const result = await generateBrandNames('tech, smart, ai');
    expect(result.names.length).toBeLessThanOrEqual(12);
    expect(result.names.length).toBeGreaterThan(0);
  });

  it('sorts names by score descending', async () => {
    const result = await generateBrandNames('tech');
    const scores = result.names.map((n) => n.score);
    for (let i = 1; i < scores.length; i++) {
      expect(scores[i]).toBeLessThanOrEqual(scores[i - 1]);
    }
  });

  it('returns unique names only', async () => {
    const result = await generateBrandNames('tech');
    const names = result.names.map((n) => n.name.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
  });

  it('each name has required fields', async () => {
    const result = await generateBrandNames('tech');
    for (const n of result.names) {
      expect(n).toHaveProperty('name');
      expect(n).toHaveProperty('score');
      expect(n).toHaveProperty('nameLower');
      expect(n).toHaveProperty('domainAvailable');
      expect(n).toHaveProperty('domains');
      expect(typeof n.name).toBe('string');
      expect(typeof n.score).toBe('number');
      expect(n.name.length).toBeGreaterThan(0);
    }
  });
});
