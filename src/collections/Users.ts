import { APIError, ValidationError, type CollectionConfig } from 'payload'

import { isAdmin } from '../access'
import { PASSWORD_HINT, passwordProblem } from '../lib/password'
import { checkRateLimit } from '../lib/rate-limit-core'

function requestIp(headers: Headers): string {
  return (
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() || headers.get('x-real-ip') || 'unknown'
  )
}

const isProduction = process.env.NODE_ENV === 'production'

/** Admin accounts for the workshop. No public sign-up. */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Admin User', plural: 'Admin Users' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'updatedAt'],
    group: 'Settings',
    description: PASSWORD_HINT,
  },
  auth: {
    tokenExpiration: 60 * 60 * 8, // 8 hours
    // Per-account lockout: 5 wrong passwords lock that account for 15 minutes.
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    cookies: {
      sameSite: 'Lax',
      // HTTPS-only cookie in production (Vercel). Payload cookies are always HttpOnly.
      secure: isProduction,
    },
  },
  access: {
    // Creating users requires an existing admin. The very first admin is
    // created by `npm run seed` using ADMIN_EMAIL / ADMIN_PASSWORD.
    create: isAdmin,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
    admin: ({ req }) => Boolean(req.user),
  },
  hooks: {
    // Per-IP limit on login / password-reset attempts, checked before Payload looks at the password.
    beforeOperation: [
      async ({ operation, req }) => {
        if (operation !== 'login' && operation !== 'forgotPassword') return
        if (!(await checkRateLimit('login', requestIp(req.headers)))) {
          throw new APIError(
            'Too many attempts from this connection. Please wait 15 minutes and try again.',
            429,
            null,
            true,
          )
        }
      },
    ],
    // Strong password on create, change and reset.
    beforeValidate: [
      ({ data, originalDoc }) => {
        const password = (data as { password?: unknown } | undefined)?.password
        if (typeof password === 'string' && password.length > 0) {
          const problem = passwordProblem(
            password,
            (data?.email as string | undefined) ?? originalDoc?.email,
          )
          if (problem)
            throw new ValidationError({
              collection: 'users',
              errors: [{ message: problem, path: 'password' }],
            })
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Full name',
    },
  ],
}
