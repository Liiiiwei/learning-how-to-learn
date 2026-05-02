import { useState, useRef, useCallback, useEffect } from "react";

interface TranscriptEntry {
  text: string;
  timestamp: number;
}

// 停頓多久後自動觸發（毫秒）
const PAUSE_THRESHOLD = 3000;
// buffer 最少要幾個字才觸發
const MIN_CHARS = 20;

export function useSpeechRecognition(onPause?: () => void) {
  const [isListening, setIsListening] = useState(false);
  const [currentText, setCurrentText] = useState("");
  const entriesRef = useRef<TranscriptEntry[]>([]);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const pauseTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const onPauseRef = useRef(onPause);
  onPauseRef.current = onPause;

  const resetPauseTimer = useCallback(() => {
    clearTimeout(pauseTimerRef.current);
    pauseTimerRef.current = setTimeout(() => {
      const totalChars = entriesRef.current.map((e) => e.text).join("").length;
      if (totalChars >= MIN_CHARS && onPauseRef.current) {
        onPauseRef.current();
      }
    }, PAUSE_THRESHOLD);
  }, []);

  const startListening = useCallback(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error("此瀏覽器不支援 Web Speech API");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "zh-TW";

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          const text = result[0].transcript.trim();
          if (text) {
            entriesRef.current.push({ text, timestamp: Date.now() });
            // 每次有新的定稿文字，重設停頓計時器
            resetPauseTimer();
          }
        } else {
          interim += result[0].transcript;
        }
      }
      setCurrentText(interim);
    };

    recognition.onerror = (event) => {
      console.error("語音辨識錯誤：", event.error);
      if (event.error !== "no-speech") {
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      if (recognitionRef.current) {
        try {
          recognition.start();
        } catch {
          // 忽略重複啟動的錯誤
        }
      }
    };

    recognition.start();
    recognitionRef.current = recognition;
    setIsListening(true);
  }, [resetPauseTimer]);

  const stopListening = useCallback(() => {
    clearTimeout(pauseTimerRef.current);
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
      recognitionRef.current = null;
      setIsListening(false);
    }
  }, []);

  const getBufferedTranscript = useCallback(() => {
    clearTimeout(pauseTimerRef.current);
    const text = entriesRef.current.map((e) => e.text).join(" ");
    entriesRef.current = [];
    return text;
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(pauseTimerRef.current);
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      }
    };
  }, []);

  return {
    isListening,
    currentText,
    startListening,
    stopListening,
    getBufferedTranscript,
  };
}
