
import { LegalDocumentView } from '@/features/marketing/components/legal-document-view';
import { APP_NAME } from '@/shared/const/app.const';
import { PRIVACY_DOCUMENT } from '@/shared/const/privacy.const';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: `${PRIVACY_DOCUMENT.title} · ${APP_NAME}` };

export default function PrivacyPage() {
  return <LegalDocumentView document={PRIVACY_DOCUMENT} />;
}
