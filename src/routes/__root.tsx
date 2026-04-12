import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import appCss from '../styles.css?url'

import type { QueryClient } from '@tanstack/react-query'
import { Toaster } from '@/components/ui/sonner'
import { ThemeProvider } from 'next-themes'
import { authMiddleware } from '@/server/functions/auth'
import { Analytics } from '@vercel/analytics/react'
interface MyRouterContext {
  queryClient: QueryClient
}

const scripts: React.DetailedHTMLProps<
  React.ScriptHTMLAttributes<HTMLScriptElement>,
  HTMLScriptElement
>[] = []

if (import.meta.env.VITE_INSTRUMENTATION_SCRIPT_SRC) {
  scripts.push({
    src: import.meta.env.VITE_INSTRUMENTATION_SCRIPT_SRC,
    type: 'module',
  })
}

// Google AdSense — must be present for Google to verify the site
scripts.push({
  src: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7229649791586904',
  async: true,
  crossOrigin: 'anonymous' as const,
})

const APP_URL = 'https://zenithcryptoai.in'

// JSON-LD structured data — WebSite + FinancialService
const jsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${APP_URL}/#website`,
      name: 'Zenith Crypto AI',
      url: APP_URL,
      description:
        'Professional-grade crypto & forex trading signals with AI analysis, real-time paper trading, and Telegram alerts.',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${APP_URL}/?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'FinancialService',
      '@id': `${APP_URL}/#organization`,
      name: 'Zenith Crypto AI',
      url: APP_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${APP_URL}/favicon.svg`,
      },
      description:
        'AI-powered buy/sell signals for crypto futures, options, forex & gold. 70-80% win rate strategies. Real-time Telegram alerts.',
      serviceType: 'Trading Signals & Market Analysis',
      areaServed: 'Worldwide',
      sameAs: [
        'https://twitter.com/ZenithCryptoAI',
        'https://t.me/ZenithCryptoAI',
      ],
      contactPoint: {
        '@type': 'ContactPoint',
        email: 'support@zenithcryptoai.in',
        contactType: 'customer support',
        availableLanguage: 'English',
      },
    },
  ],
})

export const Route = createRootRouteWithContext<MyRouterContext>()({
  loader: async () => {
    const { currentUser } = await authMiddleware()
    return { currentUser }
  },
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      {
        title: 'Zenith Crypto AI — AI-Powered Crypto & Forex Trading Signals',
      },
      {
        name: 'description',
        content:
          'Professional-grade buy/sell signals for crypto futures, options, forex & gold. Powered by Gemini AI. 70-80% win rate strategies. Real-time Telegram alerts. Paper trading with live prices.',
      },
      {
        name: 'keywords',
        content:
          'crypto trading signals, bitcoin signals, BTC trading, ETH signals, crypto futures, options trading, bull spread, bear spread, hedging, forex signals, gold signals, silver signals, AI trading, Telegram crypto signals, paper trading, Binance, cryptocurrency, trading strategies, crypto alerts, XAU USD signals, EUR USD signals, zenithcryptoai',
      },
      { name: 'author', content: 'Zenith Crypto AI' },
      {
        name: 'robots',
        content:
          'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      },
      { name: 'language', content: 'en' },
      { name: 'theme-color', content: '#0A0F1C' },
      { name: 'msapplication-TileColor', content: '#0A0F1C' },
      { name: 'application-name', content: 'Zenith Crypto AI' },
      // AdSense account verification — REQUIRED for Google AdSense
      {
        name: 'google-adsense-account',
        content: 'ca-pub-7229649791586904',
      },
      // Open Graph
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: `${APP_URL}/` },
      {
        property: 'og:title',
        content: 'Zenith Crypto AI — AI-Powered Crypto & Forex Trading Signals',
      },
      {
        property: 'og:description',
        content:
          'Professional AI trading signals for crypto futures, options & forex. 70-80% win rate. Real-time Telegram alerts. Practice with live prices. Lifetime access from $1.',
      },
      {
        property: 'og:image',
        content: `${APP_URL}/og-image.png`,
      },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      {
        property: 'og:image:alt',
        content: 'Zenith Crypto AI Trading Signals Platform',
      },
      { property: 'og:site_name', content: 'Zenith Crypto AI' },
      { property: 'og:locale', content: 'en_US' },
      // Twitter / X Card
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:site', content: '@ZenithCryptoAI' },
      { name: 'twitter:creator', content: '@ZenithCryptoAI' },
      {
        name: 'twitter:title',
        content: 'Zenith Crypto AI — AI-Powered Crypto & Forex Signals',
      },
      {
        name: 'twitter:description',
        content:
          'Get professional crypto & forex signals powered by Gemini AI. Futures, options, spreads, hedging. Practice with real prices. Lifetime access from $1.',
      },
      {
        name: 'twitter:image',
        content: `${APP_URL}/og-image.png`,
      },
    ],
    links: [
      { rel: 'canonical', href: `${APP_URL}/` },
      { rel: 'manifest', href: '/manifest.json' },
      {
        rel: 'preconnect',
        href: 'https://fonts.googleapis.com',
      },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap',
      },
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      { rel: 'shortcut icon', href: '/favicon.ico' },
      { rel: 'apple-touch-icon', href: '/favicon.svg' },
    ],
    scripts: [
      ...scripts,
      // JSON-LD structured data
      {
        type: 'application/ld+json',
        children: jsonLd,
      },
    ],
  }),

  shellComponent: RootDocument,
})

import { useEffect } from 'react'
import { initRevenueCat } from '@/lib/revenuecat'
import { useRouterState } from '@tanstack/react-router'

import { ProPaywall } from '@/components/shared/ProPaywall'

function RootDocument({ children }: { children: React.ReactNode }) {
  const routerState = useRouterState()
  // @ts-ignore - currentUser is attached by the loader
  const currentUser = routerState.context?.currentUser

  useEffect(() => {
    // Initialize RC with the user ID if logged in
    initRevenueCat(currentUser?.$id)
  }, [currentUser?.$id])

  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
          <ProPaywall />
          <Toaster />
          <Analytics />
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  )
}
