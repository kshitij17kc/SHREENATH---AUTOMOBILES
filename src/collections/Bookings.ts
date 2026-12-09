import type { CollectionConfig, FieldHook } from 'payload'

import { isAdmin } from '../access'
import {
  BOOKING_SOURCES,
  BOOKING_STATUSES,
  BOOKING_STATUS_LABELS,
  TIME_SLOTS,
} from '../lib/constants'
import { pickupMapUrl } from '../lib/pickup'
import { INDIAN_MOBILE_REGEX, normaliseRegistration } from '../lib/validation/patterns'

import { exportBookingsCsv } from './bookings-export'

/** Virtual "Open in Google Maps" link, built on read (city from Site Settings, cached per request). */
const pickupMapLink: FieldHook = async ({ siblingData, req }) => {
  if (!siblingData?.pickupRequested) return null
  const ctx = req.context as { workshopCity?: string | null }
  if (ctx.workshopCity === undefined) {
    try {
      const settings = await req.payload.findGlobal({ slug: 'site-settings', depth: 0, req })
      ctx.workshopCity = settings.address?.city ?? null
    } catch {
      ctx.workshopCity = null
    }
  }
  return pickupMapUrl({
    lat: siblingData.pickupLat,
    lng: siblingData.pickupLng,
    address: siblingData.pickupAddress,
    landmark: siblingData.pickupLandmark,
    area: siblingData.pickupArea,
    city: ctx.workshopCity,
  })
}

/**
 * Booking requests. The public can NOT create these through REST/GraphQL:
 * website submissions go through a Server Action that validates, checks spam
 * protection and rate limits, then writes with the Payload Local API.
 */
export const Bookings: CollectionConfig = {
  slug: 'bookings',
  labels: { singular: 'Booking', plural: 'Bookings' },
  admin: {
    useAsTitle: 'name',
    group: 'Workshop',
    defaultColumns: [
      'name',
      'mobile',
      'vehicle',
      'service',
      'preferredDate',
      'preferredTime',
      'pickupRequested',
      'status',
    ],
    components: {
      beforeListTable: [
        { path: '/components/admin/ListTools#ListTools', clientProps: { collection: 'bookings' } },
      ],
    },
    listSearchableFields: ['name', 'mobile', 'registration', 'carModel', 'carBrand', 'pickupArea'],
    description:
      'Service requests from the website. A request is not confirmed until you contact the customer.',
  },
  defaultSort: '-createdAt',
  endpoints: [{ path: '/export-csv', method: 'get', handler: exportBookingsCsv }],
  access: {
    create: isAdmin,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (data?.registration && typeof data.registration === 'string') {
          data.registration = normaliseRegistration(data.registration)
        }
        return data
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, maxLength: 80, admin: { width: '50%' } },
        {
          name: 'mobile',
          type: 'text',
          required: true,
          admin: { width: '50%', description: '10-digit Indian mobile number.' },
          validate: (value: string | null | undefined) =>
            value && INDIAN_MOBILE_REGEX.test(value)
              ? true
              : 'Enter a valid 10-digit Indian mobile number.',
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'carBrand',
          type: 'text',
          required: true,
          maxLength: 40,
          label: 'Car brand',
          admin: { width: '33%' },
        },
        {
          name: 'carModel',
          type: 'text',
          required: true,
          maxLength: 60,
          label: 'Car model',
          admin: { width: '33%' },
        },
        {
          name: 'registration',
          type: 'text',
          maxLength: 13,
          label: 'Registration no.',
          admin: { width: '34%', description: 'Optional.' },
        },
      ],
    },
    {
      // List column "Car": brand + model (+ registration). Computed on read, not stored.
      name: 'vehicle',
      type: 'text',
      label: 'Car',
      virtual: true,
      admin: { readOnly: true, condition: () => false },
      hooks: {
        afterRead: [
          ({ siblingData }) =>
            [siblingData?.carBrand, siblingData?.carModel].filter(Boolean).join(' ') +
            (siblingData?.registration ? ` · ${siblingData.registration}` : ''),
        ],
      },
    },
    {
      name: 'service',
      type: 'relationship',
      relationTo: 'services',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'preferredDate',
          type: 'date',
          required: true,
          label: 'Preferred date',
          admin: {
            width: '50%',
            date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' },
          },
        },
        {
          name: 'preferredTime',
          type: 'select',
          required: true,
          label: 'Preferred time',
          options: TIME_SLOTS.map((t) => ({ label: t.label, value: t.value })),
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      maxLength: 1000,
      label: 'Problem / notes from customer',
    },
    {
      type: 'collapsible',
      label: 'Pickup & drop',
      admin: { initCollapsed: false },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'pickupRequested',
              type: 'checkbox',
              label: 'Pickup requested',
              defaultValue: false,
              index: true,
              admin: { width: '50%', components: { Cell: '/components/admin/cells#PickupCell' } },
            },
            {
              name: 'dropRequested',
              type: 'checkbox',
              label: 'Drop back after service',
              defaultValue: false,
              admin: { width: '50%', condition: (data) => Boolean(data?.pickupRequested) },
            },
          ],
        },
        {
          name: 'pickupAddress',
          type: 'textarea',
          label: 'Pickup address',
          maxLength: 200,
          admin: { rows: 2, condition: (data) => Boolean(data?.pickupRequested) },
          validate: (
            value: string | null | undefined,
            { siblingData }: { siblingData: { pickupRequested?: boolean } },
          ) =>
            !siblingData?.pickupRequested || (value && value.trim().length >= 5)
              ? true
              : 'Enter the pickup address.',
        },
        {
          type: 'row',
          admin: { condition: (data) => Boolean(data?.pickupRequested) },
          fields: [
            {
              name: 'pickupLandmark',
              type: 'text',
              label: 'Landmark',
              maxLength: 100,
              admin: { width: '34%' },
            },
            {
              name: 'pickupArea',
              type: 'text',
              label: 'Area / locality',
              maxLength: 80,
              admin: { width: '33%' },
              validate: (
                value: string | null | undefined,
                { siblingData }: { siblingData: { pickupRequested?: boolean } },
              ) =>
                !siblingData?.pickupRequested || (value && value.trim().length >= 2)
                  ? true
                  : 'Enter the area or locality.',
            },
            {
              name: 'pickupTime',
              type: 'text',
              label: 'Preferred pickup time',
              maxLength: 5,
              admin: { width: '33%', placeholder: 'HH:MM', description: 'Optional, 24-hour.' },
            },
          ],
        },
        {
          type: 'row',
          admin: { condition: (data) => Boolean(data?.pickupRequested) },
          fields: [
            {
              name: 'pickupLat',
              type: 'number',
              label: 'Latitude',
              min: -90,
              max: 90,
              admin: {
                width: '50%',
                step: 0.000001,
                description: 'From "Use my current location", if the customer allowed it.',
              },
            },
            {
              name: 'pickupLng',
              type: 'number',
              label: 'Longitude',
              min: -180,
              max: 180,
              admin: { width: '50%', step: 0.000001 },
            },
          ],
        },
        {
          name: 'pickupMapLink',
          type: 'text',
          label: 'Map',
          virtual: true,
          admin: {
            readOnly: true,
            condition: (data) => Boolean(data?.pickupRequested),
            components: { Field: '/components/admin/PickupMapLinkField#PickupMapLinkField' },
          },
          hooks: { afterRead: [pickupMapLink] },
        },
      ],
    },
    {
      name: 'contactTools',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: {
          Field: {
            path: '/components/admin/CustomerContactField#CustomerContactField',
            clientProps: { kind: 'booking' },
          },
        },
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      options: BOOKING_STATUSES.map((s) => ({ label: BOOKING_STATUS_LABELS[s], value: s })),
      admin: {
        position: 'sidebar',
        description:
          'Pending → Contacted → Confirmed → Completed (or Cancelled). Only mark Confirmed after speaking to the customer.',
        components: { Cell: '/components/admin/cells#StatusCell' },
      },
    },
    {
      name: 'source',
      type: 'select',
      defaultValue: 'website',
      options: BOOKING_SOURCES.map((s) => ({ label: s, value: s })),
      admin: { position: 'sidebar', description: 'Where this request came from.' },
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      label: 'Internal notes',
      admin: { position: 'sidebar', description: 'Only visible to admins.' },
    },
  ],
  timestamps: true,
}
