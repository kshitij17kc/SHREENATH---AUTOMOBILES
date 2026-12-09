import type { CollectionConfig } from 'payload'

import { adminOrVisible, isAdmin } from '../access'
import { revalidateHooks } from '../hooks/revalidate'
import { SERVICE_ICON_NAMES } from '../lib/constants'
import { REF_CODE_REGEX, slugify } from '../lib/validation/patterns'

export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: 'Service', plural: 'Services' },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['refCode', 'title', 'order', 'visible', 'updatedAt'],
    listSearchableFields: ['title', 'refCode', 'slug'],
    description:
      'Services shown as job cards on the website. Each service also gets its own page at /services/<slug>.',
  },
  defaultSort: 'order',
  access: {
    read: adminOrVisible,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: {
    ...revalidateHooks,
    beforeValidate: [
      ({ data }) => {
        if (data && !data.slug && typeof data.title === 'string') {
          data.slug = slugify(data.title)
        }
        return data
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'title', type: 'text', required: true, admin: { width: '60%' } },
        {
          name: 'refCode',
          type: 'text',
          required: true,
          unique: true,
          label: 'Job card ref code',
          admin: { width: '40%', description: 'Shown on the job card, e.g. SA-03.' },
          validate: (value: string | null | undefined) =>
            !value || REF_CODE_REGEX.test(value) ? true : 'Use the format SA-01, SA-02 …',
        },
      ],
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'URL part, e.g. "denting-and-painting". Generated from the title if left empty. Changing it changes the page URL.',
      },
      validate: (value: string | null | undefined) =>
        !value || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
          ? true
          : 'Lowercase letters, numbers and dashes only.',
    },
    {
      name: 'shortDescription',
      type: 'text',
      required: true,
      maxLength: 140,
      admin: { description: 'One line shown on the job card (max 140 characters).' },
    },
    {
      name: 'longDescription',
      type: 'textarea',
      required: true,
      admin: {
        description:
          'Shown on the service page. Separate paragraphs with a blank line. Write for car owners, not search engines.',
        rows: 8,
      },
    },
    {
      name: 'includedItems',
      type: 'array',
      label: "What's included (homepage)",
      maxRows: 3,
      admin: {
        description:
          'Up to 3 short points shown in the homepage service selector, e.g. "Engine oil and filter change". Keep each under ~45 characters. No promises you cannot keep.',
      },
      fields: [{ name: 'text', type: 'text', required: true, maxLength: 60 }],
    },
    {
      name: 'highlights',
      type: 'array',
      label: 'Service page details',
      admin: { description: 'Longer list of what the service covers, shown on the service page.' },
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'icon',
          type: 'select',
          label: 'Icon',
          required: true,
          defaultValue: 'Wrench',
          options: SERVICE_ICON_NAMES.map((n) => ({ label: n, value: n })),
          admin: { width: '50%' },
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '50%', description: 'Optional photo for the service page.' },
        },
      ],
    },
    {
      name: 'seo',
      type: 'group',
      label: 'SEO (optional)',
      admin: {
        description:
          'Leave empty to use "<Title> in Ranchi | Shreenath Automobiles" and the short description.',
      },
      fields: [
        { name: 'metaTitle', type: 'text', maxLength: 70 },
        { name: 'metaDescription', type: 'textarea', maxLength: 170 },
      ],
    },
    {
      name: 'order',
      type: 'number',
      required: true,
      defaultValue: 100,
      admin: { position: 'sidebar', description: 'Lower numbers appear first.' },
    },
    {
      name: 'visible',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Untick to hide this service from the website.' },
    },
  ],
}
