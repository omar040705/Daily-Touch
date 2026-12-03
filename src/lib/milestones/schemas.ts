import { z } from 'zod';

export const periodSchema = z.enum(['daily', 'weekly']);

const titleSchema = z
  .string()
  .trim()
  .min(1, 'Enter a goal')
  .max(100, 'Keep it to 100 characters or fewer');

/** `GET /api/milestones?period=` (optional). */
export const milestoneListQuerySchema = z.object({ period: periodSchema.optional() });

/** `POST /api/milestones`. `periodStart` is always set on the server. */
export const createMilestoneSchema = z.object({ title: titleSchema, period: periodSchema });
export type CreateMilestoneBody = z.infer<typeof createMilestoneSchema>;

/** `PATCH /api/milestones/:id`. Completing can't be undone, so only `completed: true` is valid. */
export const updateMilestoneSchema = z
  .object({ title: titleSchema.optional(), completed: z.literal(true).optional() })
  .refine((b) => b.title !== undefined || b.completed !== undefined, {
    message: 'Send a title or completed: true',
  });
export type UpdateMilestoneBody = z.infer<typeof updateMilestoneSchema>;
