import { z } from 'zod';

/** Checkout and portal take no input: the plan is always PRO and the user comes from the session. */
export const CheckoutSchema = z.object({}).strict();
export type CheckoutType = z.infer<typeof CheckoutSchema>;

export const PortalSchema = z.object({}).strict();
export type PortalType = z.infer<typeof PortalSchema>;
