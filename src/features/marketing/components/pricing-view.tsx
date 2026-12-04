import Link from 'next/link';

import { PlanCard } from '@/features/billing/components/plan-comparison';
import { PublicPageShell } from '@/features/marketing/components/public-page-shell';
import { Button } from '@/shared/components/ui/button';
import { ExpandableSection } from '@/shared/components/ui/expandable-section';
import { PRICING_COPY, PRICING_DETAILS } from '@/shared/const/billing.const';
import { PAYMENTS_ROUTE, PRIVACY_ROUTE, TERMS_ROUTE } from '@/shared/const/routes.const';
import { cn } from '@/shared/lib/utils';

type PricingViewProps = {
  /** Signed-in students upgrade from /payments; everyone else signs up first. */
  signedIn: boolean;
};

/** /pricing, built like the dashboard: one banner with the price, the two plans, then the billing details. */
export const PricingView = ({ signedIn }: PricingViewProps) => {
  const freeHref = signedIn ? PAYMENTS_ROUTE : '/sign-up';
  const proHref = signedIn ? PAYMENTS_ROUTE : '/sign-up';

  return (
    <PublicPageShell>
      <div className="animate-rise flex flex-col gap-2">
        <h1 className="text-3xl">{PRICING_COPY.pageTitle}</h1>
        <p className="font-semibold text-muted-foreground">{PRICING_COPY.intro}</p>
      </div>

      <div
        className={cn(
          'animate-rise animate-rise-1 flex flex-col gap-4 rounded-2xl bg-primary p-5 text-primary-foreground',
          'shadow-edge-primary-lg sm:flex-row sm:items-center sm:justify-between'
        )}
      >
        <div>
          <p className="text-sm font-extrabold opacity-80">{PRICING_COPY.bannerLabel}</p>
          <h2 className="text-2xl">{PRICING_COPY.bannerTitle}</h2>
          <p className="mt-1 text-sm font-semibold opacity-90">{PRICING_COPY.bannerBody}</p>
        </div>
        <Button variant="outline" size="lg" asChild className="shrink-0">
          <Link href={proHref}>{PRICING_COPY.goPro}</Link>
        </Button>
      </div>

      <div className="animate-rise animate-rise-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <PlanCard
          plan="FREE"
          action={
            <Button variant="outline" size="lg" asChild>
              <Link href={freeHref}>{PRICING_COPY.startFree}</Link>
            </Button>
          }
        />
        <PlanCard
          plan="PRO"
          action={
            <Button size="lg" asChild>
              <Link href={proHref}>{PRICING_COPY.goPro}</Link>
            </Button>
          }
        />
      </div>

      <ExpandableSection title={PRICING_COPY.detailsTitle} defaultOpen>
        <ul className="flex list-disc flex-col gap-2 pl-6 text-sm leading-relaxed text-muted-foreground marker:text-primary">
          {PRICING_DETAILS.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      </ExpandableSection>

      <p className="text-center text-sm font-semibold text-muted-foreground">
        {PRICING_COPY.legalNote}{' '}
        <Link href={TERMS_ROUTE} className="font-bold text-sky hover:underline">
          {PRICING_COPY.termsLink}
        </Link>{' '}
        {PRICING_COPY.and}{' '}
        <Link href={PRIVACY_ROUTE} className="font-bold text-sky hover:underline">
          {PRICING_COPY.privacyLink}
        </Link>
      </p>
    </PublicPageShell>
  );
};
