import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search, X, ChevronDown, Check, BookOpen, Sparkles } from 'lucide-react';
import { SURAH_LIST } from '../data/quranData';
import { QuranSurah } from '../types';

interface SurahSearchSelectProps {
  value: number; // Surah number (1-114)
  onChange: (surahNumber: number) => void;
  label?: string;
  className?: string;
  buttonClassName?: string;
  size?: 'sm' | 'md';
}

const POPULAR_SURAHS = [
  { num: 1, name: 'Al-Fatihah' },
  { num: 2, name: 'Al-Baqarah' },
  { num: 3, name: 'Ali \'Imran' },
  { num: 18, name: 'Al-Kahf' },
  { num: 36, name: 'Yasin' },
  { num: 55, name: 'Ar-Rahman' },
  { num: 56, name: 'Al-Waqi\'ah' },
  { num: 67, name: 'Al-Mulk' },
  { num: 112, name: 'Al-Ikhlas' },
];

export const SurahSearchSelect: React.FC<SurahSearchSelectProps> = ({
  value,
  onChange,
  label,
  className = '',
  buttonClassName = '',
  size = 'md',
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterJuz30, setFilterJuz30] = useState<boolean>(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const selectedSurah = useMemo(() => {
    return SURAH_LIST.find((s) => s.number === value) || SURAH_LIST[0];
  }, [value]);

  // Focus search input when modal opens
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setTimeout(() => {
        if (searchInputRef.current) {
          searchInputRef.current.focus();
        }
      }, 50);
    }
  }, [isOpen]);

  // Filtered surahs list
  const filteredSurahs = useMemo(() => {
    let list = SURAH_LIST;
    if (filterJuz30) {
      list = list.filter((s) => s.number >= 78);
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;

    // Check if query is pure number (e.g. "36" or "18")
    const numQuery = parseInt(q, 10);
    if (!isNaN(numQuery) && String(numQuery) === q) {
      const exactMatch = list.filter((s) => s.number === numQuery);
      const otherMatches = list.filter((s) => String(s.number).includes(q) && s.number !== numQuery);
      return [...exactMatch, ...otherMatches];
    }

    return list.filter((s) => {
      const matchName = s.englishName.toLowerCase().replace(/['\-_\s]/g, '');
      const matchSearch = q.replace(/['\-_\s]/g, '');
      const matchTrans = s.englishNameTranslation.toLowerCase();
      const matchArabic = s.name;
      const matchNum = String(s.number);

      return (
        matchName.includes(matchSearch) ||
        s.englishName.toLowerCase().includes(q) ||
        matchTrans.includes(q) ||
        matchArabic.includes(q) ||
        matchNum === q
      );
    });
  }, [searchQuery, filterJuz30]);

  const handleSelect = (surah: QuranSurah) => {
    onChange(surah.number);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
          {label}
        </label>
      )}

      {/* Trigger Button that replaces rigid native select */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`w-full text-left flex items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl transition-all cursor-pointer hover:border-emerald-500 dark:hover:border-emerald-500 shadow-2xs group ${
          size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-xs sm:text-sm'
        } ${buttonClassName}`}
        title="Klik untuk ketik cepat dan cari surah dari 114 surah"
      >
        <div className="flex items-center gap-2 truncate">
          <span className="w-5 h-5 rounded-md bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
            {selectedSurah.number}
          </span>
          <span className="font-bold text-slate-900 dark:text-slate-100 truncate">
            {selectedSurah.englishName}
          </span>
          <span className="text-[11px] text-slate-400 truncate hidden xs:inline">
            ({selectedSurah.numberOfAyahs} Ayat)
          </span>
        </div>

        <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
          <Search className="w-3 h-3" />
          <span>Cari</span>
          <ChevronDown className="w-3 h-3 ml-0.5" />
        </div>
      </button>

      {/* Searchable Modal Dialog with instant typing filter */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-850/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Pilih & Cari Surah Al-Qur'an
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Ketik nama, arti, atau nomor surat untuk mencari seketika
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                title="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sticky Search Bar & Filter Options */}
            <div className="p-3.5 border-b border-slate-100 dark:border-slate-700 space-y-2.5 bg-slate-50/80 dark:bg-slate-850/70">
              {/* Instant Search Input */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600 dark:text-emerald-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ketik cepat: cth. Yasin, Kahf, Mulk, 18, 36, 114..."
                  className="w-full pl-9 pr-8 py-2.5 bg-white dark:bg-slate-900 border-2 border-emerald-500/80 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      searchInputRef.current?.focus();
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    title="Hapus ketikan"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Fast Presets / Populer Surahs */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>Pilihan Cepat:</span>
                </div>
                <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none text-[10px]">
                  <button
                    type="button"
                    onClick={() => {
                      setFilterJuz30(false);
                      setSearchQuery('');
                    }}
                    className={`px-2 py-0.5 rounded-md font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                      !filterJuz30 && !searchQuery
                        ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
                        : 'bg-white dark:bg-slate-750 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Semua (114)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFilterJuz30(!filterJuz30);
                    }}
                    className={`px-2 py-0.5 rounded-md font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                      filterJuz30
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white dark:bg-slate-750 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Juz 30 Saja
                  </button>
                  {POPULAR_SURAHS.map((pop) => (
                    <button
                      key={pop.num}
                      type="button"
                      onClick={() => {
                        const s = SURAH_LIST.find((item) => item.number === pop.num);
                        if (s) handleSelect(s);
                      }}
                      className="px-2 py-0.5 rounded-md font-semibold bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap cursor-pointer transition-colors"
                    >
                      {pop.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Instant Filtered Surahs List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1 max-h-[50vh] scrollbar-thin">
              {filteredSurahs.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tidak ditemukan surat dengan kata kunci "<strong>{searchQuery}</strong>".
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setFilterJuz30(false);
                      searchInputRef.current?.focus();
                    }}
                    className="text-xs text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                  >
                    Tampilkan Semua 114 Surah
                  </button>
                </div>
              ) : (
                filteredSurahs.map((surah) => {
                  const isSelected = selectedSurah.number === surah.number;
                  return (
                    <button
                      key={surah.number}
                      type="button"
                      onClick={() => handleSelect(surah)}
                      className={`w-full text-left p-2.5 rounded-xl transition-all flex items-center justify-between cursor-pointer group ${
                        isSelected
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-750 hover:bg-emerald-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 group-hover:bg-emerald-600 group-hover:text-white'
                          }`}
                        >
                          {surah.number}
                        </span>
                        <div className="min-w-0">
                          <div className="font-bold text-xs sm:text-sm flex items-center gap-1.5 truncate">
                            <span>{surah.englishName}</span>
                            <span
                              className={`text-[10px] font-normal truncate ${
                                isSelected ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              ({surah.englishNameTranslation})
                            </span>
                          </div>
                          <div
                            className={`text-[10px] ${
                              isSelected ? 'text-emerald-100' : 'text-slate-400'
                            }`}
                          >
                            {surah.numberOfAyahs} Ayat • {surah.revelationType === 'Meccan' ? 'Makkiyyah' : 'Madaniyyah'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          dir="rtl"
                          className={`font-quran text-base sm:text-lg ${
                            isSelected ? 'text-white' : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {surah.name}
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-white" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-850 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Menampilkan {filteredSurahs.length} dari 114 Surah</span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-3 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-300 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
