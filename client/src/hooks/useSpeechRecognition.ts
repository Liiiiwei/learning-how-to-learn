import { useState, useRef, useCallback, useEffect } from 'react'

interface TranscriptEntry {
  text: string
  timestamp: number
}

const BUFFER_DURATION = 60000 // 60 秒

export function getTranscriptBuffer(entries: TranscriptEntry[], duration: number): string {
  const cutoff = Date.now() - duration
  return entries
    .filter((e) => e.timestamp >= cutoff)
    .map((e) => e.text)
    .join(' ')
}

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false)
  const [currentText, setCurrentText] = useState('')
  const entriesRef = useRef<TranscriptEntry[]>([])
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  const startListening = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      console.error('此瀏覽器不支援 Web Speech API')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'zh-TW'

    recognition.onresult = (event) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          const text = result[0].transcript.trim()
          if (text) {
            entriesRef.current.push({ text, timestamp: Date.now() })
            const cutoff = Date.now() - BUFFER_DURATION
            entriesRef.current = entriesRef.current.filter((e) => e.timestamp >= cutoff)
          }
        } else {
          interim += result[0].transcript
        }
      }
      setCurrentText(interim)
    }

    recognition.onerror = (event) => {
      console.error('語音辨識錯誤：', event.error)
      if (event.error !== 'no-speech') {
        setIsListening(false)
      }
    }

    recognition.onend = () => {
      if (recognitionRef.current) {
        try {
          recognition.start()
        } catch {
          // 忽略重複啟動的錯誤
        }
      }
    }

    recognition.start()
    recognitionRef.current = recognition
    setIsListening(true)
  }, [])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null
      recognitionRef.current.stop()
      recognitionRef.current = null
      setIsListening(false)
    }
  }, [])

  const getBufferedTranscript = useCallback(() => {
    return getTranscriptBuffer(entriesRef.current, BUFFER_DURATION)
  }, [])

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onend = null
        recognitionRef.current.stop()
      }
    }
  }, [])

  return {
    isListening,
    currentText,
    startListening,
    stopListening,
    getBufferedTranscript,
  }
}
