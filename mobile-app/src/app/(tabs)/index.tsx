import React, { useMemo } from 'react';

import { HomeDashboardShell } from '@/components/home/HomeDashboardShell';
import { QuickTemplateStrip } from '@/components/home/QuickTemplateStrip';
import { useDocuments } from '@/context/DocumentsContext';
import { filterAndSortDocs } from '@/utils/docHelpers';

export default function RecentScreen() {
  const { docs, searchQuery, sortOrder } = useDocuments();

  const recentDocs = useMemo(
    () =>
      filterAndSortDocs(docs, {
        query: searchQuery,
        sortOrder,
      }),
    [docs, searchQuery, sortOrder]
  );

  return (
    <HomeDashboardShell
      title="DocFlow Word"
      subtitle={`${docs.length} ${docs.length === 1 ? 'document' : 'documents'}`}
      docs={recentDocs}
      listHeader={<QuickTemplateStrip />}
      sectionTitle="Recent Documents"
      emptyTitle="No documents yet"
      emptySubtitle="Tap the + button below or choose a template to create your first document."
      emptyIcon="document-text-outline"
      searchPlaceholder="Search recent documents…"
    />
  );
}
