import { useState, useCallback } from 'react'

const available = typeof window !== 'undefined' && 'speechSynthesis' in window

export function useTTS() {
  const [speaking, setSpeaking] = useState(false)

  const speak = useCallback((text: string, lang?: string) => {
    if (!available) return
    window.speechSynthesis.cancel()
    const utt = new SpeechSynthesisUtterance(text)
    if (lang) utt.lang = lang
    utt.onstart = () => setSpeaking(true)
    utt.onend = () => setSpeaking(false)
    utt.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(utt)
  }, [])

  const stop = useCallback(() => {
    if (!available) return
    window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [])

  return { speak, stop, speaking, available }
}
