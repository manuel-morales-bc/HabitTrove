import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getCurrentUser } from '@/lib/server-helpers'
import type { User } from '@/lib/types'

export type ApiAuthContext = {
  sessionUserId: string
  user: User
}

export function jsonError(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...(extra ?? {}) }, { status })
}

export async function requireApiAuth(): Promise<ApiAuthContext | NextResponse> {
  const session = await auth()
  const sessionUserId = session?.user?.id
  if (!sessionUserId) return jsonError('Unauthorized', 401)

  const user = await getCurrentUser()
  if (!user) return jsonError('Unauthorized: User not found in system', 401)

  return { sessionUserId, user }
}

export async function readJsonBody<T>(req: Request): Promise<T | NextResponse> {
  try {
    return (await req.json()) as T
  } catch {
    return jsonError('Invalid request body: Could not parse JSON.', 400)
  }
}

export function ensureSelfOrAdmin(
  currentUser: User,
  sessionUserId: string,
  targetUserId?: string
): NextResponse | undefined {
  if (!targetUserId) return undefined
  if (currentUser.isAdmin) return undefined
  if (targetUserId === sessionUserId) return undefined
  return jsonError('Forbidden: You do not have permission to act for this user.', 403)
}

