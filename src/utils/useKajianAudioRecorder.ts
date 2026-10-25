import { useState, useRef, useEffect, useCallback } from 'react';

export interface RecorderState {
  isRecording: boolean;
  isPaused: boolean;
  durationSeconds: number;
  formattedDuration: string;
  volumeLevel: number; // 0 - 100 for live waveform visualization
  audioBlob: Blob | null;
  audioUrl: string | null;
  error: string | null;
}

export function formatAudioSeconds(sec: number): string {
  const total = Math.floor(sec);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function useKajianAudioRecorder() {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [durationSeconds, setDurationSeconds] = useState<number>(0);
  const [volumeLevel, setVolumeLevel] = useState<number>(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startTimeRef = useRef<number>(0);
  const accumulatedTimeRef = useRef<number>(0);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopTracks();
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, []);

  const stopTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const updateVolumeAnalysis = () => {
    if (!analyserRef.current || !isRecording || isPaused) {
      setVolumeLevel(0);
      return;
    }

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i];
    }
    const avg = sum / dataArray.length;
    // Normalize to 0-100 scale with a boost for quiet speech in mosques/classrooms
    const normalized = Math.min(100, Math.round((avg / 128) * 100 * 1.5));
    setVolumeLevel(normalized);

    animFrameRef.current = requestAnimationFrame(updateVolumeAnalysis);
  };

  const startRecording = useCallback(async () => {
    setError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Perekam audio tidak didukung oleh browser Anda.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      // Setup audio analyzer for responsive live waveform
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioContextRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          analyserRef.current = analyser;
        }
      } catch (e) {
        console.warn('AudioContext visualization setup failed, recording will still work', e);
      }

      // Check supported MIME types
      let mimeType = 'audio/webm';
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        mimeType = 'audio/webm;codecs=opus';
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        mimeType = 'audio/mp4';
      } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
        mimeType = 'audio/ogg;codecs=opus';
      }

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(250); // Emit chunk every 250ms for reliable streaming buffer
      setIsRecording(true);
      setIsPaused(false);
      setDurationSeconds(0);
      accumulatedTimeRef.current = 0;
      startTimeRef.current = Date.now();

      // Start ticker
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = window.setInterval(() => {
        const now = Date.now();
        const delta = Math.floor((now - startTimeRef.current) / 1000) + accumulatedTimeRef.current;
        setDurationSeconds(delta);
      }, 500);

      // Start volume analysis
      updateVolumeAnalysis();
    } catch (err: any) {
      console.error('Failed to start recording:', err);
      let msg = 'Gagal mengakses mikrofon.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        msg = 'Izin mikrofon ditolak. Mohon izinkan mikrofon di pengaturan browser untuk merekam pengajian.';
      } else if (err.name === 'NotFoundError') {
        msg = 'Perangkat mikrofon tidak ditemukan di perangkat Anda.';
      }
      setError(msg);
      setIsRecording(false);
      stopTracks();
    }
  }, []);

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording && !isPaused) {
      if (mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.pause();
      }
      setIsPaused(true);
      accumulatedTimeRef.current = durationSeconds;
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      setVolumeLevel(0);
    }
  }, [isRecording, isPaused, durationSeconds]);

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording && isPaused) {
      if (mediaRecorderRef.current.state === 'paused') {
        mediaRecorderRef.current.resume();
      }
      setIsPaused(false);
      startTimeRef.current = Date.now();

      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = window.setInterval(() => {
        const now = Date.now();
        const delta = Math.floor((now - startTimeRef.current) / 1000) + accumulatedTimeRef.current;
        setDurationSeconds(delta);
      }, 500);

      updateVolumeAnalysis();
    }
  }, [isRecording, isPaused]);

  const stopRecording = useCallback((): Promise<{ blob: Blob; url: string; duration: number } | null> => {
    return new Promise((resolve) => {
      if (!mediaRecorderRef.current || !isRecording) {
        resolve(null);
        return;
      }

      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      setVolumeLevel(0);

      const finalDuration = durationSeconds;

      mediaRecorderRef.current.onstop = () => {
        const mimeType = mediaRecorderRef.current?.mimeType || 'audio/webm';
        const finalBlob = new Blob(audioChunksRef.current, { type: mimeType });
        const finalUrl = URL.createObjectURL(finalBlob);

        setAudioBlob(finalBlob);
        setAudioUrl(finalUrl);
        setIsRecording(false);
        setIsPaused(false);
        stopTracks();

        resolve({
          blob: finalBlob,
          url: finalUrl,
          duration: finalDuration,
        });
      };

      if (mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      } else {
        setIsRecording(false);
        setIsPaused(false);
        stopTracks();
        resolve(null);
      }
    });
  }, [isRecording, durationSeconds]);

  const cancelRecording = useCallback(() => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    audioChunksRef.current = [];
    setIsRecording(false);
    setIsPaused(false);
    setDurationSeconds(0);
    setVolumeLevel(0);
    stopTracks();
  }, []);

  const loadAudioFile = useCallback((file: File): Promise<{ blob: Blob; url: string; duration: number }> => {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const audio = new Audio(url);

      audio.onloadedmetadata = () => {
        const duration = Math.round(audio.duration || 0);
        setAudioBlob(file);
        setAudioUrl(url);
        setDurationSeconds(duration);
        resolve({
          blob: file,
          url,
          duration,
        });
      };

      audio.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Gagal memuat file audio'));
      };
    });
  }, []);

  const resetAudio = useCallback(() => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioBlob(null);
    setAudioUrl(null);
    setDurationSeconds(0);
    setError(null);
  }, [audioUrl]);

  return {
    isRecording,
    isPaused,
    durationSeconds,
    formattedDuration: formatAudioSeconds(durationSeconds),
    volumeLevel,
    audioBlob,
    audioUrl,
    error,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    cancelRecording,
    loadAudioFile,
    resetAudio,
    setAudioUrl,
    setDurationSeconds,
  };
}
