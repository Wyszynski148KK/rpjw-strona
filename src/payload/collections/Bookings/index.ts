import { isAdmin, isAdminOrEditor, nobody } from '@/payload/access'
import { confirmBookingEndpoint } from '@/payload/endpoints/bookings/confirmBooking'

import type { CollectionConfig } from 'payload'

const dateTimeAdmin = {
  pickerAppearance: 'dayAndTime',
  displayFormat: 'dd.MM.yyyy, HH:mm',
} as const

export const Bookings: CollectionConfig = {
  slug: 'bookings',
  labels: { singular: 'Rezerwacja', plural: 'Rezerwacje' },
  admin: {
    group: 'Klienci',
    useAsTitle: 'clientName',
    defaultColumns: ['startAt', 'clientName', 'meetingType', 'location', 'paymentStatus', 'status'],
    listSearchableFields: ['clientName', 'clientEmail', 'calUid'],
    components: {
      views: { list: { Component: '/components/admin/bookings/BookingsView#BookingsView' } },
    },
    description:
      'Spotkania zarezerwowane w Cal.com. Dane przychodzą automatycznie – w panelu można je przeglądać i zatwierdzać spotkania o statusie „Do zatwierdzenia”.',
  },
  endpoints: [confirmBookingEndpoint],
  defaultSort: '-startAt',
  access: {
    create: nobody,
    read: isAdminOrEditor,
    update: nobody,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'actions',
      type: 'ui',
      admin: {
        components: {
          Field: '/components/admin/BookingActions#BookingActions',
        },
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startAt',
          label: 'Termin – początek',
          type: 'date',
          required: true,
          index: true,
          admin: { width: '50%', date: dateTimeAdmin },
        },
        {
          name: 'endAt',
          label: 'Termin – koniec',
          type: 'date',
          admin: { width: '50%', date: dateTimeAdmin },
        },
      ],
    },
    { name: 'clientName', label: 'Klient – imię i nazwisko', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'clientEmail',
          label: 'Klient – e-mail',
          type: 'email',
          required: true,
          admin: { width: '50%' },
        },
        { name: 'clientPhone', label: 'Klient – telefon', type: 'text', admin: { width: '50%' } },
      ],
    },
    { name: 'description', label: 'Opis sprawy', type: 'textarea' },
    {
      type: 'row',
      fields: [
        {
          name: 'meetingType',
          label: 'Rodzaj spotkania',
          type: 'select',
          required: true,
          index: true,
          options: [
            { label: 'Online', value: 'online' },
            { label: 'W kancelarii', value: 'office' },
            { label: 'U klienta', value: 'client' },
            { label: 'Zewnętrzne', value: 'external' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'eventTypeSlug',
          label: 'Typ wydarzenia w Cal.com',
          type: 'text',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'location',
      label: 'Miejsce lub link Google Meet',
      type: 'text',
      admin: { description: 'Adres spotkania albo link do rozmowy online.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'paymentStatus',
          label: 'Płatność',
          type: 'select',
          required: true,
          defaultValue: 'pending',
          options: [
            { label: 'Opłacona', value: 'paid' },
            { label: 'Oczekuje', value: 'pending' },
            { label: 'Bez płatności', value: 'none' },
            { label: 'Zwrócona', value: 'refunded' },
          ],
          admin: { width: '50%' },
        },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          required: true,
          defaultValue: 'confirmed',
          index: true,
          options: [
            { label: 'Potwierdzone', value: 'confirmed' },
            { label: 'Do zatwierdzenia', value: 'pending' },
            { label: 'Anulowane', value: 'cancelled' },
            { label: 'Zmieniony termin', value: 'rescheduled' },
            { label: 'Odrzucone', value: 'rejected' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'calUid',
      label: 'Identyfikator rezerwacji w Cal.com (uid)',
      type: 'text',
      required: true,
      unique: true,
      admin: { position: 'sidebar' },
    },
  ],
}
