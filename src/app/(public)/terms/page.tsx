
import { LegalDocumentView } from '@/features/marketing/components/legal-document-view';
import { APP_NAME } from '@/shared/const/app.const';
import { TERMS_DOCUMENT } from '@/shared/const/legal.const';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: `${TERMS_DOCUMENT.title} · ${APP_NAME}` };

export default function TermsPage() {
  return <LegalDocumentView document={TERMS_DOCUMENT} />;
}
