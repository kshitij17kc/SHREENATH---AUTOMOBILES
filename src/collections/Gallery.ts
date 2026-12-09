import type { CollectionConfig } from 'payload'

import { adminOrVisible, isAdmin } from '../access'
import { revalidateHooks } from '../hooks/revalidate'
import { GALLERY_CATEGORIES } from '../lib/constants'

export const Gallery: CollectionConfig = {
  slug: 'gallery',
  labels: { singular: 'Gallery item', plural: 'Gallery' },
  admin: {
    useAsTitle: 'altText',
    group: 'Content',
    defaultColumns: ['image', 'altText', 'category', 'order', 'visible'],
    description:
      'Real photos of the workshop and work done. For "Before & After", upload both photos.',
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
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: 'service-bays',
      options: GALLERY_CATEGORIES.map((c) => ({ label: c.label, value: c.value })),
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        condition: (data) => data?.category !== 'before-after',
        description: 'The photo to show in the gallery.',
      },
      validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
        siblingData?.category === 'before-after' || value ? true : 'Please upload an image.',
    },
    {
      type: 'row',
      admin: { condition: (data) => data?.category === 'before-after' },
      fields: [
        {
          name: 'beforeImage',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '50%' },
          validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
            siblingData?.category !== 'before-after' || value ? true : 'Upload the "before" photo.',
        },
        {
          name: 'afterImage',
          type: 'upload',
          relationTo: 'media',
          admin: { width: '50%' },
          validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
            siblingData?.category !== 'before-after' || value ? true : 'Upload the "after" photo.',
        },
      ],
    },
    {
      name: 'altText',
      type: 'text',
      required: true,
      label: 'Alt text',
      admin: {
        description:
          'Describe what the photo shows, e.g. "Front bumper of a Hyundai i20 after dent repair and repainting".',
      },
    },
    { name: 'caption', type: 'text', maxLength: 120 },
    {
      name: 'order',
      type: 'number',
      defaultValue: 100,
      admin: { position: 'sidebar', description: 'Lower numbers appear first.' },
    },
    {
      name: 'visible',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
  ],
}
