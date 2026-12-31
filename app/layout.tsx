import type { Metadata } from 'next'
import Link from 'next/link'
import { Link2 } from 'lucide-react'
import { ClerkProvider, Show, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import { Geist, Geist_Mono } from 'next/font/google'
import { Suspense } from 'react'
import { ThemeProvider } from '@/components/theme-provider'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Linklift — Make every link count',
  description:
    'Turn long URLs into clean, shareable links and keep track of how they’re doing with Linklift.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <ClerkProvider>
            <header className="border-b border-border/70 bg-background/90">
              <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
                <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <Link2 aria-hidden="true" className="size-[18px]" />
                  </span>
                  Linklift
                </Link>
                <nav aria-label="Main navigation" className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
                  <Link href="#features" className="transition-colors hover:text-foreground">
                    Features
                  </Link>
                  <Link href="#how-it-works" className="transition-colors hover:text-foreground">
                    How it works
                  </Link>
                </nav>
                <div className="flex items-center gap-2">
                  <ThemeToggle />
                  <Suspense fallback={<div className="h-9 w-28" />}>
                    <Show when="signed-out">
                      <SignInButton mode="modal">
                        <Button variant="ghost" size="sm">
                          Log in
                        </Button>
                      </SignInButton>
                      <SignUpButton mode="modal">
                        <Button size="sm" className="rounded-full px-4">
                          Get started
                        </Button>
                      </SignUpButton>
                    </Show>
                    <Show when="signed-in">
                      <UserButton />
                    </Show>
                  </Suspense>
                </div>
              </div>
            </header>
            {children}
          </ClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}