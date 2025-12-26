import { NextResponse } from 'next/server'
import { z } from 'zod'
import { loadHabitsData, saveHabitsData } from '@/app/actions/data'
import { jsonError, readJsonBody, requireApiAuth } from '@/lib/api-helpers'

const HabitSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    frequency: z.string(),
    coinReward: z.number(),
    targetCompletions: z.number().optional(),
    completions: z.array(z.string()),
    isTask: z.boolean().optional(),
    archived: z.boolean().optional(),
    pinned: z.boolean().optional(),
    userIds: z.array(z.string()).optional(),
    drawing: z.string().optional(),
  })
  .passthrough()

const HabitsDataSchema = z
  .object({
    habits: z.array(HabitSchema),
  })
  .passthrough()

export async function GET() {
  const ctx = await requireApiAuth()
  if (ctx instanceof NextResponse) return ctx

  const data = await loadHabitsData()
  return NextResponse.json(data)
}

export async function PUT(req: Request) {
  const ctx = await requireApiAuth()
  if (ctx instanceof NextResponse) return ctx

  const body = await readJsonBody<unknown>(req)
  if (body instanceof NextResponse) return body

  const parsed = HabitsDataSchema.safeParse(body)
  if (!parsed.success) {
    return jsonError('Invalid habits payload', 400, { issues: parsed.error.issues })
  }

  await saveHabitsData(parsed.data)
  const updated = await loadHabitsData()
  return NextResponse.json(updated)
}

