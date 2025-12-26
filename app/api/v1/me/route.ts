import { NextResponse } from 'next/server'
import { requireApiAuth } from '@/lib/api-helpers'

export async function GET() {
  const ctx = await requireApiAuth()
  if (ctx instanceof NextResponse) return ctx

  // Never return password hashes via API
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...safeUser } = ctx.user

  return NextResponse.json({
    authenticated: true,
    user: safeUser,
  })
}

