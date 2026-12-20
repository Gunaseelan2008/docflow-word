import { Doc } from '@/types/document';
import { buildPreview, computeWordCount } from '@/utils/docHelpers';

function makeSeedDoc(
  partial: Omit<Doc, 'preview' | 'wordCount'> & { html: string }
): Doc {
  return {
    ...partial,
    preview: buildPreview(partial.html),
    wordCount: computeWordCount(partial.html),
  };
}

export function createSeedDocuments(now = Date.now()): Doc[] {
  const min = 60_000;
  const hour = 60 * min;
  const day = 24 * hour;

  return [
    makeSeedDoc({
      id: 'seed_roadmap_2027',
      title: 'Mobile Suite 2027 Product Spec',
      html: '<h1>Mobile Suite 2027 Product Spec</h1><p>Core architecture for offline-first document authoring, keyboard-aware rich formatting ribbons, and seamless PDF/DOCX sharing.</p><ul><li>Screen A Home Dashboard (Recent, Shared, Open)</li><li>Adaptive Light and Dark theme tokens</li></ul>',
      createdAt: now - 5 * day,
      updatedAt: now - 14 * min,
      templateId: 'project-report',
      isPinned: true,
      isShared: false,
      source: 'device',
      folderName: 'On This Device',
    }),
    makeSeedDoc({
      id: 'seed_q4_design_review',
      title: 'Design System & Dark Mode Audit',
      html: '<h1>Design System &amp; Dark Mode Audit</h1><p>Checklist covering semantic surface elevation, WCAG AA text contrast ratios, and adaptive Word-blue headers across iOS and Android.</p>',
      createdAt: now - 3 * day,
      updatedAt: now - 3 * hour,
      templateId: 'notes',
      isPinned: false,
      isShared: true,
      sharedBy: 'Maya Lin',
      sharedPermission: 'edit',
      source: 'shared',
      folderName: 'Shared with Me',
    }),
    makeSeedDoc({
      id: 'seed_engineering_resume',
      title: 'Alex Morgan — Resume 2026',
      html: '<h1>Alex Morgan</h1><p>Staff Mobile Engineer specializing in React Native, Expo Router, TypeScript, and high-craft productivity interfaces.</p>',
      createdAt: now - 10 * day,
      updatedAt: now - 1 * day,
      templateId: 'resume',
      isPinned: false,
      isShared: false,
      source: 'device',
      folderName: 'Career',
    }),
    makeSeedDoc({
      id: 'seed_sprint_sync',
      title: 'Weekly Sprint Sync Notes',
      html: '<h1>Weekly Sprint Sync</h1><p>Agenda: Template Picker Modal interactions, FAB placement above bottom tabs, and AsyncStorage index caching.</p>',
      createdAt: now - 4 * day,
      updatedAt: now - 2 * day,
      templateId: 'notes',
      isPinned: false,
      isShared: true,
      sharedBy: 'Jordan Patel',
      sharedPermission: 'edit',
      source: 'shared',
      folderName: 'Product Team',
    }),
    makeSeedDoc({
      id: 'seed_partner_proposal',
      title: 'Enterprise Integration Brief',
      html: '<h1>Enterprise Integration Brief</h1><p>Overview of webhook-based AI writing assistant endpoints, header authentication, and zero-secret client configuration.</p>',
      createdAt: now - 14 * day,
      updatedAt: now - 5 * day,
      templateId: 'project-report',
      isPinned: false,
      isShared: true,
      sharedBy: 'Elena Rostova',
      sharedPermission: 'view',
      source: 'cloud',
      folderName: 'Cloud Drive',
    }),
    makeSeedDoc({
      id: 'seed_cover_letter',
      title: 'Acme Software — Cover Letter',
      html: '<p>Dear Hiring Manager, I am excited to apply for the Senior Mobile Architect role where I can build fast, accessible document tools.</p>',
      createdAt: now - 12 * day,
      updatedAt: now - 8 * day,
      templateId: 'cover-letter',
      isPinned: false,
      isShared: false,
      source: 'cloud',
      folderName: 'Cloud Drive',
    }),
  ];
}
