import React, { createContext, useContext, useState, useEffect } from 'react'

export type KeyMode = 'demo' | 'enhanced' | 'remember' | 'saved'

type KeyContextShape = {
  mode: KeyMode
  sessionKey?: string | null
  rememberedKeyPresent: boolean
  savedKeyPresent: boolean
  setMode: (m: KeyMode) => void
  setSessionKey: (k?: string | null) => void
  rememberKey: (k: string | null) => void
}

const KeyContext = createContext<KeyContextShape | undefined>(undefined)

export const KeyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<KeyMode>('demo')
  const [sessionKey, setSessionKey] = useState<string | null>(null)
  const [rememberedKeyPresent, setRememberedKeyPresent] = useState(false)
  const [savedKeyPresent, setSavedKeyPresent] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    // SSR-safe localStorage read - only after mount
    if (!mounted) return
    try {
      const k = localStorage.getItem('cerebras_api_key')
      setRememberedKeyPresent(!!k)
    } catch (e) {
      // ignore
    }
  }, [mounted])

  // handle storage events from other tabs
  useEffect(() => {
    if (!mounted) return
    const h = (e: StorageEvent) => {
      if (e.key === 'cerebras_api_key') {
        setRememberedKeyPresent(!!e.newValue)
      }
    }
    window.addEventListener('storage', h)
    return () => window.removeEventListener('storage', h)
  }, [mounted])

  const rememberKey = (k: string | null) => {
    if (!mounted) return
    if (k) {
      localStorage.setItem('cerebras_api_key', k)
      setRememberedKeyPresent(true)
    } else {
      localStorage.removeItem('cerebras_api_key')
      setRememberedKeyPresent(false)
    }
  }

  // wrapper to allow optional parameter as declared in type
  const setSessionKeyWrapper = (k?: string | null) => setSessionKey(k ?? null)

  return (
    <KeyContext.Provider value={{ mode, sessionKey, rememberedKeyPresent, savedKeyPresent, setMode, setSessionKey: setSessionKeyWrapper, rememberKey }}>
      {children}
    </KeyContext.Provider>
  )
}

export function useKey() {
  const ctx = useContext(KeyContext)
  if (!ctx) throw new Error('useKey must be used within KeyProvider')
  return ctx
}
