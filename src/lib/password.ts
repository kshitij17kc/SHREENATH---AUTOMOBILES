/**
 * Admin password policy (used by the Users collection and the seed script).
 * At least 12 characters, letters and numbers, not a common password and not
 * built from the email address.
 */
export const PASSWORD_MIN_LENGTH = 12

export const PASSWORD_HINT =
  'Use at least 12 characters with letters and numbers. A short sentence works well, e.g. "Swift service at 9 on Monday".'

const COMMON = [
  'password',
  'passw0rd',
  'qwerty',
  'letmein',
  'welcome',
  'admin',
  'shreenath',
  'automobiles',
  'ranchi',
  '123456',
  'abc123',
  'iloveyou',
  'maruti',
]

/** null when acceptable, otherwise a message to show next to the password field. */
export function passwordProblem(password: string, email?: string | null): string | null {
  if (password.length < PASSWORD_MIN_LENGTH)
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`
  if (!/[a-z]/i.test(password) || !/\d/.test(password))
    return 'Password must include both letters and numbers.'
  if (/^(.)\1+$/.test(password) || new Set(password).size < 6) return 'Password is too repetitive.'

  const lower = password.toLowerCase()
  const stripped = lower.replace(/[^a-z]/g, '')
  if (
    COMMON.some((w) => stripped === w || (stripped.startsWith(w) && stripped.length - w.length < 4))
  ) {
    return 'Password is too easy to guess. Avoid common words like "password", "admin" or the workshop name on its own.'
  }
  const local = email?.split('@')[0]?.toLowerCase()
  if (local && local.length >= 4 && lower.includes(local))
    return 'Password must not contain your email name.'
  return null
}
