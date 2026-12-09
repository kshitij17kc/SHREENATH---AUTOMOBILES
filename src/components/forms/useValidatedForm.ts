'use client'

import { startTransition, useActionState, useEffect, useState, type FormEvent } from 'react'
import type { z } from 'zod'

import { IDLE, type FormResult } from '@/lib/forms'
import { fieldErrorsOf } from '@/lib/validation/schemas'

type Action = (prev: FormResult, formData: FormData) => Promise<FormResult>

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: { sitekey: string; theme?: string; size?: string }) => string
      reset: (id?: string) => void
      remove: (id: string) => void
    }
  }
}

/**
 * Client validation with the shared Zod schema (instant inline errors), then
 * the Server Action, which validates again. Server field errors are shown
 * until the visitor edits that field.
 */
export function useValidatedForm(schema: z.ZodType, action: Action) {
  const [state, dispatch, pending] = useActionState(action, IDLE)
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({})
  const [edited, setEdited] = useState<ReadonlySet<string>>(new Set())
  const [dismissed, setDismissed] = useState<FormResult | null>(null)

  // Turnstile tokens are single-use: get a fresh one after every server response.
  useEffect(() => {
    if (state.status !== 'idle') window.turnstile?.reset()
  }, [state])

  const serverErrors = state.status === 'invalid' ? state.fieldErrors : {}
  const errorFor = (field: string): string | undefined =>
    clientErrors[field] ?? (edited.has(field) ? undefined : serverErrors[field])

  function submit(e: FormEvent<HTMLFormElement>, values: unknown) {
    e.preventDefault()
    const form = e.currentTarget
    const parsed = schema.safeParse(values)
    if (!parsed.success) {
      const errors = fieldErrorsOf(parsed.error)
      setClientErrors(errors)
      // Move focus to the first invalid field, in form order.
      const first = Array.from(form.elements).find(
        (el): el is HTMLElement => el instanceof HTMLElement && 'name' in el && Boolean(errors[(el as HTMLInputElement).name]),
      )
      first?.focus()
      return
    }
    setClientErrors({})
    setEdited(new Set())
    const formData = new FormData(form)
    startTransition(() => dispatch(formData))
  }

  /** Call from each field's onChange with the next form values. */
  function fieldChanged(field: string, nextValues: unknown) {
    setEdited((prev) => (prev.has(field) ? prev : new Set(prev).add(field)))
    if (!clientErrors[field]) return
    const parsed = schema.safeParse(nextValues)
    const next = parsed.success ? {} : fieldErrorsOf(parsed.error)
    setClientErrors((prev) => {
      const copy = { ...prev }
      if (next[field]) copy[field] = next[field]
      else delete copy[field]
      return copy
    })
  }

  return {
    /** Latest result, or idle after `reset()`. */
    result: state === dismissed ? IDLE : state,
    pending,
    errorFor,
    submit,
    fieldChanged,
    reset: () => {
      setDismissed(state)
      setClientErrors({})
      setEdited(new Set())
    },
  }
}
