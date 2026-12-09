'use client'

import { AlertCircle, CheckCircle2, Loader2, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { submitEnquiry } from '@/app/(frontend)/actions'
import { Turnstile } from '@/components/forms/Turnstile'
import { useValidatedForm } from '@/components/forms/useValidatedForm'
import { WhatsAppIcon } from '@/components/icons/BrandIcons'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Field, Honeypot, Input, Textarea } from '@/components/ui/Field'
import { HONEYPOT_FIELD } from '@/lib/forms'
import { whatsappHref } from '@/lib/site'
import { enquirySchema } from '@/lib/validation/schemas'

const EMPTY = { name: '', mobile: '', email: '', message: '' }
type Values = typeof EMPTY

type Props = { businessName: string; whatsappNumber: string; turnstileSiteKey: string | null }

export function EnquiryForm({ businessName, whatsappNumber, turnstileSiteKey }: Props) {
  const [values, setValues] = useState<Values>(EMPTY)
  const { result, pending, errorFor, submit, fieldChanged, reset } = useValidatedForm(enquirySchema, submitEnquiry)

  const statusRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (result.status === 'success' || result.status === 'error') statusRef.current?.focus()
  }, [result])

  function set<K extends keyof Values>(key: K, value: string) {
    const next = { ...values, [key]: value }
    setValues(next)
    fieldChanged(key, next)
  }

  const whatsappMessage = [
    `Hello ${businessName}, I have a question.`,
    values.message,
    values.name && `Name: ${values.name}`,
    values.mobile && `Mobile: ${values.mobile}`,
  ]
    .filter(Boolean)
    .join(String.fromCharCode(10))

  if (result.status === 'success') {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="outline-none">
        <CheckCircle2 className="size-10 text-success" aria-hidden="true" />
        <h3 className="mt-6 text-body text-ink">Message received.</h3>
        <p className="mt-2 text-body text-ink">Thank you. The workshop will get back to you on the number you gave.</p>
        <Button
          variant="secondary"
          tone="light"
          className="mt-8"
          onClick={() => {
            setValues(EMPTY)
            reset()
          }}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Send another message
        </Button>
      </div>
    )
  }

  return (
    <form noValidate onSubmit={(e) => submit(e, values)} className="relative grid gap-6 sm:grid-cols-2">
      <Honeypot name={HONEYPOT_FIELD} />
      <Field id="enquiry-name" label="Your name" required error={errorFor('name')}>
        {(a) => <Input {...a} name="name" autoComplete="name" value={values.name} onChange={(e) => set('name', e.target.value)} />}
      </Field>
      <Field id="enquiry-mobile" label="Mobile number" required error={errorFor('mobile')}>
        {(a) => (
          <Input
            {...a}
            name="mobile"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={14}
            value={values.mobile}
            onChange={(e) => set('mobile', e.target.value)}
          />
        )}
      </Field>
      <Field id="enquiry-email" label="Email" error={errorFor('email')} className="sm:col-span-2">
        {(a) => (
          <Input {...a} name="email" type="email" autoComplete="email" value={values.email} onChange={(e) => set('email', e.target.value)} />
        )}
      </Field>
      <Field id="enquiry-message" label="Your message" required error={errorFor('message')} className="sm:col-span-2">
        {(a) => <Textarea {...a} name="message" maxLength={1000} value={values.message} onChange={(e) => set('message', e.target.value)} />}
      </Field>

      {turnstileSiteKey && (
        <div className="sm:col-span-2">
          <Turnstile siteKey={turnstileSiteKey} />
        </div>
      )}

      {result.status === 'error' && (
        <div
          ref={statusRef}
          tabIndex={-1}
          role="alert"
          className="flex flex-col gap-4 rounded-(--radius-btn) border border-danger/40 bg-[#fdf2f1] p-4 outline-none sm:col-span-2"
        >
          <p className="flex gap-3 text-small font-medium text-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {result.message}
          </p>
          <ButtonLink href={whatsappHref(whatsappNumber, whatsappMessage)} variant="whatsapp" external className="self-start">
            <WhatsAppIcon className="size-4" />
            Send on WhatsApp
            <span className="sr-only">(opens in a new tab)</span>
          </ButtonLink>
        </div>
      )}

      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={pending} aria-disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              Sending…
            </>
          ) : (
            'Send Message'
          )}
        </Button>
      </div>
    </form>
  )
}
