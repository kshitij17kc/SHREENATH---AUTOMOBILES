import type { CollectionConfig } from 'payload'

import { adminOrVisible, isAdmin } from '../access'
import { revalidateHooks } from '../hooks/revalidate'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: { singular: 'Testimonial', plural: 'Testimonials' },
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'visible', 'updatedAt'],
    description:
      'Only add genuine reviews from real customers, ideally copied from your Google Business Profile with a link to the original. The website shows an empty state until at least one visible review exists.',
  },
  defaultSort: 'order',
  access: {
    read: adminOrVisible,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: revalidateHooks,
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 60, label: 'Customer name' },
    { name: 'text', type: 'textarea', required: true, maxLength: 800, label: 'Review text' },
    {
      name: 'sourceLink',
      type: 'text',
      label: 'Link to original review',
      admin: { description: 'e.g. the Google review link. Recommended so visitors can verify it.' },
      validate: (value: string | null | undefined) =>
        !value || /^https:\/\//.test(value) ? true : 'Must start with https://',
    },
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
    { name: 'visible', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
  ],
}
