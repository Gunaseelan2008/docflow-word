import AsyncStorage from '@react-native-async-storage/async-storage';

import { createSeedDocuments } from '@/data/seedDocuments';
import { getTemplateById } from '@/data/templates';
import { Doc, TemplateId } from '@/types/document';
import { buildPreview, computeWordCount, generateDocId } from '@/utils/docHelpers';

const DOCS_INDEX_KEY = '@word_editor/docs_index';
const DOC_PREFIX = '@word_editor/doc:';
const SEEDED_FLAG_KEY = '@word_editor/seeded_v1';

function docKey(id: string): string {
  return `${DOC_PREFIX}${id}`;
}

async function readIndex(): Promise<Doc[]> {
  try {
    const raw = await AsyncStorage.getItem(DOCS_INDEX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Doc[]) : [];
  } catch {
    return [];
  }
}

async function writeIndex(docs: Doc[]): Promise<void> {
  await AsyncStorage.setItem(DOCS_INDEX_KEY, JSON.stringify(docs));
}

export async function initializeAndListDocs(): Promise<Doc[]> {
  try {
    const alreadySeeded = await AsyncStorage.getItem(SEEDED_FLAG_KEY);
    if (!alreadySeeded) {
      const seeds = createSeedDocuments();
      await Promise.all([
        writeIndex(seeds),
        AsyncStorage.setItem(SEEDED_FLAG_KEY, 'true'),
        ...seeds.map((doc) => AsyncStorage.setItem(docKey(doc.id), JSON.stringify(doc))),
      ]);
      return seeds;
    }
    return await readIndex();
  } catch {
    return createSeedDocuments();
  }
}

export async function getDocById(id: string): Promise<Doc | null> {
  try {
    const raw = await AsyncStorage.getItem(docKey(id));
    if (raw) {
      return JSON.parse(raw) as Doc;
    }
    const index = await readIndex();
    return index.find((d) => d.id === id) ?? null;
  } catch {
    return null;
  }
}

export async function createDocFromTemplate(templateId: TemplateId): Promise<Doc> {
  const template = getTemplateById(templateId);
  const now = Date.now();
  const doc: Doc = {
    id: generateDocId(),
    title: template.defaultTitle,
    html: template.html,
    preview: buildPreview(template.html),
    createdAt: now,
    updatedAt: now,
    templateId: template.id,
    isPinned: false,
    isShared: false,
    source: 'device',
    folderName: 'On This Device',
    wordCount: computeWordCount(template.html),
  };

  const existing = await readIndex();
  const next = [doc, ...existing];
  await Promise.all([
    writeIndex(next),
    AsyncStorage.setItem(docKey(doc.id), JSON.stringify(doc)),
  ]);
  return doc;
}

export async function saveDoc(updated: Doc): Promise<Doc> {
  const normalized: Doc = {
    ...updated,
    updatedAt: Date.now(),
    preview: buildPreview(updated.html),
    wordCount: computeWordCount(updated.html),
  };

  const existing = await readIndex();
  const idx = existing.findIndex((d) => d.id === normalized.id);
  const next =
    idx >= 0
      ? existing.map((d) => (d.id === normalized.id ? normalized : d))
      : [normalized, ...existing];

  await Promise.all([
    writeIndex(next),
    AsyncStorage.setItem(docKey(normalized.id), JSON.stringify(normalized)),
  ]);
  return normalized;
}

export async function renameDocById(id: string, title: string): Promise<Doc | null> {
  const existing = await readIndex();
  const target = existing.find((d) => d.id === id);
  if (!target) return null;

  const trimmed = title.trim() || 'Untitled Document';
  const updated: Doc = {
    ...target,
    title: trimmed,
    updatedAt: Date.now(),
  };

  const next = existing.map((d) => (d.id === id ? updated : d));
  await Promise.all([
    writeIndex(next),
    AsyncStorage.setItem(docKey(id), JSON.stringify(updated)),
  ]);
  return updated;
}

export async function togglePinDocById(id: string): Promise<Doc | null> {
  const existing = await readIndex();
  const target = existing.find((d) => d.id === id);
  if (!target) return null;

  const updated: Doc = {
    ...target,
    isPinned: !target.isPinned,
  };

  const next = existing.map((d) => (d.id === id ? updated : d));
  await Promise.all([
    writeIndex(next),
    AsyncStorage.setItem(docKey(id), JSON.stringify(updated)),
  ]);
  return updated;
}

export async function duplicateDocById(id: string): Promise<Doc | null> {
  const existing = await readIndex();
  const target = existing.find((d) => d.id === id);
  if (!target) return null;

  const now = Date.now();
  const copy: Doc = {
    ...target,
    id: generateDocId(),
    title: `${target.title} (Copy)`,
    createdAt: now,
    updatedAt: now,
    isPinned: false,
    isShared: false,
    sharedBy: undefined,
    sharedPermission: undefined,
    source: 'device',
    folderName: 'On This Device',
  };

  const next = [copy, ...existing];
  await Promise.all([
    writeIndex(next),
    AsyncStorage.setItem(docKey(copy.id), JSON.stringify(copy)),
  ]);
  return copy;
}

export async function deleteDocById(id: string): Promise<void> {
  const existing = await readIndex();
  const next = existing.filter((d) => d.id !== id);
  await Promise.all([
    writeIndex(next),
    AsyncStorage.removeItem(docKey(id)),
  ]);
}

export async function resetDemoDocuments(): Promise<Doc[]> {
  const existing = await readIndex();
  await Promise.all(existing.map((d) => AsyncStorage.removeItem(docKey(d.id))));
  const seeds = createSeedDocuments();
  await Promise.all([
    writeIndex(seeds),
    AsyncStorage.setItem(SEEDED_FLAG_KEY, 'true'),
    ...seeds.map((doc) => AsyncStorage.setItem(docKey(doc.id), JSON.stringify(doc))),
  ]);
  return seeds;
}
