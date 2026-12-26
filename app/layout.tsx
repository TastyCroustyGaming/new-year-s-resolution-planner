import type { Metadata, Viewport } from 'next'
import { Geist, Instrument_Serif } from 'next/font/google'
import './globals.css'
import { PrivacyAnalytics } from '@/components/analytics'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-instrument' })

export const metadata: Metadata = {
  title: 'Vizion — Planificateur de résolutions',
  description: "Transformez vos résolutions du Nouvel An en habitudes concrètes. Un espace calme, assisté par l'IA.",
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
}

// The site is light unless dark was chosen here. Runs before the first paint to avoid a flash.
const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem('vizion:theme')}catch(e){}document.documentElement.classList.add(t==='dark'?'dark':'light')})()`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" className={`${geist.variable} ${serif.variable} bg-white`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <PrivacyAnalytics />}
      </body>
    </html>
  )
}
