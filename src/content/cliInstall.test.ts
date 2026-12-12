import { describe, expect, it } from 'vitest';
import { downloads } from '@/config/downloads';
import { cliSnippets } from './cliInstall';

describe('cliSnippets', () => {
  it('only downloads URLs the page offers', () => {
    const urls = new Set(downloads.map((d) => d.url));
    for (const os of ['mac', 'windows', 'linux'] as const) {
      for (const snippet of cliSnippets(os)) {
        for (const url of snippet.code.match(/https:\/\/\S+/g) ?? []) {
          expect(urls.has(url)).toBe(true);
        }
      }
    }
  });
});
