import * as React from 'react'

import { cn } from '@/shared/lib/utils'

/** Multi-line twin of Input: same border, fill and focus colours. */
function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        `min-h-28 w-full min-w-0 rounded-xl border-2 border-input bg-muted px-4 py-3 text-base font-semibold
        transition-colors outline-none placeholder:text-muted-foreground disabled:pointer-events-none
        disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30`,
        'focus-visible:border-sky focus-visible:bg-card',
        'aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
