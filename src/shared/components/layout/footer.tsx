import Link from 'next/link';

import { APP_NAME } from '@/shared/const/app.const';
import { PRICING_ROUTE, PRIVACY_ROUTE, TERMS_ROUTE } from '@/shared/const/routes.const';
import { FOOTER_COPY } from '@/shared/const/ui.const';

const FOOTER_LINKS = [
  { href: PRICING_ROUTE, label: FOOTER_COPY.pricing },
  { href: TERMS_ROUTE, label: FOOTER_COPY.terms },
  { href: PRIVACY_ROUTE, label: FOOTER_COPY.privacy },
];

export const Footer = () => {
  return (
    <footer className="flex flex-col items-center gap-3 border-t border-border px-6 py-6 sm:px-10">
      <nav aria-label={FOOTER_COPY.linksLabel} className="flex flex-wrap justify-center gap-x-5 gap-y-2">
        {FOOTER_LINKS.map(({ href, label }) => (
          <Link key={href} href={href} className="text-sm font-bold text-muted-foreground hover:text-sky">
            {label}
          </Link>
        ))}
      </nav>
      <p className="text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {APP_NAME} · {FOOTER_COPY.tagline}
      </p>
    </footer>
  );
};
