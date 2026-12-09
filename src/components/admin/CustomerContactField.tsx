'use client'

import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import React from 'react'

import { bookingReplyMessage, enquiryReplyMessage } from '@/lib/admin-messages'
import { TIME_SLOTS } from '@/lib/constants'
import { formatBookingDate } from '@/lib/dates'
import { pickupMapUrl } from '@/lib/pickup'
import { customerWhatsappHref, formatPhone, telHref } from '@/lib/site'
import { INDIAN_MOBILE_REGEX } from '@/lib/validation/patterns'

/**
 * Detail-view sidebar: call / WhatsApp the customer in one tap, and (bookings
 * with pickup) open the pickup location in Google Maps.
 */
export function CustomerContactField({ kind }: { kind: 'booking' | 'enquiry' }) {
  const { id } = useDocumentInfo()
  const f = useFormFields(([fields]) => ({
    name: fields.name?.value as string | undefined,
    mobile: fields.mobile?.value as string | undefined,
    date: fields.preferredDate?.value as string | undefined,
    time: fields.preferredTime?.value as string | undefined,
    pickup: Boolean(fields.pickupRequested?.value),
    mapLink: fields.pickupMapLink?.value as string | undefined,
    lat: fields.pickupLat?.value as number | undefined,
    lng: fields.pickupLng?.value as number | undefined,
    address: fields.pickupAddress?.value as string | undefined,
    landmark: fields.pickupLandmark?.value as string | undefined,
    area: fields.pickupArea?.value as string | undefined,
  }))

  const valid = Boolean(f.mobile && INDIAN_MOBILE_REGEX.test(f.mobile))
  const message =
    kind === 'booking'
      ? bookingReplyMessage({
          name: f.name,
          id,
          date: f.date ? formatBookingDate(f.date.slice(0, 10)) : null,
          time: TIME_SLOTS.find((t) => t.value === f.time)?.label ?? null,
        })
      : enquiryReplyMessage({ name: f.name })
  const map =
    kind === 'booking' && f.pickup
      ? f.mapLink ||
        pickupMapUrl({
          lat: f.lat,
          lng: f.lng,
          address: f.address,
          landmark: f.landmark,
          area: f.area,
        })
      : null

  return (
    <div className="sa-contact">
      <p className="sa-contact__label">Contact customer</p>
      {valid ? (
        <>
          <p className="sa-contact__phone">{formatPhone(f.mobile!)}</p>
          <div className="sa-contact__buttons">
            <a className="btn btn--style-primary btn--size-small" href={telHref(f.mobile!)}>
              Call
            </a>
            <a
              className="btn btn--style-secondary btn--size-small"
              href={customerWhatsappHref(f.mobile!, message)}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
            {map && (
              <a
                className="btn btn--style-secondary btn--size-small"
                href={map}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Google Maps
              </a>
            )}
          </div>
          <p className="sa-contact__hint">After the call, set the status below and save.</p>
        </>
      ) : (
        <p className="sa-contact__hint">Enter a valid mobile number to call or WhatsApp.</p>
      )}
    </div>
  )
}
