'use client'

import { useLayoutEffect } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { applyTheme, THEME_STORAGE_KEY } from '@/lib/theme'

export function ThemeToggle() {
  // React's dev-mode remount resets the class on <html>; this restores it.
  useLayoutEffect(applyTheme, [])

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark')
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light')
    } catch {}
  }

  return (
    <Button variant="ghost" size="icon" aria-label="Toggle dark mode" onClick={toggleTheme}>
      <Moon aria-hidden="true" className="dark:hidden" />
      <Sun aria-hidden="true" className="hidden dark:block" />
    </Button>
  )
}
