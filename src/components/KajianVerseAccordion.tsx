import React, { useState, useEffect } from 'react';
import { BookOpen, ExternalLink, Volume2, ChevronDown, ChevronUp, Sparkles, VolumeX } from 'lucide-react';
import { KajianNoteVerseReference, QuranAyah } from '../types';
import { fetchSurahVerses } from '../data/quranData';
import { renderTajwidText } from '../utils/tajwidHighlighter';

interface KajianVerseAccordionProps {
  reference: KajianNoteVerseReference;
  onNavigateToQuran: (surahNumber: number, ayahNumber: number) => void;
  defaultExpanded?: boolean;
}

export const KajianVerseAccordion: React.FC<KajianVerseAccordionProps> = ({
  reference,
  onNavigateToQuran,
  defaultExpanded = true,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);
  const [verses, setVerses] = useState<QuranAyah[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [audioInstance, setAudioInstance] = useState<HTMLAudioElement | null>(null);

  const startAyah = reference.ayahStart;
  const endAyah = reference.ayahEnd && reference.ayahEnd >= reference.ayahStart ? reference.ayahEnd : reference.ayahStart;

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    fetchSurahVerses(reference.surahNumber).then((allVerses) => {
      if (isMounted) {
        const filtered = allVerses.filter(
          (v) => v.numberInSurah >= startAyah && v.numberInSurah <= endAyah
        );
        setVerses(filtered);
        setIsLoading(false);
      }
    }).catch(() => {
      if (isMounted) setIsLoading(false);
    });

    return () => {
      isMounted = false;
      if (audioInstance) {
        audioInstance.pause();
      }
    };
  }, [reference.surahNumber, startAyah, endAyah]);

  const toggleAyahAudio = (ayah: QuranAyah) => {
    if (playingAyah === ayah.numberInSurah && audioInstance) {
      audioInstance.pause();
      setPlayingAyah(null);
      return;
    }

    if (audioInstance) {
      audioInstance.pause();
    }

    // Audio URL fallback
    const sPad = String(reference.surahNumber).padStart(3, '0');
    const aPad = String(ayah.numberInSurah).padStart(3, '0');
    const audioUrl = ayah.audioUrl || `https://everyayah.com/data/Alafasy_128kbps/${sPad}${aPad}.mp3`;

    const newAudio = new Audio(audioUrl);
    newAudio.onended = () => {
      setPlayingAyah(null);
    };
    newAudio.onerror = () => {
      setPlayingAyah(null);
    };

    newAudio.play().then(() => {
      setAudioInstance(newAudio);
      setPlayingAyah(ayah.numberInSurah);
    }).catch(() => {
      setPlayingAyah(null);
    });
  };

  const verseRangeText = startAyah === endAyah ? `Ayat ${startAyah}` : `Ayat ${startAyah} - ${endAyah}`;

  return (
    <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/80 bg-white dark:bg-slate-800 overflow-hidden shadow-xs transition-all">
      {/* Header bar */}
      <div className="p-3 sm:p-4 bg-emerald-50/70 dark:bg-emerald-950/40 border-b border-emerald-100 dark:border-emerald-900/60 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
            {reference.surahNumber}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                QS. {reference.surahName}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 font-semibold">
                {verseRangeText}
              </span>
            </div>
            {reference.noteSnippet && (
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {reference.noteSnippet}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Quick jump to Mushaf */}
          <button
            onClick={() => onNavigateToQuran(reference.surahNumber, reference.ayahStart)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
            title="Buka Ayat Ini di Mushaf Digital Lengkap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Buka di Mushaf</span>
            <ExternalLink className="w-3 h-3 ml-0.5 opacity-80" />
          </button>

          {/* Toggle Accordion */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            title={isExpanded ? 'Sembunyikan Ayat' : 'Tampilkan Teks Ayat Lengkap'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Accordion Content: Verses Details */}
      {isExpanded && (
        <div className="p-3 sm:p-5 space-y-4 divide-y divide-slate-100 dark:divide-slate-700/60">
          {isLoading ? (
            <div className="py-6 text-center text-xs text-slate-400">
              <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              Memuat teks ayat Al-Qur'an...
            </div>
          ) : verses.length === 0 ? (
            <div className="py-4 text-center text-xs text-slate-400">
              Teks ayat siap dibuka melalui Mushaf digital.
            </div>
          ) : (
            verses.map((ayah) => {
              const isPlayingThis = playingAyah === ayah.numberInSurah;
              return (
                <div key={ayah.numberInSurah} className="pt-3 first:pt-0 space-y-2.5">
                  {/* Ayah Header & Audio Trigger */}
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold">
                      <span>Ayat {ayah.numberInSurah}</span>
                    </span>

                    <button
                      onClick={() => toggleAyahAudio(ayah)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                        isPlayingThis
                          ? 'bg-amber-400 text-slate-950 shadow-xs ring-1 ring-amber-300'
                          : 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                      }`}
                      title={isPlayingThis ? 'Hentikan Murottal' : 'Dengarkan Tilawah Ayat'}
                    >
                      {isPlayingThis ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" />
                          <span>Berhenti</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Dengar</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Arabic Text with Tajwid */}
                  <div
                    dir="rtl"
                    className="font-quran text-right text-2xl sm:text-3xl leading-loose tracking-wide text-slate-900 dark:text-slate-50 py-1"
                  >
                    {renderTajwidText(ayah.text)}
                  </div>

                  {/* Transliteration */}
                  {ayah.transliteration && (
                    <p className="text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 italic">
                      "{ayah.transliteration}"
                    </p>
                  )}

                  {/* Indonesian Translation */}
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    <strong>Artinya:</strong> {ayah.translation}
                  </p>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
