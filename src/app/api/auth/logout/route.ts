import { NextResponse } from 'next/server'
import { destroySession } from '@/entities/session/api'

/** POST /api/auth/logout — удаляет сессионную cookie. */
export async function POST() {
  await destroySession()

  return NextResponse.json({ ok: true })
}
