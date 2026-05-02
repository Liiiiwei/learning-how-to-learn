import { useState, useRef, useCallback, useEffect } from "react";

/**
 * 使用 Web Audio API 取得麥克風即時音量（0~1）
 * 與 SpeechRecognition 獨立運作，用來確認麥克風有收到聲音
 */
export function useAudioLevel() {
  const [level, setLevel] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const contextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);

  const poll = useCallback(() => {
    if (!analyserRef.current) return;
    const data = new Uint8Array(analyserRef.current.fftSize);
    analyserRef.current.getByteTimeDomainData(data);

    // 計算 RMS 音量
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      const v = (data[i] - 128) / 128;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / data.length);
    // 放大到 0~1 範圍，clamp
    setLevel(Math.min(1, rms * 4));

    rafRef.current = requestAnimationFrame(poll);
  }, []);

  const start = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      contextRef.current = ctx;
      analyserRef.current = analyser;
      streamRef.current = stream;
      setIsActive(true);

      rafRef.current = requestAnimationFrame(poll);
    } catch (err) {
      console.error("無法取得麥克風權限：", err);
    }
  }, [poll]);

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    contextRef.current?.close();
    contextRef.current = null;
    analyserRef.current = null;
    streamRef.current = null;
    setLevel(0);
    setIsActive(false);
  }, []);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      contextRef.current?.close();
    };
  }, []);

  return { level, isActive, start, stop };
}
