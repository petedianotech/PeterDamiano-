import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#090A0C',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://peterdamiano.vercel.app'),
  title: {
    default: 'Peter Damiano (Petediano) — Software & Hardware Builder',
    template: '%s | Peter Damiano (Petediano)'
  },
  description: 'Portfolio of Peter Damiano (Petediano) from Mulanje, Malawi. Creator of Scrolfed, EducateMW, SoundBox, and Automatic Flood Alert hardware systems.',
  keywords: [
    'Peter Damiano',
    'Petediano',
    'petediano',
    'pete.diano',
    'Peter Leo Damiano',
    'Scrolfed',
    'Scrolfed App Malawi',
    'PayChangu Creator Platform',
    'Software Developer Malawi',
    'Mulanje Malawi Developer',
    'Automatic Flood Alert System',
    'EducateMW Malawi',
    'SoundBox Kotlin C++',
    'AI Tact',
    'Oto Creator',
    'Next.js Developer Africa',
    'Kotlin Android Developer',
    'Flutter Developer Malawi',
    'IoT Electronics Builder Malawi'
  ],
  authors: [{ name: 'Peter Damiano (Petediano)', url: 'https://peterdamiano.vercel.app' }],
  creator: 'Peter Damiano',
  publisher: 'Peter Damiano',
  category: 'technology',
  alternates: {
    canonical: 'https://peterdamiano.vercel.app',
  },
  icons: {
    icon: 'https://i.ibb.co/BHt5LWsW/20260516-210805.jpg',
    apple: 'https://i.ibb.co/BHt5LWsW/20260516-210805.jpg',
    shortcut: 'https://i.ibb.co/BHt5LWsW/20260516-210805.jpg',
  },
  openGraph: {
    type: 'profile',
    firstName: 'Peter',
    lastName: 'Damiano',
    username: 'petediano',
    gender: 'male',
    locale: 'en_US',
    url: 'https://peterdamiano.vercel.app',
    title: 'Peter Damiano (Petediano) — Software & Hardware Builder',
    description: 'Portfolio of Peter Damiano (Petediano) from Mulanje, Malawi. Creator of Scrolfed (PayChangu creator platform), EducateMW, and IoT flood alert hardware.',
    siteName: 'Peter Damiano (Petediano)',
    images: [
      {
        url: 'https://i.ibb.co/dJjTT8Wj/Peterdamiano-image.jpg',
        width: 1200,
        height: 675,
        alt: 'Peter Damiano (Petediano) — Software Developer and Electronics Innovator in Mulanje, Malawi',
      },
      {
        url: '/assets/scrolfed-preview.png',
        width: 1200,
        height: 630,
        alt: 'Scrolfed — Creator-First Social Platform launched 29 November 2026',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Peter Damiano (Petediano) — Software & Hardware Builder',
    description: 'Creator of Scrolfed, EducateMW, SoundBox & Automatic Flood Alert System from Mulanje, Malawi.',
    creator: '@petediano',
    images: ['https://i.ibb.co/dJjTT8Wj/Peterdamiano-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': 'https://peterdamiano.vercel.app/#website',
      'url': 'https://peterdamiano.vercel.app',
      'name': 'Peter Damiano (Petediano) — Portfolio',
      'alternateName': ['Petediano', 'petediano', 'Peter Damiano Portfolio', 'pete.diano'],
      'description': 'Official portfolio of Peter Damiano (Petediano), software engineer, electronics hardware builder, and creator from Mulanje, Malawi.',
      'publisher': {
        '@id': 'https://peterdamiano.vercel.app/#person'
      },
      'inLanguage': 'en-US'
    },
    {
      '@type': 'ProfilePage',
      '@id': 'https://peterdamiano.vercel.app/#profilepage',
      'url': 'https://peterdamiano.vercel.app',
      'name': 'Peter Damiano (Petediano) — Software Developer & Electronics Innovator',
      'dateModified': '2026-12-07',
      'isPartOf': {
        '@id': 'https://peterdamiano.vercel.app/#website'
      },
      'mainEntity': {
        '@id': 'https://peterdamiano.vercel.app/#person'
      }
    },
    {
      '@type': 'Person',
      '@id': 'https://peterdamiano.vercel.app/#person',
      'name': 'Peter Damiano',
      'givenName': 'Peter',
      'familyName': 'Damiano',
      'additionalName': 'Leo',
      'alternateName': [
        'Petediano',
        'petediano',
        'pete.diano',
        'peterdamiano',
        'Peter Leo Damiano',
        'PetedianoTech'
      ],
      'url': 'https://peterdamiano.vercel.app',
      'image': 'https://i.ibb.co/dJjTT8Wj/Peterdamiano-image.jpg',
      'jobTitle': 'Full-Stack Software Engineer & Electronics Innovator',
      'hasOccupation': [
        {
          '@type': 'Occupation',
          'name': 'Full-Stack Web & Mobile Developer',
          'skills': 'Next.js, React, TypeScript, Kotlin, Flutter, C++, Python, Firebase'
        },
        {
          '@type': 'Occupation',
          'name': 'IoT & Community Hardware Builder',
          'skills': 'Water level sensors, Emergency sirens, SMS telemetry, Circuit design'
        }
      ],
      'description': 'Peter Damiano (Petediano) is a software engineer, electronics innovator, and creator from Mulanje, Malawi. He built Scrolfed, EducateMW, SoundBox, AI Tact, Oto Creator, and the 4-Way Automatic Flood Alert System.',
      'nationality': {
        '@type': 'Country',
        'name': 'Malawi'
      },
      'homeLocation': {
        '@type': 'Place',
        'name': 'Dzenje, Mulanje, Malawi'
      },
      'address': {
        '@type': 'PostalAddress',
        'addressLocality': 'Mulanje',
        'addressRegion': 'Southern Region',
        'addressCountry': 'MW'
      },
      'email': 'mailto:peterleodamiano@gmail.com',
      'telephone': '+265987066051',
      'sameAs': [
        'https://scrolfed.petedianotech.workers.dev',
        'https://scrolfed.com',
        'https://github.com/petedianotech',
        'https://youtube.com/@petediano',
        'https://www.tiktok.com/@petediano',
        'https://instagram.com/pete.diano',
        'https://x.com/petediano',
        'https://facebook.com/petediano',
        'https://t.me/petediano',
        'https://twitch.tv/petediano',
        'https://pinterest.com/petediano',
        'https://linkedin.com/in/petediano',
        'https://automatic-flood-alert-app.vercel.app/',
        'https://educatemw.vercel.app',
        'https://aitact.vercel.app',
        'https://otocreater.vercel.app',
        'https://oinone.vercel.app'
      ],
      'knowsAbout': [
        'Scrolfed',
        'PayChangu Creator Monetization',
        'Next.js',
        'React',
        'TypeScript',
        'Kotlin',
        'C++',
        'Flutter',
        'Python',
        'Firebase & Firestore',
        'IoT Water Sensors & Flood Early Warning Systems'
      ]
    },
    {
      '@type': 'SoftwareApplication',
      '@id': 'https://scrolfed.com/#software',
      'name': 'Scrolfed',
      'operatingSystem': 'Web, Android',
      'applicationCategory': 'SocialNetworkingApplication',
      'url': 'https://scrolfed.petedianotech.workers.dev',
      'downloadUrl': 'https://github.com/petedianotech/scrolfed/releases/latest/download/scrolfed.apk',
      'screenshot': 'https://peterdamiano.vercel.app/assets/scrolfed-preview.png',
      'author': {
        '@id': 'https://peterdamiano.vercel.app/#person'
      },
      'description': 'Creator-first social platform from Malawi supporting 9:16 Reels, 16:9 widescreen series, local communities, real-time chat, SHA-256 contact sync, and PayChangu MWK creator payouts.',
      'datePublished': '2026-11-29',
      'offers': {
        '@type': 'Offer',
        'price': '0',
        'priceCurrency': 'MWK'
      }
    },
    {
      '@type': 'ItemList',
      '@id': 'https://peterdamiano.vercel.app/#projects',
      'name': 'Featured Software & Hardware Projects by Peter Damiano',
      'itemListElement': [
        {
          '@type': 'ListItem',
          'position': 1,
          'item': {
            '@type': 'SoftwareApplication',
            'name': 'Scrolfed',
            'url': 'https://scrolfed.petedianotech.workers.dev',
            'applicationCategory': 'SocialNetworkingApplication',
            'operatingSystem': 'Web, Android'
          }
        },
        {
          '@type': 'ListItem',
          'position': 2,
          'item': {
            '@type': 'SoftwareApplication',
            'name': 'Automatic Flood Alert System',
            'url': 'https://automatic-flood-alert-app.vercel.app/',
            'applicationCategory': 'UtilitiesApplication',
            'operatingSystem': 'Web, Android, Embedded IoT'
          }
        },
        {
          '@type': 'ListItem',
          'position': 3,
          'item': {
            '@type': 'WebApplication',
            'name': 'EducateMW',
            'url': 'https://educatemw.vercel.app',
            'applicationCategory': 'EducationalApplication'
          }
        },
        {
          '@type': 'ListItem',
          'position': 4,
          'item': {
            '@type': 'WebApplication',
            'name': 'AI Tact',
            'url': 'https://aitact.vercel.app',
            'applicationCategory': 'BusinessApplication'
          }
        },
        {
          '@type': 'ListItem',
          'position': 5,
          'item': {
            '@type': 'WebApplication',
            'name': 'Oto Creator',
            'url': 'https://otocreater.vercel.app',
            'applicationCategory': 'BusinessApplication'
          }
        },
        {
          '@type': 'ListItem',
          'position': 6,
          'item': {
            '@type': 'MobileApplication',
            'name': 'SoundBox',
            'url': 'https://github.com/PetedianoTech',
            'applicationCategory': 'MultimediaApplication',
            'operatingSystem': 'Android'
          }
        }
      ]
    }
  ]
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${bricolage.variable} ${dmSans.variable} ${jetbrainsMono.variable} dark scroll-smooth`}>
      <head>
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs Platform Summary" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-[#090A0C] text-[#F4F4F6] font-sans antialiased selection:bg-[#F2B705]/30 selection:text-white" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
