import { SignJWT, jwtVerify } from 'jose'

/**
 * Работа с JWT-сессией: подпись и проверка токена.
 * Модуль намеренно не зависит от Node.js API (только Web Crypto через `jose`)
 * и не знает о Prisma/cookies, поэтому его безопасно импортировать в proxy.ts
 * (app-слой) и в сущность session (entities/session/api).
 */

export const SESSION_COOKIE_NAME = 'portfolio_session'
/** Время жизни сессии: 8 часов. */
export const SESSION_MAX_AGE = 60 * 60 * 8

const JWT_ISSUER = 'portfolio'
const JWT_AUDIENCE = 'portfolio-admin'
const JWT_ALG = 'HS256'

export type SessionPayload = {
  /** id пользователя (JWT `sub`) */
  sub: string
  email: string
}

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET

  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET is not configured (expected at least 16 characters)')
  }

  return new TextEncoder().encode(secret)
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ email: payload.email })
    .setProtectedHeader({ alg: JWT_ALG, typ: 'JWT' })
    .setSubject(payload.sub)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecretKey())
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithms: [JWT_ALG],
    })

    if (typeof payload.sub !== 'string' || typeof payload.email !== 'string') {
      return null
    }

    return { sub: payload.sub, email: payload.email }
  } catch {
    return null
  }
}
