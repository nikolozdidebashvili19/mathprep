import { Mail } from 'lucide-react';

import { PublicPageShell } from '@/features/marketing/components/public-page-shell';
import { LEGAL_CONTACT_EMAIL, LEGAL_COPY, LEGAL_UPDATED_AT, type LegalDocument } from '@/shared/const/legal.const';
import { formatDate } from '@/shared/utils/format';

/** Terms / privacy: title, plain-language intro, numbered sections, contact card. */
export const LegalDocumentView = ({ document }: { document: LegalDocument }) => (
  <PublicPageShell>
    <div className="animate-rise flex flex-col gap-2">
      <h1 className="text-3xl">{document.title}</h1>
      <p className="text-sm font-bold text-muted-foreground">
        {LEGAL_COPY.updated} {formatDate(LEGAL_UPDATED_AT, 'ka-GE')}
      </p>
    </div>

    <p className="animate-rise animate-rise-1 rounded-2xl bg-sky/10 p-5 font-semibold leading-relaxed text-foreground">
      {document.intro}
    </p>

    <div className="animate-rise animate-rise-2 flex flex-col gap-8">
      {document.sections.map((section) => (
        <section key={section.title} className="flex flex-col gap-3">
          <h2 className="text-xl">{section.title}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="leading-relaxed text-muted-foreground">
              {paragraph}
            </p>
          ))}
          {section.items && (
            <ul className="flex list-disc flex-col gap-2 pl-6 leading-relaxed text-muted-foreground marker:text-primary">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>

    <div className="flex flex-col gap-2 rounded-2xl border-2 bg-card p-5">
      <h2 className="text-lg">{LEGAL_COPY.contactTitle}</h2>
      <p className="text-sm font-semibold text-muted-foreground">{LEGAL_COPY.contactBody}</p>
      <a href={`mailto:${LEGAL_CONTACT_EMAIL}`} className="flex items-center gap-2 font-extrabold text-sky hover:underline">
        <Mail className="size-5" />
        {LEGAL_CONTACT_EMAIL}
      </a>
    </div>
  </PublicPageShell>
);
