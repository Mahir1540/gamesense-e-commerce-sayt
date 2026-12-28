import { z } from "zod";

const schema = z.array(z.object({ label: z.string(), value: z.string() }));
export type Spec = z.infer<typeof schema>[number];
export const parseSpecs = (value: unknown): Spec[] => schema.safeParse(value).data ?? [];
