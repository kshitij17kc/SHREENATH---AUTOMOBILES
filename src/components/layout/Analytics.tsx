'use client'

import Script from 'next/script'
import { useSyncExternalStore } from 'react'

import { Button } from '@/components/ui/Button'

const KEY = 'sa-analytics-consent'
const EVENT = 'sa:consent'
type Consent = 'granted' | 'denied' | null

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener('storage', cb)
  }
}

function readConsent(): Consent {
  try {
    const v = window.localStorage.getItem(KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return null
  }
}

function setConsent(v: 'granted' | 'denied') {
  try {
    window.localStorage.setItem(KEY, v)
  } catch {
    /* storage blocked: the choice lasts for this page view */
  }
  window.dispatchEvent(new Event(EVENT))
}

/**
 * Google Analytics 4, only when a Measurement ID is set in Site Settings, and
 * only after the visitor accepts. Without an ID nothing renders: no banner,
 * no script, no cookies.
 */
export function Analytics({ measurementId }: { measurementId?: string | null }) {
  const id = measurementId && /^G-[A-Z0-9]{4,}$/i.test(measurementId.trim()) ? measurementId.trim() : null
  // 'unknown' on the server and during hydration, so the banner never flashes.
  const consent = useSyncExternalStore(subscribe, readConsent, () => 'unknown' as const)

  if (!id) return null

  if (consent === 'granted') {
    return (
      <>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
        <Script id="ga4" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(id)},{anonymize_ip:true});`}
        </Script>
      </>
    )
  }

  if (consent !== null) return null

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-xl rounded-(--radius-card) border border-steel bg-graphite p-5 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.8)] md:bottom-6"
    >
      <p className="text-small text-mist">
        We would like to use Google Analytics cookies to understand how visitors use this site. No advertising. You can say no.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={() => setConsent('granted')}>Accept analytics</Button>
        <Button variant="secondary" onClick={() => setConsent('denied')}>
          No thanks
        </Button>
      </div>
    </div>
  )
}
