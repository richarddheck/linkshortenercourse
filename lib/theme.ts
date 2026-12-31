export const THEME_STORAGE_KEY = 'theme'

// Serialized into an inline script, so it must not reference anything outside its own body.
export function applyTheme() {
  try {
    const stored = localStorage.getItem('theme')
    const isDark = stored
      ? stored === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches
    document.documentElement.classList.toggle('dark', isDark)
  } catch {}
}

export const themeScript = `(${applyTheme.toString()})()`
