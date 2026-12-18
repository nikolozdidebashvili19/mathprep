'use client';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { CLASSROOM_COPY } from '@/shared/const/classroom.const';

const COPIED_MS = 2000;

/** Copies the join code; shows "copied" for two seconds. */
export const CopyCodeButton = ({ code }: { code: string }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      // Clipboard blocked (e.g. no HTTPS): the code is on screen to copy by hand.
    }
  };

  return (
    <Button type="button" variant="outline" onClick={() => void copy()} className="shrink-0">
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      {copied ? CLASSROOM_COPY.copied : CLASSROOM_COPY.copy}
    </Button>
  );
};
