/** Result returned by the booking and enquiry Server Actions to the forms. */
export type FormResult =
  | { status: 'idle' }
  | { status: 'success'; reference?: string }
  | { status: 'invalid'; fieldErrors: Record<string, string> }
  | { status: 'error'; message: string }

export const IDLE: FormResult = { status: 'idle' }

/** Honeypot input name, shared by the form and the Server Actions. */
export const HONEYPOT_FIELD = 'company_website'
