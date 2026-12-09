import { Inter, Noto_Sans_Devanagari, Saira } from 'next/font/google'

/** Site fonts, shared by the frontend layout and the global 404 page. */
export const saira = Saira({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-saira',
  display: 'swap',
})

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const devanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  variable: '--font-devanagari',
  display: 'swap',
  preload: false,
})

export const fontVariables = `${saira.variable} ${inter.variable} ${devanagari.variable}`
