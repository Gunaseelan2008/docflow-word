import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { BUILT_IN_TEMPLATES, getTemplateById } from '../src/data/templates.ts';
import {
  buildPreview,
  computeWordCount,
  filterAndSortDocs,
  formatRelativeTime,
  generateDocId,
  stripHtml,
} from '../src/utils/docHelpers.ts';

test('BUILT_IN_TEMPLATES includes all 5 required templates with valid HTML', () => {
  const expectedIds = ['blank', 'resume', 'cover-letter', 'project-report', 'notes'];
  const actualIds = BUILT_IN_TEMPLATES.map((t) => t.id);

  assert.deepEqual(actualIds, expectedIds);

  for (const template of BUILT_IN_TEMPLATES) {
    assert.ok(template.name.length > 0, `Template ${template.id} needs a name`);
    assert.ok(template.defaultTitle.length > 0, `Template ${template.id} needs a defaultTitle`);
    assert.ok(template.html.includes('<'), `Template ${template.id} should contain HTML`);
    assert.ok(template.previewBlocks.length > 0, `Template ${template.id} needs previewBlocks`);
    assert.equal(getTemplateById(template.id).id, template.id);
  }
});

test('stripHtml, computeWordCount, and buildPreview handle HTML entities and formatting', () => {
  const html = '<h1>Hello &amp; Welcome</h1><p>First&nbsp;paragraph &mdash; test.</p>';
  assert.equal(stripHtml(html), 'Hello & Welcome First paragraph &mdash; test.');
  assert.equal(computeWordCount(html), 7);

  const preview = buildPreview('<p>Short note</p>', 50);
  assert.equal(preview, 'Short note');

  const emptyPreview = buildPreview('<p><br></p>');
  assert.equal(emptyPreview, 'Empty document — tap to start writing');
});

test('formatRelativeTime formats minutes, hours, days, and older dates', () => {
  const now = 1_700_000_000_000;
  assert.equal(formatRelativeTime(now - 15_000, now), 'Just now');
  assert.equal(formatRelativeTime(now - 12 * 60_000, now), '12m ago');
  assert.equal(formatRelativeTime(now - 4 * 3_600_000, now), '4h ago');
  assert.equal(formatRelativeTime(now - 26 * 3_600_000, now), 'Yesterday');
  assert.equal(formatRelativeTime(now - 3 * 86_400_000, now), '3d ago');
});

test('filterAndSortDocs respects pinned priority, search query, shared filter, and source filter', () => {
  const baseDocs = [
    {
      id: '1',
      title: 'Alpha Draft',
      html: '<p>Alpha content</p>',
      preview: 'Alpha content',
      createdAt: 1000,
      updatedAt: 2000,
      templateId: 'blank',
      isPinned: false,
      isShared: false,
      source: 'device',
      folderName: 'On This Device',
      wordCount: 2,
    },
    {
      id: '2',
      title: 'Zebra Spec',
      html: '<p>Shared review</p>',
      preview: 'Shared review',
      createdAt: 1000,
      updatedAt: 1500,
      templateId: 'project-report',
      isPinned: true,
      isShared: true,
      sharedBy: 'Maya Lin',
      sharedPermission: 'edit',
      source: 'shared',
      folderName: 'Shared with Me',
      wordCount: 2,
    },
    {
      id: '3',
      title: 'Beta Proposal',
      html: '<p>Read only doc</p>',
      preview: 'Read only doc',
      createdAt: 1000,
      updatedAt: 5000,
      templateId: 'cover-letter',
      isPinned: false,
      isShared: true,
      sharedBy: 'Elena',
      sharedPermission: 'view',
      source: 'cloud',
      folderName: 'Cloud Drive',
      wordCount: 3,
    },
  ];

  const recent = filterAndSortDocs(baseDocs, { sortOrder: 'updated-desc' });
  assert.deepEqual(
    recent.map((d) => d.id),
    ['2', '3', '1']
  );

  const byAuthor = filterAndSortDocs(baseDocs, { query: 'maya' });
  assert.deepEqual(
    byAuthor.map((d) => d.id),
    ['2']
  );

  const viewOnly = filterAndSortDocs(baseDocs, {
    onlyShared: true,
    sharedPermission: 'view',
  });
  assert.deepEqual(
    viewOnly.map((d) => d.id),
    ['3']
  );

  const cloudOnly = filterAndSortDocs(baseDocs, { sourceFilter: 'cloud' });
  assert.deepEqual(
    cloudOnly.map((d) => d.id),
    ['3']
  );
});

test('generateDocId produces unique identifiers', () => {
  const ids = new Set(Array.from({ length: 50 }, () => generateDocId()));
  assert.equal(ids.size, 50);
});

test('LightColors and DarkColors define identical token keys in theme/tokens.ts', () => {
  const tokensPath = path.resolve(import.meta.dirname, '../src/theme/tokens.ts');
  const source = fs.readFileSync(tokensPath, 'utf8');

  const extractKeys = (blockName) => {
    const regex = new RegExp(`export const ${blockName}: ThemeColors = \\{([\\s\\S]*?)\\};`);
    const match = regex.exec(source);
    assert.ok(match, `${blockName} block should exist`);
    return match[1]
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('//'))
      .map((line) => line.split(':')[0].trim());
  };

  const lightKeys = extractKeys('LightColors');
  const darkKeys = extractKeys('DarkColors');

  assert.ok(lightKeys.length >= 30);
  assert.deepEqual(lightKeys, darkKeys);
});

test('Expo Router screen hierarchy files exist for Screen A tabs, Editor, and Settings', () => {
  const appDir = path.resolve(import.meta.dirname, '../src/app');
  const requiredRoutes = [
    '_layout.tsx',
    '(tabs)/_layout.tsx',
    '(tabs)/index.tsx',
    '(tabs)/shared.tsx',
    '(tabs)/open.tsx',
    'editor/[id].tsx',
    'settings.tsx',
  ];

  for (const route of requiredRoutes) {
    assert.ok(fs.existsSync(path.join(appDir, route)), `Missing route file: ${route}`);
  }
});
