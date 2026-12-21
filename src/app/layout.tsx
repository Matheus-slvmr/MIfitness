import React from 'react'
import type { Metadata } from 'next'
import './styles.css'

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  ),
  title: 'MI Fitness | Moda fitness feminina',
  description:
    'Moda fitness feminina para todos os seus movimentos. Escolha suas peças, monte sua sacola e faça seu pedido pelo WhatsApp.',
  icons: {
    icon: '/editorial/logo.jpeg',
  },
  openGraph: {
    title: 'MI Fitness | Moda fitness feminina',
    description:
      'Moda fitness feminina para todos os seus movimentos. Escolha suas peças e faça seu pedido pelo WhatsApp.',
    images: ['/editorial/campanha.jpeg'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-ivory text-ink antialiased">
        {children}
      </body>
    </html>
  )
}
