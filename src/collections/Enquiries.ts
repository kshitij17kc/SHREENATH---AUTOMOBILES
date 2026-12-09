import type { CollectionConfig } from 'payload'

import { isAdmin } from '../access'
import { ENQUIRY_STATUSES, ENQUIRY_STATUS_LABELS } from '../lib/constants'
import { INDIAN_MOBILE_REGEX } from '../lib/validation/patterns'

/** Contact-form enquiries. Created only via the website Server Action. */
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  admin: {
    useAsTitle: 'name',
    group: 'Workshop',
    defaultColumns: ['name', 'mobile', 'message', 'status', 'createdAt'],
    components: {
      beforeListTable: [
        { path: '/components/admin/ListTools#ListTools', clientProps: { collection: 'enquiries' } },
      ],
    },
    description: 'Messages from the contact form. Reply by phone or WhatsApp, then set the status.',
    listSearchableFields: ['name', 'mobile', 'email', 'message'],
  },
  defaultSort: '-createdAt',
  access: {
    create: isAdmin,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, maxLength: 80, admin: { width: '34%' } },
        {
          name: 'mobile',
          type: 'text',
          required: true,
          admin: { width: '33%' },
          validate: (value: string | null | undefined) =>
            value && INDIAN_MOBILE_REGEX.test(value)
              ? true
              : 'Enter a valid 10-digit Indian mobile number.',
        },
        { name: 'email', type: 'email', admin: { width: '33%', description: 'Optional.' } },
      ],
    },
    { name: 'message', type: 'textarea', required: true, maxLength: 2000 },
    {
      name: 'contactTools',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: {
          Field: {
            path: '/components/admin/CustomerContactField#CustomerContactField',
            clientProps: { kind: 'enquiry' },
          },
        },
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: ENQUIRY_STATUSES.map((s) => ({ label: ENQUIRY_STATUS_LABELS[s], value: s })),
      admin: { position: 'sidebar', components: { Cell: '/components/admin/cells#StatusCell' } },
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
