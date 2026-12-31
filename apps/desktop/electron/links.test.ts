import { expect, it } from 'vitest';
import { isAppPage, isExternal } from './links.cjs';

it('only web and mail links leave the app', () => {
  expect(['https://example.com', 'http://example.com', 'mailto:jhon@example.com'].every(isExternal)).toBe(true);
  expect(['file:///etc/hosts', 'javascript:alert(1)', 'smb://example.com', 'x-custom://a', ''].some(isExternal)).toBe(false);
});

it('recognizes a reload of the app and nothing else', () => {
  const app = 'file:///Applications/CV%20Manager.app/dist/index.html';
  expect(isAppPage(`${app}#x`, app)).toBe(true);
  expect(isAppPage('file:///etc/hosts', app)).toBe(false);
  expect(isAppPage('https://example.com/', 'http://127.0.0.1:5173/')).toBe(false);
});
