'use client'

import Script from 'next/script'
import { useEffect, useRef } from 'react'

/**
 * Cloudflare Turnstile widget, rendered only when the site key is configured.
 * It adds a hidden `cf-turnstile-response` field to the surrounding form.
 */
export function Turnstile({ siteKey }: { siteKey: string }) {
  const box = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | null>(null)

  function render() {
    if (!box.current || !window.turnstile || widgetId.current) return
    widgetId.current = window.turnstile.render(box.current, { sitekey: siteKey, theme: 'light', size: 'flexible' })
  }

  useEffect(() => {
    render()
    return () => {
      if (widgetId.current) window.turnstile?.remove(widgetId.current)
      widgetId.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteKey])

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="lazyOnload" onLoad={render} />
      <div ref={box} className="min-h-[65px]" />
    </>
  )
}
