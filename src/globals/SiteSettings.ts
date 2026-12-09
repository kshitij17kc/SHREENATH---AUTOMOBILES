import type { GlobalConfig, TextFieldSingleValidation } from 'payload'

import { anyone, isAdmin } from '../access'
import { revalidateGlobalAfterChange } from '../hooks/revalidate'
import { DAYS_OF_WEEK, NOT_SET_NOTE } from '../lib/constants'
import { INDIAN_MOBILE_REGEX } from '../lib/validation/patterns'

const httpsUrl: TextFieldSingleValidation = (value) =>
  !value || /^https:\/\/[^\s]+$/.test(value) ? true : 'Must be a full link starting with https://'

const time24h: TextFieldSingleValidation = (value) =>
  !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
    ? true
    : 'Use 24-hour HH:MM, e.g. 09:30 or 18:00'

const mobile: TextFieldSingleValidation = (value) =>
  !value || INDIAN_MOBILE_REGEX.test(value) ? true : '10-digit mobile number without +91'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: {
    group: 'Settings',
    description:
      'Business details used across the whole website, in Google structured data and in WhatsApp links.',
  },
  access: {
    read: anyone,
    update: isAdmin,
  },
  hooks: {
    afterChange: [revalidateGlobalAfterChange],
  },
  fields: [
    {
      name: 'launchChecklist',
      type: 'ui',
      admin: {
        components: {
          Field: '/components/admin/LaunchChecklist#LaunchChecklist',
        },
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Business',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'businessName',
                  type: 'text',
                  required: true,
                  defaultValue: 'Shreenath Automobiles',
                  admin: { width: '50%' },
                },
                {
                  name: 'shortDescription',
                  type: 'text',
                  required: true,
                  admin: {
                    width: '50%',
                    description: 'One line used in the footer and as a fallback description.',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'tagline', type: 'text', required: true, admin: { width: '50%' } },
                {
                  name: 'taglineHindi',
                  type: 'text',
                  label: 'Tagline (Hindi)',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'phonePrimary',
                  type: 'text',
                  required: true,
                  label: 'Primary phone',
                  validate: mobile,
                  admin: { width: '33%' },
                },
                {
                  name: 'phoneSecondary',
                  type: 'text',
                  label: 'Second phone',
                  validate: mobile,
                  admin: { width: '33%' },
                },
                {
                  name: 'whatsappNumber',
                  type: 'text',
                  required: true,
                  label: 'WhatsApp number',
                  admin: {
                    width: '34%',
                    description: 'With country code, digits only, e.g. 919031770186.',
                  },
                  validate: (value: string | null | undefined) =>
                    value && /^91[6-9]\d{9}$/.test(value)
                      ? true
                      : 'Format: 91 followed by the 10-digit number.',
                },
              ],
            },
            { name: 'email', type: 'email', required: true },
            {
              name: 'address',
              type: 'group',
              admin: {
                description:
                  'Keep this identical to your Google Business Profile, Justdial and social pages.',
              },
              fields: [
                { name: 'streetAddress', type: 'text', required: true, label: 'Street / landmark' },
                {
                  type: 'row',
                  fields: [
                    { name: 'locality', type: 'text', required: true, admin: { width: '33%' } },
                    { name: 'city', type: 'text', required: true, admin: { width: '33%' } },
                    { name: 'state', type: 'text', required: true, admin: { width: '34%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'postalCode',
                      type: 'text',
                      label: 'PIN code',
                      admin: { width: '50%', description: NOT_SET_NOTE },
                      validate: (value: string | null | undefined) =>
                        !value || /^\d{6}$/.test(value) ? true : '6-digit PIN code',
                    },
                    {
                      name: 'country',
                      type: 'text',
                      required: true,
                      defaultValue: 'India',
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'pickupAvailable',
                  type: 'checkbox',
                  label: 'Pickup service available',
                  defaultValue: true,
                  admin: {
                    width: '50%',
                    description:
                      'Shows "Pickup & Drop" in the hero, Why Choose Us, Contact page, footer and Google structured data. Untick to hide it everywhere.',
                  },
                },
                {
                  name: 'pickupDetails',
                  type: 'text',
                  label: 'Pickup details (optional)',
                  maxLength: 80,
                  admin: {
                    width: '50%',
                    condition: (data) => Boolean(data?.pickupAvailable),
                    description:
                      'Only add what is true, e.g. "Within Ranchi city" or "Charges depend on distance". Leave empty to show just "Pickup & Drop Available".',
                  },
                },
              ],
            },
          ],
        },
        {
          label: 'Opening hours',
          fields: [
            {
              name: 'openingHours',
              type: 'array',
              labels: { singular: 'Time slot', plural: 'Opening hours' },
              admin: {
                description: `${NOT_SET_NOTE} Add one row per group of days with the same hours, e.g. Monday–Saturday 09:00–19:00.`,
              },
              fields: [
                {
                  name: 'days',
                  type: 'select',
                  hasMany: true,
                  required: true,
                  options: DAYS_OF_WEEK.map((d) => ({ label: d.label, value: d.value })),
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'opens',
                      type: 'text',
                      required: true,
                      validate: time24h,
                      admin: { width: '50%', placeholder: '09:00' },
                    },
                    {
                      name: 'closes',
                      type: 'text',
                      required: true,
                      validate: time24h,
                      admin: { width: '50%', placeholder: '19:00' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'hoursNote',
              type: 'text',
              label: 'Hours note',
              admin: { description: 'Optional, e.g. "Closed on major festivals."' },
            },
          ],
        },
        {
          label: 'Location',
          fields: [
            {
              name: 'mapEmbedUrl',
              type: 'text',
              label: 'Google Maps embed URL',
              validate: httpsUrl,
              admin: {
                description: `${NOT_SET_NOTE} Google Maps → Share → Embed a map → copy only the src="…" link (starts with https://www.google.com/maps/embed).`,
              },
            },
            {
              name: 'directionsUrl',
              type: 'text',
              label: 'Directions URL',
              validate: httpsUrl,
              admin: { description: `${NOT_SET_NOTE} Google Maps → Share → Copy link.` },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'latitude',
                  type: 'number',
                  min: -90,
                  max: 90,
                  admin: {
                    width: '50%',
                    step: 0.000001,
                    description: `${NOT_SET_NOTE} e.g. 23.3xxxxx`,
                  },
                },
                {
                  name: 'longitude',
                  type: 'number',
                  min: -180,
                  max: 180,
                  admin: { width: '50%', step: 0.000001, description: 'e.g. 85.3xxxxx' },
                },
              ],
            },
          ],
        },
        {
          label: 'Google & social',
          fields: [
            {
              name: 'googleBusinessProfileUrl',
              type: 'text',
              label: 'Google Business Profile URL',
              validate: httpsUrl,
              admin: { description: NOT_SET_NOTE },
            },
            {
              name: 'googleReviewUrl',
              type: 'text',
              label: 'Google review URL',
              validate: httpsUrl,
              admin: {
                description: `${NOT_SET_NOTE} The "Ask for reviews" link from your Google Business Profile. The review button stays hidden while empty.`,
              },
            },
            {
              name: 'social',
              type: 'group',
              label: 'Social links',
              admin: { description: NOT_SET_NOTE },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'facebook', type: 'text', validate: httpsUrl, admin: { width: '50%' } },
                    {
                      name: 'instagram',
                      type: 'text',
                      validate: httpsUrl,
                      admin: { width: '50%' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'youtube', type: 'text', validate: httpsUrl, admin: { width: '50%' } },
                    {
                      name: 'justdial',
                      type: 'text',
                      label: 'Justdial',
                      validate: httpsUrl,
                      admin: { width: '50%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'SEO & tracking',
          fields: [
            {
              name: 'siteUrl',
              type: 'text',
              label: 'Production domain',
              admin: {
                description: `${NOT_SET_NOTE} Full domain without a trailing slash, e.g. https://shreenathautomobiles.in. Used for canonical URLs, sitemap and structured data. Falls back to NEXT_PUBLIC_SITE_URL.`,
              },
              validate: (value: string | null | undefined) =>
                !value || /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(value)
                  ? true
                  : 'e.g. https://example.in (no trailing slash)',
            },
            {
              name: 'defaultMetaDescription',
              type: 'textarea',
              maxLength: 170,
              admin: { description: 'Fallback meta description for pages without their own.' },
            },
            {
              name: 'ogImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Social share image (optional)',
              admin: {
                description:
                  'Leave empty to use the automatically generated branded image. Ideal size 1200 × 630.',
              },
            },
            {
              name: 'googleSiteVerification',
              type: 'text',
              label: 'Search Console verification code',
              admin: {
                description: `${NOT_SET_NOTE} Only the content="…" value of the HTML tag method.`,
              },
            },
            {
              name: 'analyticsId',
              type: 'text',
              label: 'Google Analytics 4 measurement ID',
              admin: {
                description: `${NOT_SET_NOTE} e.g. G-XXXXXXXXXX. Analytics and the cookie banner only load when this is set.`,
              },
              validate: (value: string | null | undefined) =>
                !value || /^G-[A-Z0-9]{4,12}$/.test(value) ? true : 'Format: G-XXXXXXXXXX',
            },
          ],
        },
      ],
    },
  ],
}
