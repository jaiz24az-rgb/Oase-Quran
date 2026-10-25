import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Clock,
  Pin,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { AudioTimestampMarker } from '../types';
import { formatAudioSeconds } from '../utils/useKajianAudioRecorder';

interface KajianAudioPlayerProps {
  audioBlob?: Blob | null;
  audioUrl?: string | null;
  audioMarkers?: AudioTimestampMarker[];
  onAddMarker?: (marker: AudioTimestampMarker) => void;
  onDeleteMarker?: (markerId: string) => void;
  onDeleteAudio?: () => void;
  onNavigateToVerse?: (surahNumber: number, ayahNumber: number) => void;
  title?: string;
  ustadz?: string;
}

export const KajianAudioPlayer: React.FC<KajianAudioPlayerProps> = ({
  audioBlob,
  audioUrl: initialAudioUrl,
  audioMarkers = [],
  onAddMarker,
  onDeleteMarker,
  onDeleteAudio,
  onNavigateToVerse,
  title,
  ustadz,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [showAddMarkerInput, setShowAddMarkerInput] = useState<boolean>(false);
  const [newMarkerLabel, setNewMarkerLabel] = useState<string>('');

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Manage Blob to object URL lifecycle
  useEffect(() => {
    let url: string | null = null;
    if (audioBlob) {
      url = URL.createObjectURL(audioBlob);
      setObjectUrl(url);
    } else if (initialAudioUrl) {
      setObjectUrl(initialAudioUrl);
    }

    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [audioBlob, initialAudioUrl]);

  const activeSrc = objectUrl || initialAudioUrl;

  const togglePlayPause = () => {
    if (!audioRef.current || !activeSrc) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((err) => {
        console.error('Audio play error:', err);
      });
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      if (audioRef.current.duration && !isNaN(audioRef.current.duration)) {
        setDuration(audioRef.current.duration);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current && !isNaN(audioRef.current.duration)) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const skipSeconds = (seconds: number) => {
    if (audioRef.current) {
      const newTime = Math.min(Math.max(audioRef.current.currentTime + seconds, 0), duration || 99999);
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const changeSpeed = () => {
    const speeds = [1, 1.25, 1.5, 1.75, 2];
    const currentIdx = speeds.indexOf(playbackRate);
    const nextSpeed = speeds[(currentIdx + 1) % speeds.length];
    setPlaybackRate(nextSpeed);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextSpeed;
    }
  };

  const seekToMarker = (markerSeconds: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = markerSeconds;
      setCurrentTime(markerSeconds);
      if (!isPlaying) {
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }
  };

  const handleSaveMarker = () => {
    if (!onAddMarker || !newMarkerLabel.trim()) return;
    const formatted = formatAudioSeconds(currentTime);
    const marker: AudioTimestampMarker = {
      id: `marker-${Date.now()}`,
      seconds: Math.floor(currentTime),
      formattedTime: formatted,
      label: newMarkerLabel.trim(),
    };
    onAddMarker(marker);
    setNewMarkerLabel('');
    setShowAddMarkerInput(false);
  };

  if (!activeSrc) {
    return null;
  }

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="bg-emerald-950 text-white rounded-2xl p-4 sm:p-5 shadow-lg border border-emerald-800/80 space-y-4">
      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        src={activeSrc}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
        preload="metadata"
      />

      {/* Header Info */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 truncate">
          <div className="w-9 h-9 rounded-xl bg-emerald-700/60 border border-emerald-500/40 flex items-center justify-center shrink-0">
            <Volume2 className="w-5 h-5 text-emerald-300" />
          </div>
          <div className="truncate">
            <h4 className="text-sm font-bold text-white truncate">
              {title || 'Rekaman Audio Kajian Pengajian'}
            </h4>
            <p className="text-xs text-emerald-300/80 truncate">
              {ustadz ? `Pemateri: ${ustadz}` : 'Audio Rekaman Kajian Terhubung'}
            </p>
          </div>
        </div>

        {/* Delete audio option */}
        {onDeleteAudio && (
          <button
            onClick={onDeleteAudio}
            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
            title="Hapus Rekaman Audio Ini"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Progress Bar & Seek */}
      <div className="space-y-1.5">
        <div className="relative flex items-center">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            aria-label="Seek progress audio rekaman kajian"
            className="w-full h-2 bg-emerald-900 rounded-lg appearance-none cursor-pointer accent-emerald-400 focus:outline-hidden"
          />
        </div>
        <div className="flex justify-between items-center text-[11px] font-mono text-emerald-300/80">
          <span>{formatAudioSeconds(currentTime)}</span>
          <span>{duration > 0 ? formatAudioSeconds(duration) : '--:--'}</span>
        </div>
      </div>

      {/* Controls Row */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Replay 10s */}
          <button
            onClick={() => skipSeconds(-10)}
            className="p-2 text-emerald-200 hover:text-white hover:bg-emerald-800/50 rounded-xl transition-colors cursor-pointer"
            title="Mundur 10 detik"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Primary Play/Pause */}
          <button
            onClick={togglePlayPause}
            className="w-11 h-11 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold flex items-center justify-center shadow-md transition-transform active:scale-95 cursor-pointer"
            title={isPlaying ? 'Jeda Audio' : 'Putar Audio'}
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>

          {/* Forward 10s */}
          <button
            onClick={() => skipSeconds(10)}
            className="p-2 text-emerald-200 hover:text-white hover:bg-emerald-800/50 rounded-xl transition-colors cursor-pointer"
            title="Maju 10 detik"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Speed Toggle */}
          <button
            onClick={changeSpeed}
            className="px-2.5 py-1 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-emerald-200 text-xs font-mono font-bold transition-colors cursor-pointer border border-emerald-700/60"
            title="Kecepatan Pemutaran Suara"
          >
            {playbackRate}x
          </button>

          {/* Mute Toggle */}
          <button
            onClick={() => {
              if (audioRef.current) {
                audioRef.current.muted = !isMuted;
                setIsMuted(!isMuted);
              }
            }}
            className="p-2 text-emerald-200 hover:text-white hover:bg-emerald-800/50 rounded-xl transition-colors cursor-pointer"
            title={isMuted ? 'Bunyikan Suara' : 'Bisukan Suara'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Add Timestamp Marker Button */}
          {onAddMarker && (
            <button
              onClick={() => setShowAddMarkerInput(!showAddMarkerInput)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-emerald-100 text-xs font-semibold border border-emerald-600/60 shadow-xs transition-colors cursor-pointer"
              title="Sematkan Penanda Waktu Audio ke Catatan"
            >
              <Pin className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Tandai Waktu</span>
              <span className="font-mono text-[11px] text-amber-300">({formatAudioSeconds(currentTime)})</span>
            </button>
          )}
        </div>
      </div>

      {/* Marker Input Form */}
      {showAddMarkerInput && (
        <div className="bg-emerald-900/90 rounded-xl p-3 border border-emerald-700/80 space-y-2 animate-in fade-in">
          <div className="flex items-center justify-between text-xs text-emerald-200 font-semibold">
            <span>Sematkan Poin Penting di Menit: <strong className="font-mono text-amber-300">{formatAudioSeconds(currentTime)}</strong></span>
            <button
              onClick={() => setShowAddMarkerInput(false)}
              className="text-slate-400 hover:text-white text-xs"
            >
              Batal
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newMarkerLabel}
              onChange={(e) => setNewMarkerLabel(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveMarker()}
              placeholder="Contoh: Pembahasan tafsir ayat 184..."
              className="flex-1 bg-emerald-950 border border-emerald-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-emerald-500 focus:outline-hidden focus:border-emerald-400"
              autoFocus
            />
            <button
              onClick={handleSaveMarker}
              disabled={!newMarkerLabel.trim()}
              className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs disabled:opacity-50 cursor-pointer"
            >
              Simpan Pin
            </button>
          </div>
        </div>
      )}

      {/* List of Timestamp Markers */}
      {audioMarkers && audioMarkers.length > 0 && (
        <div className="pt-2 border-t border-emerald-800/70 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
            <Clock className="w-3.5 h-3.5" />
            <span>Poin & Penanda Waktu Audio ({audioMarkers.length}):</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {audioMarkers.map((marker) => (
              <div
                key={marker.id}
                className="flex items-center gap-1.5 bg-emerald-900/80 hover:bg-emerald-850 border border-emerald-700/70 rounded-lg px-2.5 py-1 text-xs transition-colors group"
              >
                <button
                  onClick={() => seekToMarker(marker.seconds)}
                  className="flex items-center gap-1 text-amber-300 font-mono font-bold hover:underline cursor-pointer"
                  title={`Lompat ke ${marker.formattedTime}`}
                >
                  <Play className="w-2.5 h-2.5 fill-current" />
                  <span>{marker.formattedTime}</span>
                </button>
                <span className="text-emerald-100 max-w-[180px] sm:max-w-[240px] truncate">
                  {marker.label}
                </span>

                {/* If marker is linked to a verse */}
                {marker.ayahReference && onNavigateToVerse && (
                  <button
                    onClick={() => onNavigateToVerse(marker.ayahReference!.surahNumber, marker.ayahReference!.ayahNumber)}
                    className="p-0.5 text-emerald-400 hover:text-emerald-200 ml-0.5 cursor-pointer"
                    title={`Buka QS. ${marker.ayahReference.surahNumber}:${marker.ayahReference.ayahNumber} di Mushaf`}
                  >
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}

                {/* Delete marker */}
                {onDeleteMarker && (
                  <button
                    onClick={() => onDeleteMarker(marker.id)}
                    className="text-emerald-500 hover:text-rose-400 opacity-60 group-hover:opacity-100 transition-opacity ml-1 cursor-pointer"
                    title="Hapus penanda waktu ini"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
