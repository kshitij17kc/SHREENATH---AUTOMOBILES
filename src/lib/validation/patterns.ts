/** 10-digit Indian mobile number (starts with 6, 7, 8 or 9). */
export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/

/** Strips spaces, dashes and a leading +91 / 91 / 0 from user input. */
export function normaliseIndianMobile(input: string): string {
  const digits = input.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2)
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1)
  return digits
}

/** Loose check for Indian registration numbers, e.g. JH01AB1234 or 22BH1234AA. */
export const REGISTRATION_REGEX = /^(?:[A-Z]{2}\d{1,2}[A-Z]{0,3}\d{1,4}|\d{2}BH\d{4}[A-Z]{1,2})$/

export function normaliseRegistration(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export const REF_CODE_REGEX = /^SA-\d{2,3}$/

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/** "JH01AB1234" → "JH 01 AB 1234", "22BH1234AA" → "22 BH 1234 AA". Unknown shapes are returned as typed. */
export function formatRegistration(input: string): string {
  const r = normaliseRegistration(input)
  const bh = r.match(/^(\d{2})(BH)(\d{4})([A-Z]{1,2})$/)
  if (bh) return bh.slice(1).join(' ')
  const std = r.match(/^([A-Z]{2})(\d{1,2})([A-Z]{0,3})(\d{1,4})$/)
  if (std) return std.slice(1).filter(Boolean).join(' ')
  return r
}
