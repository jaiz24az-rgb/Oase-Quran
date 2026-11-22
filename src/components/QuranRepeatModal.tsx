import React, { useState, useEffect, useMemo } from 'react';
import {
  Repeat,
  Infinity as InfinityIcon,
  X,
  Play,
  BookOpen,
  Hash,
  Layers,
  Check,
  RotateCcw,
} from 'lucide-react';
import { SURAH_LIST } from '../data/quranData';
import { QuranSurah } from '../types';
import { SurahSearchSelect } from './SurahSearchSelect';

export type RepeatTargetType = 'per_ayah' | 'ayah_range' | 'surah';

export interface QuranRepeatConfig {
  targetType: RepeatTargetType;
  repeatTimes: number | 'infinite'; // 1 = normal (no repeat), 2 = 2x, N = custom, 'infinite' = continuous loop
  surahNumber: number;
  startAyah: number;
  endAyah: number;
}

interface QuranRepeatModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeSurah: QuranSurah;
  currentPlayingAyah: number | null;
  config: QuranRepeatConfig;
  onApplyConfig: (newConfig: QuranRepeatConfig, startPlaybackNow: boolean) => void;
}

export const QuranRepeatModal: React.FC<QuranRepeatModalProps> = ({
  isOpen,
  onClose,
  activeSurah,
  currentPlayingAyah,
  config,
  onApplyConfig,
}) => {
  const [targetType, setTargetType] = useState<RepeatTargetType>(config.targetType);
  const [repeatTimes, setRepeatTimes] = useState<number | 'infinite'>(config.repeatTimes);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(
    typeof config.repeatTimes === 'number' && config.repeatTimes !== 1 && config.repeatTimes !== 2
  );
  const [customCountInput, setCustomCountInput] = useState<string>(
    typeof config.repeatTimes === 'number' && config.repeatTimes > 2
      ? String(config.repeatTimes)
      : '5'
  );
  const [targetSurahNumber, setTargetSurahNumber] = useState<number>(
    config.surahNumber || activeSurah.number
  );
  const [isSingleAyahOnly, setIsSingleAyahOnly] = useState<boolean>(
    config.startAyah === config.endAyah
  );
  const [startAyah, setStartAyah] = useState<number>(config.startAyah || 1);
  const [endAyah, setEndAyah] = useState<number>(config.endAyah || 1);

  const selectedModalSurah = useMemo(
    () => SURAH_LIST.find((s) => s.number === targetSurahNumber) || activeSurah,
    [targetSurahNumber, activeSurah]
  );

  // Sync local draft state whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setTargetType(config.targetType);
      setRepeatTimes(config.repeatTimes);
      const customActive =
        typeof config.repeatTimes === 'number' &&
        config.repeatTimes !== 1 &&
        config.repeatTimes !== 2;
      setIsCustomMode(customActive);
      setCustomCountInput(
        typeof config.repeatTimes === 'number' && config.repeatTimes > 2
          ? String(config.repeatTimes)
          : '5'
      );
      const surahNum =
        config.targetType === 'per_ayah' ? activeSurah.number : config.surahNumber || activeSurah.number;
      setTargetSurahNumber(surahNum);
      const sObj = SURAH_LIST.find((s) => s.number === surahNum) || activeSurah;
      const defaultStart = Math.max(1, Math.min(sObj.numberOfAyahs, config.startAyah || currentPlayingAyah || 1));
      const defaultEnd = Math.max(defaultStart, Math.min(sObj.numberOfAyahs, config.endAyah || defaultStart));
      setStartAyah(defaultStart);
      setEndAyah(defaultEnd);
      setIsSingleAyahOnly(defaultStart === defaultEnd);
    }
  }, [isOpen, config, activeSurah, currentPlayingAyah]);

  if (!isOpen) return null;

  const handleSelectSurahInModal = (newSurahNumber: number) => {
    setTargetSurahNumber(newSurahNumber);
    const s = SURAH_LIST.find((item) => item.number === newSurahNumber);
    if (s) {
      if (targetType === 'surah') {
        setStartAyah(1);
        setEndAyah(s.numberOfAyahs);
      } else {
        setStartAyah(1);
        setEndAyah(isSingleAyahOnly ? 1 : Math.min(5, s.numberOfAyahs));
      }
    }
  };

  const handleSelectRepeatMode = (mode: '1x' | '2x' | 'custom' | 'infinite') => {
    if (mode === '1x') {
      setIsCustomMode(false);
      setRepeatTimes(1);
    } else if (mode === '2x') {
      setIsCustomMode(false);
      setRepeatTimes(2);
    } else if (mode === 'infinite') {
      setIsCustomMode(false);
      setRepeatTimes('infinite');
    } else {
      setIsCustomMode(true);
      const parsed = Math.max(2, Math.min(999, parseInt(customCountInput, 10) || 5));
      setCustomCountInput(String(parsed));
      setRepeatTimes(parsed);
    }
  };

  const handleCustomInputChange = (val: string) => {
    setCustomCountInput(val);
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed) && parsed >= 1) {
      setRepeatTimes(Math.min(999, parsed));
    }
  };

  const buildFinalConfig = (): QuranRepeatConfig => {
    const effectiveRepeatTimes =
      isCustomMode
        ? Math.max(1, Math.min(999, parseInt(customCountInput, 10) || 5))
        : repeatTimes;

    const maxAyah = selectedModalSurah.numberOfAyahs;
    const clampedStart = Math.max(1, Math.min(maxAyah, Number(startAyah) || 1));
    const clampedEnd =
      targetType === 'surah'
        ? maxAyah
        : isSingleAyahOnly
        ? clampedStart
        : Math.max(clampedStart, Math.min(maxAyah, Number(endAyah) || clampedStart));

    return {
      targetType,
      repeatTimes: effectiveRepeatTimes,
      surahNumber: targetType === 'per_ayah' ? activeSurah.number : selectedModalSurah.number,
      startAyah: targetType === 'surah' ? 1 : clampedStart,
      endAyah: clampedEnd,
    };
  };

  const finalPreview = buildFinalConfig();

  const repeatLabelText =
    finalPreview.repeatTimes === 'infinite'
      ? 'terus-menerus tanpa henti (∞)'
      : finalPreview.repeatTimes === 1
      ? '1x (normal, tanpa pengulangan)'
      : `${finalPreview.repeatTimes}x pengulangan`;

  const getSummaryDescription = () => {
    if (finalPreview.targetType === 'per_ayah') {
      return `Setiap ayat yang diputar pada QS. ${activeSurah.englishName} akan dibaca ${repeatLabelText}, lalu otomatis lanjut ke ayat berikutnya.`;
    }
    if (finalPreview.targetType === 'ayah_range') {
      if (finalPreview.startAyah === finalPreview.endAyah) {
        return `Khusus QS. ${selectedModalSurah.englishName} Ayat ${finalPreview.startAyah} akan diputar ${repeatLabelText}.`;
      }
      return `QS. ${selectedModalSurah.englishName} Ayat ${finalPreview.startAyah} s/d ${finalPreview.endAyah} akan diputar berurutan lalu diulang ${repeatLabelText}.`;
    }
    return `Satu surat penuh QS. ${selectedModalSurah.englishName} (Ayat 1 s/d ${selectedModalSurah.numberOfAyahs}) akan diputar ${repeatLabelText}.`;
  };

  const handleResetNormal = () => {
    onApplyConfig(
      {
        targetType: 'per_ayah',
        repeatTimes: 1,
        surahNumber: activeSurah.number,
        startAyah: 1,
        endAyah: activeSurah.numberOfAyahs,
      },
      false
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between gap-3 bg-emerald-50/70 dark:bg-emerald-950/40">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Repeat className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Pengulangan Bacaan Al-Qur'an
              </h3>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                Atur pengulangan 1x, 2x, custom, atau terusan per surat / per ayat
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 scrollbar-thin">
          {/* Step 1: Jumlah Pengulangan */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[11px] font-black flex items-center justify-center">
                1
              </span>
              <span>Pilih Jumlah Pengulangan</span>
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handleSelectRepeatMode('1x')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                  !isCustomMode && repeatTimes === 1
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                }`}
              >
                <span className="text-sm font-black">1x</span>
                <span className={`text-[10px] font-normal ${!isCustomMode && repeatTimes === 1 ? 'text-emerald-100' : 'text-slate-400'}`}>
                  Normal
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectRepeatMode('2x')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                  !isCustomMode && repeatTimes === 2
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                }`}
              >
                <span className="text-sm font-black">2x</span>
                <span className={`text-[10px] font-normal ${!isCustomMode && repeatTimes === 2 ? 'text-emerald-100' : 'text-slate-400'}`}>
                  Ulang 2 Kali
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectRepeatMode('custom')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                  isCustomMode
                    ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                }`}
              >
                <span className="text-sm font-black">
                  {isCustomMode ? `${customCountInput || 5}x` : 'Custom'}
                </span>
                <span className={`text-[10px] font-normal ${isCustomMode ? 'text-slate-900' : 'text-slate-400'}`}>
                  Atur Angka
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectRepeatMode('infinite')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                  !isCustomMode && repeatTimes === 'infinite'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                }`}
              >
                <span className="text-sm font-black flex items-center gap-1">
                  <InfinityIcon className="w-4 h-4" />
                </span>
                <span className={`text-[10px] font-normal ${!isCustomMode && repeatTimes === 'infinite' ? 'text-indigo-100' : 'text-slate-400'}`}>
                  Terusan
                </span>
              </button>
            </div>

            {/* Custom Count Input Section */}
            {isCustomMode && (
              <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2 animate-in fade-in duration-150">
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="custom-repeat-input" className="text-xs font-bold text-amber-950 dark:text-amber-200">
                    Jumlah Pengulangan Custom:
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="custom-repeat-input"
                      type="number"
                      min={1}
                      max={999}
                      inputMode="numeric"
                      value={customCountInput}
                      onChange={(e) => handleCustomInputChange(e.target.value)}
                      className="w-20 px-2.5 py-1.5 text-center text-sm font-mono font-black rounded-lg border-2 border-amber-400 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                    />
                    <span className="text-xs font-bold text-amber-900 dark:text-amber-300">kali</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-amber-800 dark:text-amber-400 font-semibold">Cepat:</span>
                  {[3, 5, 7, 10, 20, 40].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleCustomInputChange(String(num))}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold cursor-pointer transition-colors ${
                        Number(customCountInput) === num
                          ? 'bg-amber-600 text-white'
                          : 'bg-white dark:bg-slate-800 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-700 hover:bg-amber-100'
                      }`}
                    >
                      {num}x
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Target Pengulangan (Pilih Surat atau Pilih Ayat) */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[11px] font-black flex items-center justify-center">
                2
              </span>
              <span>Target Yang Diulang (Surat / Ayat)</span>
            </label>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setTargetType('per_ayah')}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                  targetType === 'per_ayah'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 ring-1 ring-emerald-500'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Layers className={`w-4 h-4 ${targetType === 'per_ayah' ? 'text-emerald-600' : 'text-slate-400'}`} />
                  {targetType === 'per_ayah' && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Tiap Ayat</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                  Ulangi ayat per ayat berurutan
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTargetType('ayah_range')}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                  targetType === 'ayah_range'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 ring-1 ring-emerald-500'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Hash className={`w-4 h-4 ${targetType === 'ayah_range' ? 'text-emerald-600' : 'text-slate-400'}`} />
                  {targetType === 'ayah_range' && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Pilih Ayat</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                  1 ayat atau rentang ayat
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTargetType('surah')}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                  targetType === 'surah'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 ring-1 ring-emerald-500'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <BookOpen className={`w-4 h-4 ${targetType === 'surah' ? 'text-emerald-600' : 'text-slate-400'}`} />
                  {targetType === 'surah' && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Pilih Surat</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                  Ulangi 1 surat penuh
                </div>
              </button>
            </div>

            {/* Config for Pilih Ayat or Pilih Surat */}
            {(targetType === 'ayah_range' || targetType === 'surah') && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3 animate-in fade-in duration-150">
                {/* Surah Selector */}
                <SurahSearchSelect
                  label="Pilih Surat (Ketik Nama / Nomor Surat):"
                  value={selectedModalSurah.number}
                  onChange={handleSelectSurahInModal}
                  size="md"
                />

                {/* Ayah Range Selector if targetType === 'ayah_range' */}
                {targetType === 'ayah_range' && (
                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        Mode Ayat (Total {selectedModalSurah.numberOfAyahs} ayat):
                      </span>
                      <div className="inline-flex rounded-lg bg-slate-200 dark:bg-slate-800 p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => {
                            setIsSingleAyahOnly(true);
                            setEndAyah(startAyah);
                          }}
                          className={`px-2.5 py-1 rounded-md font-bold transition-colors cursor-pointer ${
                            isSingleAyahOnly
                              ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-2xs'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          1 Ayat Saja
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsSingleAyahOnly(false);
                            if (endAyah <= startAyah) {
                              setEndAyah(Math.min(selectedModalSurah.numberOfAyahs, startAyah + 4));
                            }
                          }}
                          className={`px-2.5 py-1 rounded-md font-bold transition-colors cursor-pointer ${
                            !isSingleAyahOnly
                              ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-2xs'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          Rentang Ayat
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          {isSingleAyahOnly ? 'Nomor Ayat:' : 'Dari Ayat:'}
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={selectedModalSurah.numberOfAyahs}
                          inputMode="numeric"
                          value={startAyah}
                          onChange={(e) => {
                            const val = Math.max(
                              1,
                              Math.min(selectedModalSurah.numberOfAyahs, parseInt(e.target.value, 10) || 1)
                            );
                            setStartAyah(val);
                            if (isSingleAyahOnly || val > endAyah) {
                              setEndAyah(val);
                            }
                          }}
                          className="w-full px-3 py-2 text-sm font-mono font-bold rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>

                      {!isSingleAyahOnly && (
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Sampai Ayat:
                          </label>
                          <input
                            type="number"
                            min={startAyah}
                            max={selectedModalSurah.numberOfAyahs}
                            inputMode="numeric"
                            value={endAyah}
                            onChange={(e) => {
                              const val = Math.max(
                                startAyah,
                                Math.min(selectedModalSurah.numberOfAyahs, parseInt(e.target.value, 10) || startAyah)
                              );
                              setEndAyah(val);
                            }}
                            className="w-full px-3 py-2 text-sm font-mono font-bold rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      )}
                    </div>

                    {currentPlayingAyah && selectedModalSurah.number === activeSurah.number && (
                      <button
                        type="button"
                        onClick={() => {
                          setStartAyah(currentPlayingAyah);
                          if (isSingleAyahOnly) setEndAyah(currentPlayingAyah);
                          else setEndAyah(Math.max(currentPlayingAyah, endAyah));
                        }}
                        className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                      >
                        • Gunakan ayat yang sedang aktif (Ayat {currentPlayingAyah})
                      </button>
                    )}
                  </div>
                )}

                {targetType === 'surah' && (
                  <div className="text-[11px] text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-2 rounded-lg border border-emerald-200 dark:border-emerald-800">
                    Memutar lengkap <strong>Ayat 1 s/d {selectedModalSurah.numberOfAyahs}</strong> pada QS.{' '}
                    <strong>{selectedModalSurah.englishName}</strong>.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Summary Box */}
          <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
            <span className="font-bold block mb-0.5">Ringkasan Pengulangan:</span>
            {getSummaryDescription()}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-3.5 border-t border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleResetNormal}
            className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-1 cursor-pointer transition-colors"
            title="Kembalikan ke mode normal 1x"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset 1x</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onApplyConfig(buildFinalConfig(), false);
                onClose();
              }}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer transition-colors"
            >
              Simpan
            </button>

            <button
              type="button"
              onClick={() => {
                onApplyConfig(buildFinalConfig(), true);
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Mulai Baca Berulang</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
