import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI Studio',
  description: 'Interface conversacional de IA + estúdio de gravação de aulas',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="bg-surface-0 text-gray-200 antialiased h-screen overflow-hidden">
        {children}
      </body>
    </html>
  )
}
