import { createServerFn } from '@tanstack/react-start'
import z from 'zod'
import { redirect } from '@tanstack/react-router'
import {
  deleteCookie,
  getCookie,
  setCookie,
  setResponseStatus,
} from '@tanstack/react-start/server'
import { sql } from '../lib/db'
import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'

function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is not configured')
  }
  return new TextEncoder().encode(secret)
}

export const getSessionFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const token = getCookie(`auth-token`)
    if (!token) return null
    return token
  },
)

export const setSessionCookiesFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ token: z.string() }))
  .handler(async ({ data }) => {
    setCookie(`auth-token`, data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    })
  })

const signUpInSchema = z.object({
  email: z.email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  redirect: z.string().optional(),
})

export const signUpFn = createServerFn({ method: 'POST' })
  .inputValidator(signUpInSchema)
  .handler(async ({ data }) => {
    const { email, password, redirect: redirectUrl } = data

    try {
      const existing = await sql`SELECT id FROM users WHERE email = ${email}`
      if (existing.length > 0) {
        setResponseStatus(409)
        throw { message: 'A user with this email already exists.', status: 409 }
      }

      const id = crypto.randomUUID()
      const hash = await bcrypt.hash(password, 10)

      await sql`
        INSERT INTO users (id, email, password_hash)
        VALUES (${id}, ${email}, ${hash})
      `

      const token = await new SignJWT({ userId: id })
        .setProtectedHeader({ alg: 'HS256' })
        .setExpirationTime('30d')
        .sign(getJwtSecret())

      await setSessionCookiesFn({ data: { token } })
    } catch (_error: any) {
      if (_error.status) throw _error
      setResponseStatus(500)
      throw { message: _error.message || 'Server Error', status: 500 }
    }

    if (redirectUrl) {
      throw redirect({ to: redirectUrl })
    } else {
      throw redirect({ to: '/' })
    }
  })

export const signInFn = createServerFn({ method: 'POST' })
  .inputValidator(signUpInSchema)
  .handler(async ({ data }) => {
    const { email, password, redirect: redirectUrl } = data

    try {
      const users = await sql`SELECT * FROM users WHERE email = ${email}`
      if (users.length === 0) {
        setResponseStatus(401)
        throw { message: 'Invalid credentials', status: 401 }
      }

      const user = users[0]
      const isValid = await bcrypt.compare(password, user.password_hash)

      if (!isValid) {
        setResponseStatus(401)
        throw { message: 'Invalid credentials', status: 401 }
      }

      const token = await new SignJWT({ userId: user.id })
        .setProtectedHeader({ alg: 'HS256' })
        .setExpirationTime('30d')
        .sign(getJwtSecret())

      await setSessionCookiesFn({ data: { token } })
    } catch (_error: any) {
      if (_error.status) throw _error
      setResponseStatus(500)
      throw { message: _error.message || 'Server Error', status: 500 }
    }

    if (redirectUrl) {
      throw redirect({ to: redirectUrl })
    } else {
      throw redirect({ to: '/' })
    }
  })

export const signOutFn = createServerFn({ method: 'POST' }).handler(
  async () => {
    deleteCookie(`auth-token`)
    // Also delete any existing old auth cookies just in case
    deleteCookie(`auth-session-secret`)
    deleteCookie(`auth-session-id`)
  },
)

export const getCurrentUser = createServerFn({ method: 'GET' }).handler(
  async () => {
    const token = await getSessionFn()

    if (!token) {
      return null
    }

    try {
      const { payload } = await jwtVerify(token, getJwtSecret())
      const userId = payload.userId as string

      const users = await sql`SELECT id, email, created_at FROM users WHERE id = ${userId}`
      if (users.length === 0) return null

      const user = users[0]
      return {
        $id: user.id,
        email: user.email,
        $createdAt: user.created_at,
        $updatedAt: user.created_at, 
      }
    } catch (e) {
      return null
    }
  },
)

export const authMiddleware = createServerFn({ method: 'GET' }).handler(
  async () => {
    const currentUser = await getCurrentUser()

    return {
      currentUser,
    }
  },
)
