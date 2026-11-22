import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  X,
  Compass,
  ArrowRight,
  Sparkles,
  BookOpen,
  Hash,
  ChevronRight,
} from 'lucide-react';
import { QuranSurah } from '../types';
import { SURAH_THEMATIC_POINTS, SurahThematicPoint } from '../data/surahThematicPoints';

interface AyahJumpModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSurah: QuranSurah;
  onJumpToAyah: (ayahNumber: number) => void;
  currentActiveAyah?: number | null;
}

export const AyahJumpModal: React.FC<AyahJumpModalProps> = ({
  isOpen,
  onClose,
  selectedSurah,
  onJumpToAyah,
  currentActiveAyah = 1,
}) => {
  const [targetAyah, setTargetAyah] = useState<number | string>(currentActiveAyah || 1);
  const [searchFilter, setSearchFilter] = useState<string>('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const totalAyahs = selectedSurah.numberOfAyahs;
  const thematicPoints: SurahThematicPoint[] = SURAH_THEMATIC_POINTS[selectedSurah.number] || [];

  useEffect(() => {
    if (isOpen) {
      setTargetAyah(currentActiveAyah || 1);
      setSearchFilter('');
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select();
        }
      }, 50);
    }
  }, [isOpen, currentActiveAyah]);

  if (!isOpen) return null;

  const handleConfirmJump = (ayahNum: number) => {
    const valid = Math.max(1, Math.min(totalAyahs, Math.floor(ayahNum)));
    onJumpToAyah(valid);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(targetAyah);
    if (!isNaN(num) && num >= 1) {
      handleConfirmJump(num);
    }
  };

  // Generate step jumps for fast navigation (e.g. 1, 10, 20, 30... or 1, 25, 50, 75...)
  const stepInterval = totalAyahs > 150 ? 25 : totalAyahs > 50 ? 10 : 5;
  const stepJumps: number[] = [1];
  for (let i = stepInterval; i < totalAyahs; i += stepInterval) {
    stepJumps.push(i);
  }
  if (!stepJumps.includes(totalAyahs)) {
    stepJumps.push(totalAyahs);
  }

  // Filter thematic points by search
  const filteredPoints = thematicPoints.filter((pt) => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    return (
      pt.title.toLowerCase().includes(q) ||
      pt.description.toLowerCase().includes(q) ||
      String(pt.ayahNumber).includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-md w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between gap-3 bg-emerald-50/50 dark:bg-emerald-950/40">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
              {selectedSurah.number}
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>Cari & Lompat ke No. Ayat</span>
              </h3>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                QS. {selectedSurah.englishName} • Total {totalAyahs} Ayat
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Input Section */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 space-y-3 bg-white dark:bg-slate-800">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                <label htmlFor="ayah-number-input">Masukkan Nomor Ayat (1 - {totalAyahs}):</label>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 text-xs">
                  {selectedSurah.englishName} : {targetAyah || 1}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Hash className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="ayah-number-input"
                    ref={inputRef}
                    type="number"
                    min={1}
                    max={totalAyahs}
                    inputMode="numeric"
                    value={targetAyah}
                    onChange={(e) => setTargetAyah(e.target.value)}
                    placeholder={`1 s/d ${totalAyahs}`}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border-2 border-emerald-500 rounded-xl text-base font-bold text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!targetAyah || Number(targetAyah) < 1 || Number(targetAyah) > totalAyahs}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-40 cursor-pointer shrink-0"
                >
                  <span>Lompat</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Range Slider for fast scrubbing */}
            <div className="space-y-1 pt-1">
              <input
                type="range"
                min={1}
                max={totalAyahs}
                value={Number(targetAyah) || 1}
                onChange={(e) => setTargetAyah(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Ayat 1</span>
                <span>Tengah ({Math.round(totalAyahs / 2)})</span>
                <span>Akhir ({totalAyahs})</span>
              </div>
            </div>
          </form>

          {/* Quick Step Buttons */}
          <div className="space-y-1 pt-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Lompat Cepat per Interval:
            </span>
            <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none text-[11px]">
              {stepJumps.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleConfirmJump(num)}
                  className={`px-2 py-0.5 rounded-md font-mono font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    Number(targetAyah) === num
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 hover:bg-emerald-100 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {num === 1 ? 'Ayat 1' : num === totalAyahs ? `Akhir (${num})` : `Ayat ${num}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Thematic Points List for this Surah */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70 dark:bg-slate-850/50">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Poin & Ayat Penting di QS. {selectedSurah.englishName}:</span>
            </div>
            {thematicPoints.length > 3 && (
              <span className="text-[10px] text-slate-400">
                {thematicPoints.length} Poin
              </span>
            )}
          </div>

          {thematicPoints.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">
              Gunakan kolom di atas untuk melompat langsung ke nomor ayat yang diinginkan (1 - {totalAyahs}).
            </div>
          ) : (
            <div className="space-y-2">
              {filteredPoints.map((pt, idx) => (
                <div
                  key={idx}
                  onClick={() => handleConfirmJump(pt.ayahNumber)}
                  className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-600 shadow-2xs transition-all cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[10px] font-mono">
                          Ayat {pt.ayahNumber}{pt.ayahEnd ? ` - ${pt.ayahEnd}` : ''}
                        </span>
                        <h4 className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-emerald-600 transition-colors">
                          {pt.title}
                        </h4>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug line-clamp-2">
                        {pt.description}
                      </p>
                    </div>

                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-between text-xs">
          <span className="text-[11px] text-slate-400">
            Layar akan otomatis mengarahkan ke ayat yang dipilih
          </span>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium text-xs cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
