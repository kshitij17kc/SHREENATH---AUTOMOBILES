'use client'

import {
  AlertCircle,
  CheckCircle2,
  Crosshair,
  Loader2,
  MapPin,
  RotateCcw,
  Truck,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

import { submitBooking } from '@/app/(frontend)/actions'
import { Turnstile } from '@/components/forms/Turnstile'
import { useValidatedForm } from '@/components/forms/useValidatedForm'
import { WhatsAppIcon } from '@/components/icons/BrandIcons'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Field, Honeypot, Input, Select, Textarea } from '@/components/ui/Field'
import { useLocationSearch } from '@/lib/booking-prefill'
import { BOOKING_SUCCESS_MESSAGE, TIME_SLOTS } from '@/lib/constants'
import { BOOKING_WINDOW_DAYS, addDays, formatBookingDate, todayInIndia } from '@/lib/dates'
import { HONEYPOT_FIELD } from '@/lib/forms'
import { PICKUP_FORM_NOTE, pickupMapUrl } from '@/lib/pickup'
import { bookingWhatsappMessage, whatsappHref } from '@/lib/site'
import { formatRegistration } from '@/lib/validation/patterns'
import { bookingSchema } from '@/lib/validation/schemas'

import { LiveJobCard } from './LiveJobCard'

export type BookableService = { slug: string; title: string; refCode: string }

type Props = {
  services: BookableService[]
  brandNames: string[]
  businessName: string
  whatsappNumber: string
  turnstileSiteKey: string | null
  /** Site Settings "Pickup service available" (empty counts as on). */
  pickupEnabled: boolean
  /** Workshop city, added to typed pickup addresses for the map link. */
  city: string
}

const EMPTY = {
  name: '',
  mobile: '',
  carBrand: '',
  carModel: '',
  registration: '',
  preferredDate: '',
  preferredTime: '',
  description: '',
}
type Values = typeof EMPTY

const EMPTY_PICKUP = {
  requested: false,
  address: '',
  landmark: '',
  area: '',
  time: '',
  drop: false,
}
type Pickup = typeof EMPTY_PICKUP
type Coords = { lat: number; lng: number } | null
type GeoState = 'idle' | 'locating' | 'captured' | 'denied' | 'failed' | 'unsupported'

const GEO_MESSAGES: Partial<Record<GeoState, string>> = {
  denied: 'Location permission was not given. No problem: the address you type is enough.',
  failed: 'Could not get your location right now. The address you type is enough.',
  unsupported: 'This browser cannot share location. The address you type is enough.',
}

/** Fields as the shared schema expects them; pickup fields only when the section is on. */
function formValues(
  values: Values,
  service: string,
  source: string,
  pickup: Pickup,
  coords: Coords,
  pickupEnabled: boolean,
) {
  const on = pickupEnabled && pickup.requested
  return {
    ...values,
    service,
    source,
    pickupRequested: on,
    ...(on
      ? {
          pickupAddress: pickup.address,
          pickupLandmark: pickup.landmark,
          pickupArea: pickup.area,
          pickupTime: pickup.time,
          dropRequested: pickup.drop,
          pickupLat: coords?.lat,
          pickupLng: coords?.lng,
        }
      : {}),
  }
}

const noopSubscribe = () => () => {}

export function BookingForm({
  services,
  brandNames,
  businessName,
  whatsappNumber,
  turnstileSiteKey,
  pickupEnabled,
  city,
}: Props) {
  const [values, setValues] = useState<Values>(EMPTY)
  const [pickup, setPickup] = useState<Pickup>(EMPTY_PICKUP)
  const [coords, setCoords] = useState<Coords>(null)
  const [geo, setGeo] = useState<GeoState>('idle')

  // Service + source can arrive from "Book This Service" links (?service=slug&source=…).
  const search = useLocationSearch()
  const params = new URLSearchParams(search)
  const urlService = services.some((s) => s.slug === params.get('service'))
    ? (params.get('service') as string)
    : null
  const source = params.get('source') === 'website-accident' ? 'website-accident' : 'website'
  // A manual choice wins until a new link is followed (i.e. the URL changes).
  const [choice, setChoice] = useState<{ search: string; slug: string } | null>(null)
  const service =
    choice && choice.search === search ? choice.slug : (urlService ?? choice?.slug ?? '')

  // "Today" in India, read on the client only (the page itself is static).
  const today = useSyncExternalStore(
    noopSubscribe,
    () => todayInIndia(),
    () => '',
  )

  const all = formValues(values, service, source, pickup, coords, pickupEnabled)
  const pickupOn = pickupEnabled && pickup.requested
  const { result, pending, errorFor, submit, fieldChanged, reset } = useValidatedForm(
    bookingSchema,
    submitBooking,
  )

  const selected = services.find((s) => s.slug === service) ?? null
  const timeLabel = TIME_SLOTS.find((t) => t.value === values.preferredTime)?.label ?? ''
  const reference = result.status === 'success' ? (result.reference ?? null) : null
  const mapUrl = pickupOn
    ? pickupMapUrl({
        lat: coords?.lat,
        lng: coords?.lng,
        address: pickup.address,
        landmark: pickup.landmark,
        area: pickup.area,
        city,
      })
    : null
  const coordsMapUrl = coords ? pickupMapUrl({ lat: coords.lat, lng: coords.lng }) : null

  const whatsappMessage = bookingWhatsappMessage(businessName, {
    name: values.name,
    mobile: values.mobile,
    carBrand: values.carBrand,
    carModel: values.carModel,
    registration: values.registration ? formatRegistration(values.registration) : undefined,
    service: selected?.title,
    date: values.preferredDate ? formatBookingDate(values.preferredDate) : undefined,
    time: timeLabel,
    description: values.description,
    reference: reference ?? undefined,
    pickup: pickupOn
      ? {
          address: pickup.address.trim(),
          landmark: pickup.landmark.trim(),
          area: pickup.area.trim(),
          time: pickup.time,
          drop: pickup.drop,
          mapUrl,
        }
      : null,
  })

  const statusRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (result.status === 'success' || result.status === 'error') statusRef.current?.focus()
  }, [result])

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    const next = { ...values, [key]: value }
    setValues(next)
    fieldChanged(key, formValues(next, service, source, pickup, coords, pickupEnabled))
  }

  /** Pickup fields: `field` is the schema/FormData name used for error messages. */
  function setPickupValue<K extends keyof Pickup>(key: K, value: Pickup[K], field: string) {
    const next = { ...pickup, [key]: value }
    setPickup(next)
    fieldChanged(field, formValues(values, service, source, next, coords, pickupEnabled))
  }

  function captureLocation() {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGeo('unsupported')
      return
    }
    setGeo('locating')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        })
        setGeo('captured')
      },
      (err) => {
        setCoords(null)
        setGeo(err.code === err.PERMISSION_DENIED ? 'denied' : 'failed')
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    )
  }

  function clearLocation() {
    setCoords(null)
    setGeo('idle')
  }

  function startOver() {
    setValues(EMPTY)
    setPickup(EMPTY_PICKUP)
    clearLocation()
    setChoice({ search, slug: '' })
    reset()
  }

  const succeeded = result.status === 'success'

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="rounded-(--radius-card) border border-paper-line bg-white p-6 shadow-[0_20px_50px_-30px_rgb(10_12_16/0.35)] sm:p-10 lg:col-span-7 xl:col-span-8">
        {succeeded ? (
          <div ref={statusRef} tabIndex={-1} role="status" className="outline-none">
            <CheckCircle2 className="size-10 text-success" aria-hidden="true" />
            <h3 className="mt-6 text-title text-ink">Request received.</h3>
            <p className="mt-4 max-w-xl text-body text-ink">{BOOKING_SUCCESS_MESSAGE}</p>
            {reference && (
              <p className="mt-2 text-small text-ink-muted">
                Your request number is{' '}
                <span className="tabular font-mono font-semibold text-ink">#{reference}</span>.
              </p>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink
                href={whatsappHref(whatsappNumber, whatsappMessage)}
                variant="whatsapp"
                size="lg"
                external
              >
                <WhatsAppIcon className="size-4" />
                Send details on WhatsApp
                <span className="sr-only">(opens in a new tab)</span>
              </ButtonLink>
              <Button variant="secondary" tone="light" size="lg" onClick={startOver}>
                <RotateCcw className="size-4" aria-hidden="true" />
                Make another request
              </Button>
            </div>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={(e) => submit(e, all)}
            className="relative grid gap-6 sm:grid-cols-2"
            aria-describedby="booking-required-note"
          >
            <p id="booking-required-note" className="text-small text-ink-muted sm:col-span-2">
              Fields marked <span className="text-danger">*</span> are required.
            </p>
            <Honeypot name={HONEYPOT_FIELD} />
            <input type="hidden" name="source" value={source} />

            <Field id="booking-name" label="Your name" required error={errorFor('name')}>
              {(a) => (
                <Input
                  {...a}
                  name="name"
                  autoComplete="name"
                  value={values.name}
                  onChange={(e) => set('name', e.target.value)}
                />
              )}
            </Field>
            <Field
              id="booking-mobile"
              label="Mobile number"
              required
              hint="10-digit Indian mobile number"
              error={errorFor('mobile')}
            >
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
            <Field id="booking-brand" label="Car brand" required error={errorFor('carBrand')}>
              {(a) => (
                <>
                  <Input
                    {...a}
                    name="carBrand"
                    list="booking-brand-list"
                    autoComplete="off"
                    placeholder="e.g. Maruti Suzuki"
                    value={values.carBrand}
                    onChange={(e) => set('carBrand', e.target.value)}
                  />
                  <datalist id="booking-brand-list">
                    {brandNames.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </>
              )}
            </Field>
            <Field id="booking-model" label="Car model" required error={errorFor('carModel')}>
              {(a) => (
                <Input
                  {...a}
                  name="carModel"
                  autoComplete="off"
                  placeholder="e.g. Swift, Creta, Nexon"
                  value={values.carModel}
                  onChange={(e) => set('carModel', e.target.value)}
                />
              )}
            </Field>
            <Field
              id="booking-registration"
              label="Registration number"
              hint="e.g. JH01AB1234"
              error={errorFor('registration')}
            >
              {(a) => (
                <Input
                  {...a}
                  name="registration"
                  autoComplete="off"
                  autoCapitalize="characters"
                  maxLength={15}
                  className="uppercase"
                  value={values.registration}
                  onChange={(e) => set('registration', e.target.value.toUpperCase())}
                />
              )}
            </Field>
            <Field id="booking-service" label="Service" required error={errorFor('service')}>
              {(a) => (
                <Select
                  {...a}
                  name="service"
                  value={service}
                  onChange={(e) => {
                    setChoice({ search, slug: e.target.value })
                    fieldChanged(
                      'service',
                      formValues(values, e.target.value, source, pickup, coords, pickupEnabled),
                    )
                  }}
                >
                  <option value="" disabled>
                    Choose a service
                  </option>
                  {services.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.title}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field
              id="booking-date"
              label="Preferred date"
              required
              error={errorFor('preferredDate')}
            >
              {(a) => (
                <Input
                  {...a}
                  name="preferredDate"
                  type="date"
                  min={today || undefined}
                  max={today ? addDays(today, BOOKING_WINDOW_DAYS) : undefined}
                  value={values.preferredDate}
                  onChange={(e) => set('preferredDate', e.target.value)}
                />
              )}
            </Field>
            <Field
              id="booking-time"
              label="Preferred time"
              required
              error={errorFor('preferredTime')}
            >
              {(a) => (
                <Select
                  {...a}
                  name="preferredTime"
                  value={values.preferredTime}
                  onChange={(e) => set('preferredTime', e.target.value)}
                >
                  <option value="" disabled>
                    Choose a time
                  </option>
                  {TIME_SLOTS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            {pickupEnabled && (
              <fieldset className="rounded-(--radius-card) border border-paper-line bg-paper p-5 sm:col-span-2 sm:p-6">
                <legend className="sr-only">Pickup &amp; Drop</legend>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-(--radius-btn) bg-carbon text-electric">
                      <Truck className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-body font-semibold text-ink" aria-hidden="true">
                        Pickup &amp; Drop
                      </p>
                      <label htmlFor="booking-pickup" className="text-small text-ink-muted">
                        Need pickup from your location?
                      </label>
                    </div>
                  </div>
                  <span className="relative inline-flex">
                    <input
                      id="booking-pickup"
                      type="checkbox"
                      role="switch"
                      name="pickupRequested"
                      value="true"
                      checked={pickup.requested}
                      aria-controls={pickup.requested ? 'booking-pickup-fields' : undefined}
                      onChange={(e) =>
                        setPickupValue('requested', e.target.checked, 'pickupRequested')
                      }
                      className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0"
                    />
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-14 items-center rounded-full border border-paper-border bg-white p-1 transition-colors peer-checked:border-electric peer-checked:bg-electric peer-focus-visible:ring-4 peer-focus-visible:ring-electric/25 [&>span]:transition-transform peer-checked:[&>span]:translate-x-6 peer-checked:[&>span]:bg-white"
                    >
                      <span className="size-6 rounded-full bg-ink-muted shadow-sm" />
                    </span>
                    <span className="sr-only">{pickup.requested ? 'On' : 'Off'}</span>
                  </span>
                </div>

                {pickup.requested && (
                  <div
                    id="booking-pickup-fields"
                    className="mt-6 grid gap-6 border-t border-paper-line pt-6 sm:grid-cols-2"
                  >
                    <Field
                      id="booking-pickup-address"
                      label="Pickup address"
                      required
                      hint="House / flat, street or road"
                      error={errorFor('pickupAddress')}
                      className="sm:col-span-2"
                    >
                      {(a) => (
                        <Textarea
                          {...a}
                          rows={2}
                          name="pickupAddress"
                          autoComplete="street-address"
                          maxLength={200}
                          value={pickup.address}
                          onChange={(e) =>
                            setPickupValue('address', e.target.value, 'pickupAddress')
                          }
                        />
                      )}
                    </Field>
                    <Field
                      id="booking-pickup-area"
                      label="Area / locality"
                      required
                      error={errorFor('pickupArea')}
                    >
                      {(a) => (
                        <Input
                          {...a}
                          name="pickupArea"
                          autoComplete="address-level3"
                          placeholder="e.g. Ratu Road, Kanke, Lalpur"
                          maxLength={80}
                          value={pickup.area}
                          onChange={(e) => setPickupValue('area', e.target.value, 'pickupArea')}
                        />
                      )}
                    </Field>
                    <Field
                      id="booking-pickup-landmark"
                      label="Landmark"
                      error={errorFor('pickupLandmark')}
                    >
                      {(a) => (
                        <Input
                          {...a}
                          name="pickupLandmark"
                          autoComplete="off"
                          placeholder="e.g. near the temple"
                          maxLength={100}
                          value={pickup.landmark}
                          onChange={(e) =>
                            setPickupValue('landmark', e.target.value, 'pickupLandmark')
                          }
                        />
                      )}
                    </Field>
                    <Field
                      id="booking-pickup-time"
                      label="Preferred pickup time"
                      error={errorFor('pickupTime')}
                    >
                      {(a) => (
                        <Input
                          {...a}
                          name="pickupTime"
                          type="time"
                          value={pickup.time}
                          onChange={(e) => setPickupValue('time', e.target.value, 'pickupTime')}
                        />
                      )}
                    </Field>
                    <div className="flex items-end">
                      <label className="flex min-h-12 cursor-pointer items-center gap-3 text-small font-semibold text-ink">
                        <input
                          type="checkbox"
                          name="dropRequested"
                          value="true"
                          checked={pickup.drop}
                          onChange={(e) =>
                            setPickupValue('drop', e.target.checked, 'dropRequested')
                          }
                          className="size-5 shrink-0 cursor-pointer accent-electric"
                        />
                        Also drop the car back after service
                      </label>
                    </div>

                    <div className="sm:col-span-2">
                      {coords && <input type="hidden" name="pickupLat" value={coords.lat} />}
                      {coords && <input type="hidden" name="pickupLng" value={coords.lng} />}
                      {geo === 'captured' && coords ? (
                        <p
                          className="flex flex-wrap items-center gap-x-4 gap-y-2 text-small"
                          role="status"
                        >
                          <span className="inline-flex items-center gap-2 font-semibold text-success">
                            <CheckCircle2 className="size-4" aria-hidden="true" />
                            Location captured ✓
                          </span>
                          {coordsMapUrl && (
                            <a
                              href={coordsMapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink underline underline-offset-4"
                            >
                              <MapPin className="size-3.5" aria-hidden="true" />
                              View on map
                              <span className="sr-only">(opens in a new tab)</span>
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={clearLocation}
                            className="inline-flex min-h-11 items-center gap-1.5 text-ink-muted underline underline-offset-4 hover:text-ink"
                          >
                            <X className="size-3.5" aria-hidden="true" />
                            Remove location
                          </button>
                        </p>
                      ) : (
                        <div className="flex flex-col gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            tone="light"
                            onClick={captureLocation}
                            disabled={geo === 'locating'}
                            className="self-start"
                          >
                            {geo === 'locating' ? (
                              <Loader2
                                className="size-4 animate-spin motion-reduce:animate-none"
                                aria-hidden="true"
                              />
                            ) : (
                              <Crosshair className="size-4" aria-hidden="true" />
                            )}
                            {geo === 'locating' ? 'Getting location…' : 'Use my current location'}
                          </Button>
                          <p
                            className="text-small text-ink-muted"
                            role={GEO_MESSAGES[geo] ? 'status' : undefined}
                          >
                            {GEO_MESSAGES[geo] ??
                              'Optional. Only used to find you; asked only when you tap the button.'}
                          </p>
                        </div>
                      )}
                    </div>

                    <p className="flex gap-2 rounded-(--radius-btn) border border-paper-line bg-white p-3 text-small text-ink-muted sm:col-span-2">
                      <AlertCircle
                        className="mt-0.5 size-4 shrink-0 text-electric"
                        aria-hidden="true"
                      />
                      {PICKUP_FORM_NOTE}
                    </p>
                  </div>
                )}
              </fieldset>
            )}
            <Field
              id="booking-description"
              label="Describe the problem"
              hint="Noises, warning lights, accident damage, anything that helps."
              error={errorFor('description')}
              className="sm:col-span-2"
            >
              {(a) => (
                <Textarea
                  {...a}
                  name="description"
                  maxLength={1000}
                  value={values.description}
                  onChange={(e) => set('description', e.target.value)}
                />
              )}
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
                <ButtonLink
                  href={whatsappHref(whatsappNumber, whatsappMessage)}
                  variant="whatsapp"
                  external
                  className="self-start"
                >
                  <WhatsAppIcon className="size-4" />
                  Send details on WhatsApp
                  <span className="sr-only">(opens in a new tab)</span>
                </ButtonLink>
              </div>
            )}

            <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center">
              <Button type="submit" size="lg" disabled={pending} aria-disabled={pending}>
                {pending ? (
                  <>
                    <Loader2
                      className="size-4 animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    Sending request…
                  </>
                ) : (
                  'Request Booking'
                )}
              </Button>
              <p className="text-small text-ink-muted">
                We call you to confirm. Nothing is booked until then.
              </p>
            </div>
          </form>
        )}
      </div>

      <LiveJobCard
        className="lg:sticky lg:top-28 lg:col-span-5 xl:col-span-4"
        name={values.name.trim()}
        vehicle={[values.carBrand.trim(), values.carModel.trim()].filter(Boolean).join(' ')}
        registration={values.registration}
        service={selected}
        date={values.preferredDate ? formatBookingDate(values.preferredDate) : ''}
        time={timeLabel}
        reference={reference}
        pickup={pickupOn ? { area: pickup.area.trim(), drop: pickup.drop } : null}
      />
    </div>
  )
}
