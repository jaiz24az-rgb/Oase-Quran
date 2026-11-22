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
  ListMusic,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Search,
  Sparkles,
} from 'lucide-react';
import { SURAH_LIST } from '../data/quranData';
import { QuranSurah } from '../types';
import { SurahSearchSelect } from './SurahSearchSelect';

export type RepeatTargetType = 'per_ayah' | 'ayah_range' | 'surah' | 'playlist';

export interface QuranPlaylistItem {
  id: string;
  surahNumber: number;
  startAyah: number;
  endAyah: number;
  type: 'surah' | 'ayah_range';
}

export interface QuranRepeatConfig {
  targetType: RepeatTargetType;
  repeatTimes: number | 'infinite'; // 1 = normal (no repeat), 2 = 2x, N = custom, 'infinite' = continuous loop
  surahNumber: number;
  startAyah: number;
  endAyah: number;
  playlistItems?: QuranPlaylistItem[];
}

interface QuranRepeatModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeSurah: QuranSurah;
  currentPlayingAyah: number | null;
  config: QuranRepeatConfig;
  initialTab?: RepeatTargetType;
  onApplyConfig: (newConfig: QuranRepeatConfig, startPlaybackNow: boolean) => void;
}

const makePlaylistItemId = (surahNumber: number, startAyah: number, endAyah: number, type: 'surah' | 'ayah_range') =>
  `${type}-${surahNumber}-${startAyah}-${endAyah}-${Math.random().toString(36).slice(2, 7)}`;

const QUICK_PLAYLIST_PRESETS: {
  id: string;
  label: string;
  desc: string;
  items: { surahNumber: number; startAyah: number; endAyah: number; type: 'surah' | 'ayah_range' }[];
}[] = [
  {
    id: 'harian',
    label: 'Surat Pilihan Harian',
    desc: 'Yasin, Ar-Rahman, Al-Waqi\'ah, Al-Mulk',
    items: [
      { surahNumber: 36, startAyah: 1, endAyah: 83, type: 'surah' },
      { surahNumber: 55, startAyah: 1, endAyah: 78, type: 'surah' },
      { surahNumber: 56, startAyah: 1, endAyah: 96, type: 'surah' },
      { surahNumber: 67, startAyah: 1, endAyah: 30, type: 'surah' },
    ],
  },
  {
    id: 'perlindungan',
    label: 'Ayat Kursi & 3 Qul',
    desc: 'Al-Baqarah:255, Al-Ikhlas, Al-Falaq, An-Nas',
    items: [
      { surahNumber: 2, startAyah: 255, endAyah: 255, type: 'ayah_range' },
      { surahNumber: 112, startAyah: 1, endAyah: 4, type: 'surah' },
      { surahNumber: 113, startAyah: 1, endAyah: 5, type: 'surah' },
      { surahNumber: 114, startAyah: 1, endAyah: 6, type: 'surah' },
    ],
  },
  {
    id: 'jumat',
    label: 'Amalan Jum\'at & Tidur',
    desc: 'Al-Kahf (1-10), Al-Mulk, Al-Baqarah (284-286)',
    items: [
      { surahNumber: 18, startAyah: 1, endAyah: 10, type: 'ayah_range' },
      { surahNumber: 67, startAyah: 1, endAyah: 30, type: 'surah' },
      { surahNumber: 2, startAyah: 284, endAyah: 286, type: 'ayah_range' },
    ],
  },
];

export const QuranRepeatModal: React.FC<QuranRepeatModalProps> = ({
  isOpen,
  onClose,
  activeSurah,
  currentPlayingAyah,
  config,
  initialTab,
  onApplyConfig,
}) => {
  const [targetType, setTargetType] = useState<RepeatTargetType>(initialTab || config.targetType);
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

  // Playlist / Multi-select state
  const [playlistItems, setPlaylistItems] = useState<QuranPlaylistItem[]>(
    config.playlistItems || []
  );
  const [builderSurahNumber, setBuilderSurahNumber] = useState<number>(activeSurah.number);
  const [builderMode, setBuilderMode] = useState<'surah' | 'ayah_range'>('surah');
  const [builderStartAyah, setBuilderStartAyah] = useState<number>(1);
  const [builderEndAyah, setBuilderEndAyah] = useState<number>(5);
  const [multiChecklistSearch, setMultiChecklistSearch] = useState<string>('');
  const [showChecklistPicker, setShowChecklistPicker] = useState<boolean>(false);

  const selectedModalSurah = useMemo(
    () => SURAH_LIST.find((s) => s.number === targetSurahNumber) || activeSurah,
    [targetSurahNumber, activeSurah]
  );

  const builderSurah = useMemo(
    () => SURAH_LIST.find((s) => s.number === builderSurahNumber) || activeSurah,
    [builderSurahNumber, activeSurah]
  );

  // Sync local draft state whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setTargetType(initialTab || config.targetType);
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
        config.targetType === 'per_ayah'
          ? activeSurah.number
          : config.surahNumber || activeSurah.number;
      setTargetSurahNumber(surahNum);
      const sObj = SURAH_LIST.find((s) => s.number === surahNum) || activeSurah;
      const defaultStart = Math.max(
        1,
        Math.min(sObj.numberOfAyahs, config.startAyah || currentPlayingAyah || 1)
      );
      const defaultEnd = Math.max(
        defaultStart,
        Math.min(sObj.numberOfAyahs, config.endAyah || defaultStart)
      );
      setStartAyah(defaultStart);
      setEndAyah(defaultEnd);
      setIsSingleAyahOnly(defaultStart === defaultEnd);

      setPlaylistItems(config.playlistItems || []);
      setBuilderSurahNumber(activeSurah.number);
      setBuilderStartAyah(1);
      setBuilderEndAyah(Math.min(5, activeSurah.numberOfAyahs));
      setMultiChecklistSearch('');
    }
  }, [isOpen, config, activeSurah, currentPlayingAyah, initialTab]);

  const filteredChecklistSurahs = useMemo(() => {
    const q = multiChecklistSearch.trim().toLowerCase();
    if (!q) return SURAH_LIST;
    const cleanQ = q.replace(/['\-_\s]/g, '');
    return SURAH_LIST.filter(
      (s) =>
        String(s.number).includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishName.toLowerCase().replace(/['\-_\s]/g, '').includes(cleanQ) ||
        s.englishNameTranslation.toLowerCase().includes(q)
    );
  }, [multiChecklistSearch]);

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

  const handleSelectBuilderSurah = (newSurahNumber: number) => {
    setBuilderSurahNumber(newSurahNumber);
    const s = SURAH_LIST.find((item) => item.number === newSurahNumber);
    if (s) {
      setBuilderStartAyah(1);
      setBuilderEndAyah(builderMode === 'surah' ? s.numberOfAyahs : Math.min(5, s.numberOfAyahs));
    }
  };

  const handleAddBuilderItem = () => {
    const maxAyah = builderSurah.numberOfAyahs;
    const sAyah =
      builderMode === 'surah' ? 1 : Math.max(1, Math.min(maxAyah, builderStartAyah || 1));
    const eAyah =
      builderMode === 'surah'
        ? maxAyah
        : Math.max(sAyah, Math.min(maxAyah, builderEndAyah || sAyah));

    const newItem: QuranPlaylistItem = {
      id: makePlaylistItemId(builderSurah.number, sAyah, eAyah, builderMode),
      surahNumber: builderSurah.number,
      startAyah: sAyah,
      endAyah: eAyah,
      type: builderMode,
    };
    setPlaylistItems((prev) => [...prev, newItem]);
  };

  const toggleFullSurahInPlaylist = (surah: QuranSurah) => {
    setPlaylistItems((prev) => {
      const existsIdx = prev.findIndex(
        (item) => item.surahNumber === surah.number && item.type === 'surah'
      );
      if (existsIdx >= 0) {
        return prev.filter((_, i) => i !== existsIdx);
      }
      return [
        ...prev,
        {
          id: makePlaylistItemId(surah.number, 1, surah.numberOfAyahs, 'surah'),
          surahNumber: surah.number,
          startAyah: 1,
          endAyah: surah.numberOfAyahs,
          type: 'surah',
        },
      ];
    });
  };

  const applyPresetToPlaylist = (
    presetItems: { surahNumber: number; startAyah: number; endAyah: number; type: 'surah' | 'ayah_range' }[]
  ) => {
    const built = presetItems.map((it) => ({
      ...it,
      id: makePlaylistItemId(it.surahNumber, it.startAyah, it.endAyah, it.type),
    }));
    setPlaylistItems(built);
  };

  const movePlaylistItem = (index: number, direction: -1 | 1) => {
    setPlaylistItems((prev) => {
      const next = [...prev];
      const targetIdx = index + direction;
      if (targetIdx < 0 || targetIdx >= next.length) return prev;
      [next[index], next[targetIdx]] = [next[targetIdx], next[index]];
      return next;
    });
  };

  const removePlaylistItem = (id: string) => {
    setPlaylistItems((prev) => prev.filter((item) => item.id !== id));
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
    const effectiveRepeatTimes = isCustomMode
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
      surahNumber:
        targetType === 'per_ayah'
          ? activeSurah.number
          : targetType === 'playlist' && playlistItems.length > 0
          ? playlistItems[0].surahNumber
          : selectedModalSurah.number,
      startAyah:
        targetType === 'surah'
          ? 1
          : targetType === 'playlist' && playlistItems.length > 0
          ? playlistItems[0].startAyah
          : clampedStart,
      endAyah:
        targetType === 'playlist' && playlistItems.length > 0
          ? playlistItems[0].endAyah
          : clampedEnd,
      playlistItems,
    };
  };

  const finalPreview = buildFinalConfig();

  const repeatLabelText =
    finalPreview.repeatTimes === 'infinite'
      ? 'terus-menerus tanpa henti (∞)'
      : finalPreview.repeatTimes === 1
      ? '1x (berurutan sekali jalan)'
      : `${finalPreview.repeatTimes}x pengulangan`;

  const getSummaryDescription = () => {
    if (finalPreview.targetType === 'playlist') {
      if (!playlistItems.length) {
        return 'Pilih minimal 1 surat atau ayat di daftar di atas untuk memutar beberapa bacaan sekaligus dalam 1 klik.';
      }
      const totalAyatCount = playlistItems.reduce(
        (sum, item) => sum + (item.endAyah - item.startAyah + 1),
        0
      );
      return `${playlistItems.length} pilihan surat/ayat (${totalAyatCount} ayat total) akan diputar berurutan otomatis dalam 1 klik dengan mode ${repeatLabelText}.`;
    }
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
        playlistItems,
      },
      false
    );
    onClose();
  };

  const isStartDisabled = targetType === 'playlist' && playlistItems.length === 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between gap-3 bg-emerald-50/70 dark:bg-emerald-950/40">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              {targetType === 'playlist' ? (
                <ListMusic className="w-4 h-4" />
              ) : (
                <Repeat className="w-4 h-4" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Putar Multi Surat/Ayat & Pengulangan
              </h3>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                Pilih beberapa surat/ayat sekaligus (1 klik) serta atur ulang 1x, 2x, custom, atau terusan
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
          {/* Step 1: Target Pemutaran & Pengulangan */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[11px] font-black flex items-center justify-center">
                1
              </span>
              <span>Pilih Mode Bacaan (Multi Pilihan / Surat / Ayat)</span>
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setTargetType('playlist')}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer space-y-1 relative ${
                  targetType === 'playlist'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 ring-2 ring-emerald-500/40'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <ListMusic className={`w-4 h-4 ${targetType === 'playlist' ? 'text-emerald-600' : 'text-slate-400'}`} />
                  {playlistItems.length > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-emerald-600 text-white text-[9px] font-black">
                      {playlistItems.length}
                    </span>
                  )}
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Multi Pilihan</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                  Banyak surat & ayat (1 klik)
                </div>
              </button>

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
                  Ulangi ayat per ayat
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
                  1 ayat / rentang ayat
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
                  1 surat penuh
                </div>
              </button>
            </div>

            {/* MULTI PLAYLIST BUILDER */}
            {targetType === 'playlist' && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/80 space-y-3.5 animate-in fade-in duration-150">
                {/* Paket Pilihan Cepat 1-Klik */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Paket Pilihan Cepat (1-Klik Isi Daftar):</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PLAYLIST_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyPresetToPlaylist(preset.items)}
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 text-left transition-all cursor-pointer"
                        title={preset.desc}
                      >
                        <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                          {preset.label}
                        </div>
                        <div className="text-[9px] text-slate-500 dark:text-slate-400">
                          {preset.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tambah Surat / Ayat ke Daftar */}
                <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                      Tambah Surat / Ayat ke Daftar Putar:
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowChecklistPicker(!showChecklistPicker)}
                      className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {showChecklistPicker ? 'Tutup Centang Cepat ▴' : 'Centang Banyak Surat Sekaligus ▾'}
                    </button>
                  </div>

                  {showChecklistPicker && (
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2 animate-in fade-in duration-150">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={multiChecklistSearch}
                          onChange={(e) => setMultiChecklistSearch(e.target.value)}
                          placeholder="Cari cepat surat untuk dicentang (cth: Yasin, Mulk, 112)..."
                          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div className="max-h-36 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-1.5 pr-1 scrollbar-thin">
                        {filteredChecklistSurahs.map((s) => {
                          const isChecked = playlistItems.some(
                            (it) => it.surahNumber === s.number && it.type === 'surah'
                          );
                          return (
                            <button
                              key={s.number}
                              type="button"
                              onClick={() => toggleFullSurahInPlaylist(s)}
                              className={`px-2 py-1.5 rounded-lg border text-left text-[11px] flex items-center gap-1.5 cursor-pointer transition-all ${
                                isChecked
                                  ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-2xs'
                                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                              }`}
                            >
                              <span
                                className={`w-4 h-4 rounded flex items-center justify-center shrink-0 text-[9px] font-black ${
                                  isChecked
                                    ? 'bg-white text-emerald-700'
                                    : 'bg-slate-100 dark:bg-slate-700 text-slate-500'
                                }`}
                              >
                                {isChecked ? '✓' : s.number}
                              </span>
                              <span className="truncate">{s.englishName}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                    <div className="sm:col-span-6">
                      <SurahSearchSelect
                        label="Pilih Surat:"
                        value={builderSurah.number}
                        onChange={handleSelectBuilderSurah}
                        size="sm"
                      />
                    </div>

                    <div className="sm:col-span-6 flex items-center gap-1.5">
                      <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-900 p-0.5 text-[11px] border border-slate-200 dark:border-slate-700 flex-1">
                        <button
                          type="button"
                          onClick={() => setBuilderMode('surah')}
                          className={`flex-1 py-1.5 px-2 rounded-md font-bold transition-colors cursor-pointer ${
                            builderMode === 'surah'
                              ? 'bg-emerald-600 text-white shadow-2xs'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          Full Surat
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setBuilderMode('ayah_range');
                            setBuilderStartAyah(1);
                            setBuilderEndAyah(Math.min(5, builderSurah.numberOfAyahs));
                          }}
                          className={`flex-1 py-1.5 px-2 rounded-md font-bold transition-colors cursor-pointer ${
                            builderMode === 'ayah_range'
                              ? 'bg-emerald-600 text-white shadow-2xs'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          Pilih Ayat
                        </button>
                      </div>
                    </div>
                  </div>

                  {builderMode === 'ayah_range' && (
                    <div className="grid grid-cols-2 gap-2 pt-0.5">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                          Dari Ayat (1–{builderSurah.numberOfAyahs}):
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={builderSurah.numberOfAyahs}
                          inputMode="numeric"
                          value={builderStartAyah}
                          onChange={(e) => {
                            const val = Math.max(
                              1,
                              Math.min(builderSurah.numberOfAyahs, parseInt(e.target.value, 10) || 1)
                            );
                            setBuilderStartAyah(val);
                            if (val > builderEndAyah) setBuilderEndAyah(val);
                          }}
                          className="w-full px-2.5 py-1.5 text-xs font-mono font-bold rounded-lg border border-emerald-300 dark:border-emerald-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                          Sampai Ayat:
                        </label>
                        <input
                          type="number"
                          min={builderStartAyah}
                          max={builderSurah.numberOfAyahs}
                          inputMode="numeric"
                          value={builderEndAyah}
                          onChange={(e) => {
                            const val = Math.max(
                              builderStartAyah,
                              Math.min(
                                builderSurah.numberOfAyahs,
                                parseInt(e.target.value, 10) || builderStartAyah
                              )
                            );
                            setBuilderEndAyah(val);
                          }}
                          className="w-full px-2.5 py-1.5 text-xs font-mono font-bold rounded-lg border border-emerald-300 dark:border-emerald-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleAddBuilderItem}
                    className="w-full py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      Tambahkan {builderSurah.englishName}{' '}
                      {builderMode === 'surah'
                        ? `(Full 1–${builderSurah.numberOfAyahs})`
                        : builderStartAyah === builderEndAyah
                        ? `(Ayat ${builderStartAyah})`
                        : `(Ayat ${builderStartAyah}–${builderEndAyah})`}
                    </span>
                  </button>
                </div>

                {/* Daftar Putar Terpilih */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                      Urutan Putar Sekaligus ({playlistItems.length} item):
                    </span>
                    {playlistItems.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setPlaylistItems([])}
                        className="text-[10px] font-semibold text-rose-600 hover:underline cursor-pointer"
                      >
                        Kosongkan Daftar
                      </button>
                    )}
                  </div>

                  {playlistItems.length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
                      Belum ada surat/ayat dipilih. Pilih paket cepat di atas, centang banyak surat, atau klik tombol <strong>+ Tambahkan</strong>.
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5 scrollbar-thin">
                      {playlistItems.map((item, idx) => {
                        const s = SURAH_LIST.find((x) => x.number === item.surahNumber);
                        const labelRange =
                          item.type === 'surah'
                            ? `Full Surah (Ayat 1–${item.endAyah})`
                            : item.startAyah === item.endAyah
                            ? `Ayat ${item.startAyah}`
                            : `Ayat ${item.startAyah}–${item.endAyah}`;
                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="w-5 h-5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-mono font-bold text-[10px] flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <div className="truncate">
                                <span className="font-bold text-slate-900 dark:text-white">
                                  {s ? `${s.number}. ${s.englishName}` : `Surah ${item.surahNumber}`}
                                </span>
                                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 ml-1.5 font-medium">
                                  • {labelRange}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => movePlaylistItem(idx, -1)}
                                disabled={idx === 0}
                                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 disabled:opacity-30 cursor-pointer"
                                title="Naikkan urutan"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => movePlaylistItem(idx, 1)}
                                disabled={idx === playlistItems.length - 1}
                                className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 disabled:opacity-30 cursor-pointer"
                                title="Turunkan urutan"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removePlaylistItem(item.id)}
                                className="p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-500 cursor-pointer"
                                title="Hapus dari daftar"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Config for Single Pilih Ayat or Pilih Surat */}
            {(targetType === 'ayah_range' || targetType === 'surah') && (
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3 animate-in fade-in duration-150">
                <SurahSearchSelect
                  label="Pilih Surat (Ketik Nama / Nomor Surat):"
                  value={selectedModalSurah.number}
                  onChange={handleSelectSurahInModal}
                  size="md"
                />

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

          {/* Step 2: Jumlah Pengulangan */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[11px] font-black flex items-center justify-center">
                2
              </span>
              <span>Jumlah Pengulangan (1x / 2x / Custom / Terusan)</span>
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handleSelectRepeatMode('1x')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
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
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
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
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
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
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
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

          {/* Summary Box */}
          <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
            <span className="font-bold block mb-0.5">Ringkasan:</span>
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
              disabled={isStartDisabled}
              onClick={() => {
                onApplyConfig(buildFinalConfig(), true);
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95"
            >
              <Play className="w-3.5 h-3.5" />
              <span>
                {targetType === 'playlist'
                  ? `Putar ${playlistItems.length} Pilihan Sekaligus`
                  : 'Mulai Baca Berulang'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
