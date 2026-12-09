import type { CollectionConfig } from 'payload'

import { adminOrVisible, isAdmin } from '../access'
import { revalidateHooks } from '../hooks/revalidate'

export const Brands: CollectionConfig = {
  slug: 'brands',
  labels: { singular: 'Brand', plural: 'Brands' },
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'order', 'visible'],
    description:
      'Car brands you service. Shown as styled text tiles. Only upload a logo if you have the right to use it; the website always shows the "not an authorised dealer" disclaimer.',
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
    { name: 'name', type: 'text', required: true, unique: true, maxLength: 40 },
    { name: 'logo', type: 'upload', relationTo: 'media', admin: { description: 'Optional.' } },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Highlight as a main focus brand (e.g. Maruti Suzuki).',
      },
    },
    { name: 'order', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
    { name: 'visible', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
  ],
}
