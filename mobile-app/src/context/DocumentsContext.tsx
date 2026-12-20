import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import {
  createDocFromTemplate,
  deleteDocById,
  duplicateDocById,
  initializeAndListDocs,
  renameDocById,
  resetDemoDocuments,
  saveDoc,
  togglePinDocById,
} from '@/storage/docStorage';
import { Doc, SortOrder, TemplateId, ViewMode } from '@/types/document';

interface DocumentsContextValue {
  docs: Doc[];
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sortOrder: SortOrder;
  setSortOrder: (order: SortOrder) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  toggleViewMode: () => void;
  isTemplateModalOpen: boolean;
  openTemplateModal: () => void;
  closeTemplateModal: () => void;
  refreshDocuments: () => Promise<void>;
  createDocumentFromTemplate: (templateId: TemplateId) => Promise<Doc>;
  saveDocument: (doc: Doc) => Promise<Doc>;
  renameDocument: (id: string, title: string) => Promise<void>;
  togglePinDocument: (id: string) => Promise<void>;
  duplicateDocument: (id: string) => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
  resetDocuments: () => Promise<void>;
}

const DocumentsContext = createContext<DocumentsContextValue | null>(null);

export function DocumentsProvider({ children }: { children: React.ReactNode }) {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('updated-desc');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

  const refreshDocuments = useCallback(async () => {
    setIsLoading(true);
    try {
      const loaded = await initializeAndListDocs();
      setDocs(loaded);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    initializeAndListDocs()
      .then((loaded) => {
        if (active) setDocs(loaded);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleViewMode = useCallback(() => {
    setViewMode((prev) => (prev === 'list' ? 'grid' : 'list'));
  }, []);

  const openTemplateModal = useCallback(() => {
    setIsTemplateModalOpen(true);
  }, []);

  const closeTemplateModal = useCallback(() => {
    setIsTemplateModalOpen(false);
  }, []);

  const createDocumentFromTemplate = useCallback(async (templateId: TemplateId) => {
    const created = await createDocFromTemplate(templateId);
    setDocs((prev) => [created, ...prev]);
    return created;
  }, []);

  const saveDocument = useCallback(async (doc: Doc) => {
    const saved = await saveDoc(doc);
    setDocs((prev) => {
      const exists = prev.some((d) => d.id === saved.id);
      return exists ? prev.map((d) => (d.id === saved.id ? saved : d)) : [saved, ...prev];
    });
    return saved;
  }, []);

  const renameDocument = useCallback(async (id: string, title: string) => {
    const updated = await renameDocById(id, title);
    if (!updated) return;
    setDocs((prev) => prev.map((d) => (d.id === id ? updated : d)));
  }, []);

  const togglePinDocument = useCallback(async (id: string) => {
    const updated = await togglePinDocById(id);
    if (!updated) return;
    setDocs((prev) => prev.map((d) => (d.id === id ? updated : d)));
  }, []);

  const duplicateDocument = useCallback(async (id: string) => {
    const copy = await duplicateDocById(id);
    if (!copy) return;
    setDocs((prev) => [copy, ...prev]);
  }, []);

  const deleteDocument = useCallback(async (id: string) => {
    await deleteDocById(id);
    setDocs((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const resetDocuments = useCallback(async () => {
    const seeds = await resetDemoDocuments();
    setDocs(seeds);
  }, []);

  const value = useMemo<DocumentsContextValue>(
    () => ({
      docs,
      isLoading,
      searchQuery,
      setSearchQuery,
      sortOrder,
      setSortOrder,
      viewMode,
      setViewMode,
      toggleViewMode,
      isTemplateModalOpen,
      openTemplateModal,
      closeTemplateModal,
      refreshDocuments,
      createDocumentFromTemplate,
      saveDocument,
      renameDocument,
      togglePinDocument,
      duplicateDocument,
      deleteDocument,
      resetDocuments,
    }),
    [
      docs,
      isLoading,
      searchQuery,
      sortOrder,
      viewMode,
      toggleViewMode,
      isTemplateModalOpen,
      openTemplateModal,
      closeTemplateModal,
      refreshDocuments,
      createDocumentFromTemplate,
      saveDocument,
      renameDocument,
      togglePinDocument,
      duplicateDocument,
      deleteDocument,
      resetDocuments,
    ]
  );

  return <DocumentsContext.Provider value={value}>{children}</DocumentsContext.Provider>;
}

export function useDocuments(): DocumentsContextValue {
  const ctx = useContext(DocumentsContext);
  if (!ctx) {
    throw new Error('useDocuments must be used inside a DocumentsProvider');
  }
  return ctx;
}
