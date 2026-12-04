import React, { useState, useEffect, useRef } from 'react';
import { Clock, Compass, BookOpen, BookmarkCheck, Calendar, Eye, EyeOff } from 'lucide-react';
import { Header } from './components/Header';
import { PrayerTimesView } from './components/PrayerTimesView';
import { QiblaCompassView } from './components/QiblaCompassView';
import { TarjihPrayersView } from './components/TarjihPrayersView';
import { DzikirDoaView } from './components/DzikirDoaView';
import { MemorizeView } from './components/MemorizeView';
import { QuranView } from './components/QuranView';
import { KajianNotesView } from './components/KajianNotesView';
import { KhgtCalendarView } from './components/KhgtCalendarView';
import { LocationModal } from './components/LocationModal';
import { SettingsModal } from './components/SettingsModal';
import { ExportPdfModal } from './components/ExportPdfModal';
import { InstallAppModal, usePWAInstall } from './components/InstallAppModal';
import { ErrorBoundary } from './components/ErrorBoundary';

import { AppTab, LocationConfig, PrayerTimeData, TarjihPrayerItem, TarjihSettings } from './types';
import {
  DEFAULT_LOCATION,
  DEFAULT_SETTINGS,
  calculateTarjihPrayerTimes,
  getNextPrayerInfo,
  NextPrayerInfo,
} from './utils/prayerTimesTarjih';
import { audioReminder } from './utils/audioAlerts';

export default function App() {
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('tarjih_theme');
      return saved === 'dark';
    } catch {
      return false;
    }
  });

  // Current active view tab
  const [activeTab, setActiveTab] = useState<AppTab>('prayer-times');

  // Location configuration
  const [location, setLocation] = useState<LocationConfig>(() => {
    try {
      const saved = localStorage.getItem('tarjih_location');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          typeof parsed === 'object' &&
          typeof parsed.latitude === 'number' &&
          Number.isFinite(parsed.latitude) &&
          typeof parsed.longitude === 'number' &&
          Number.isFinite(parsed.longitude)
        ) {
          return { ...DEFAULT_LOCATION, ...parsed };
        }
      }
      return DEFAULT_LOCATION;
    } catch {
      return DEFAULT_LOCATION;
    }
  });

  // Tarjih calculation & notification settings
  const [settings, setSettings] = useState<TarjihSettings>(() => {
    try {
      const saved = localStorage.getItem('tarjih_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          const validSounds = ['adzan', 'takbir', 'chime', 'silent'];
          return {
            ...DEFAULT_SETTINGS,
            ...parsed,
            subuhAngle:
              typeof parsed.subuhAngle === 'number' && Number.isFinite(parsed.subuhAngle)
                ? parsed.subuhAngle
                : DEFAULT_SETTINGS.subuhAngle,
            isyaAngle:
              typeof parsed.isyaAngle === 'number' && Number.isFinite(parsed.isyaAngle)
                ? parsed.isyaAngle
                : DEFAULT_SETTINGS.isyaAngle,
            asrShadowFactor:
              typeof parsed.asrShadowFactor === 'number' && Number.isFinite(parsed.asrShadowFactor)
                ? parsed.asrShadowFactor
                : DEFAULT_SETTINGS.asrShadowFactor,
            ihtiyatMinutes:
              typeof parsed.ihtiyatMinutes === 'number' && Number.isFinite(parsed.ihtiyatMinutes)
                ? parsed.ihtiyatMinutes
                : DEFAULT_SETTINGS.ihtiyatMinutes,
            soundType: validSounds.includes(parsed.soundType)
              ? parsed.soundType
              : DEFAULT_SETTINGS.soundType,
            alarmEnabled: {
              ...DEFAULT_SETTINGS.alarmEnabled,
              ...(parsed.alarmEnabled && typeof parsed.alarmEnabled === 'object' ? parsed.alarmEnabled : {}),
            },
          };
        }
      }
      return DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Selected prayer for memorize module
  const [memorizeTargetPrayer, setMemorizeTargetPrayer] = useState<TarjihPrayerItem | null>(null);

  // Modals
  const [isLocationModalOpen, setIsLocationModalOpen] = useState<boolean>(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);
  const [isExportPdfModalOpen, setIsExportPdfModalOpen] = useState<boolean>(false);

  // Notification status
  const [notificationGranted, setNotificationGranted] = useState<boolean>(() => {
    return typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted';
  });

  // Live timer states
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimeData>(() =>
    calculateTarjihPrayerTimes(new Date(), location, settings)
  );
  const [nextPrayer, setNextPrayer] = useState<NextPrayerInfo | null>(() =>
    getNextPrayerInfo(prayerTimes, new Date())
  );

  // Compact landscape detection (smartphones & small tablets rotated horizontally)
  const [isCompactLandscape, setIsCompactLandscape] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(orientation: landscape) and (max-height: 700px)').matches;
  });
  const [showMenusInLandscape, setShowMenusInLandscape] = useState<boolean>(false);
  const [isQuranFocusMode, setIsQuranFocusMode] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(orientation: landscape) and (max-height: 700px)');
    const check = () => {
      setIsCompactLandscape(media.matches);
      if (media.matches) {
        setShowMenusInLandscape(false);
      }
    };
    check();
    media.addEventListener('change', check);
    window.addEventListener('resize', check);
    return () => {
      media.removeEventListener('change', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  // When in compact landscape or focus mode, menus are auto-hidden to maximize reading viewport
  const isLandscapeFullscreen =
    (isCompactLandscape && !showMenusInLandscape) || isQuranFocusMode;

  // Track triggered prayer times today to avoid repeat notifications within the same minute
  const triggeredTimesRef = useRef<Set<string>>(new Set());

  // Apply dark mode class to root
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('tarjih_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('tarjih_theme', 'light');
    }
  }, [isDarkMode]);

  // Recalculate prayer times whenever location or settings change
  useEffect(() => {
    const times = calculateTarjihPrayerTimes(currentTime, location, settings);
    setPrayerTimes(times);
    setNextPrayer(getNextPrayerInfo(times, currentTime));
    localStorage.setItem('tarjih_location', JSON.stringify(location));
    localStorage.setItem('tarjih_settings', JSON.stringify(settings));
  }, [location, settings]);

  // 1-second interval clock and notification monitor
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      // Re-evaluate next prayer info every second for accurate countdown
      const info = getNextPrayerInfo(prayerTimes, now);
      setNextPrayer(info);

      // Check for prayer reminder triggers
      const currentHours = String(now.getHours()).padStart(2, '0');
      const currentMinutes = String(now.getMinutes()).padStart(2, '0');
      const timeString = `${currentHours}:${currentMinutes}`;
      const dateString = now.toISOString().split('T')[0];

      // Check each prayer time
      const prayerList: { key: keyof TarjihSettings['alarmEnabled']; time: string; name: string }[] = [
        { key: 'imsak', time: prayerTimes.imsak, name: 'Imsak' },
        { key: 'subuh', time: prayerTimes.subuh, name: 'Subuh' },
        { key: 'dzuhur', time: prayerTimes.dzuhur, name: 'Dzuhur' },
        { key: 'ashar', time: prayerTimes.ashar, name: 'Ashar' },
        { key: 'maghrib', time: prayerTimes.maghrib, name: 'Maghrib' },
        { key: 'isya', time: prayerTimes.isya, name: 'Isya' },
      ];

      prayerList.forEach((p) => {
        if (p.time === timeString && settings.alarmEnabled[p.key]) {
          const triggerKey = `${dateString}_${p.key}_${timeString}`;
          if (!triggeredTimesRef.current.has(triggerKey)) {
            triggeredTimesRef.current.add(triggerKey);

            // Play audio alert
            if (settings.soundType === 'adzan') {
              audioReminder.playFullAdzan();
            } else if (settings.soundType === 'takbir') {
              audioReminder.playSynthesizedAdzanTakbir();
            } else if (settings.soundType === 'chime') {
              audioReminder.playGentleChime();
            }

            // Show visual notification
            audioReminder.showSystemNotification(
              `Waktu Sholat ${p.name} Telah Tiba`,
              `Pukul ${p.time} WIB/WITA/WIT untuk wilayah ${location.name}. Mari tunaikan sholat berjamaah.`
            );
          }
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [prayerTimes, settings, location.name]);

  const requestNotificationPermission = async () => {
    const granted = await audioReminder.requestPermission();
    setNotificationGranted(granted);
  };

  const handleStartMemorize = (prayer: TarjihPrayerItem) => {
    setMemorizeTargetPrayer(prayer);
    setActiveTab('memorize');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cross navigation between Quran reader & Quran mapping & Quran notes
  const [selectedSurahForQuran, setSelectedSurahForQuran] = useState<number>(1);
  const [selectedSurahForMapping, setSelectedSurahForMapping] = useState<number>(1);
  const [selectedSurahForNotes, setSelectedSurahForNotes] = useState<number>(1);
  const [selectedAyahForNotes, setSelectedAyahForNotes] = useState<number | undefined>(undefined);

  // PWA install state for Desktop PC & HP
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const { deferredPrompt, isInstallable, isInstalled, promptInstall } = usePWAInstall();

  const handleOpenQuranMapping = (surahNumber: number) => {
    setSelectedSurahForMapping(surahNumber);
    setActiveTab('quran-mapping');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToQuran = (surahNumber: number) => {
    setSelectedSurahForQuran(surahNumber);
    setActiveTab('quran');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenQuranMemorize = (surahNumber: number) => {
    setSelectedSurahForQuran(surahNumber);
    setActiveTab('quran-memorize-shq');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenQuranNotes = (surahNumber: number, ayahNumber?: number) => {
    setSelectedSurahForNotes(surahNumber);
    setSelectedAyahForNotes(ayahNumber);
    setActiveTab('quran-notes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-100/70 dark:bg-slate-900 text-slate-800 dark:text-slate-100 flex flex-col transition-colors selection:bg-emerald-500 selection:text-white">
      {/* Floating Menu Toggle for Landscape Mode on Phones & Focus Reading (Auto-hide for full Mushaf reading) */}
      {(isCompactLandscape || isQuranFocusMode) && (
        <button
          onClick={() => {
            if (isQuranFocusMode) {
              setIsQuranFocusMode(false);
            } else {
              setShowMenusInLandscape(!showMenusInLandscape);
            }
          }}
          className="fixed top-2 right-2 z-50 bg-slate-900/85 hover:bg-slate-900 text-white dark:bg-slate-800/90 dark:hover:bg-slate-700 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-xl border border-white/20 transition-all cursor-pointer animate-in fade-in"
          title={isLandscapeFullscreen ? 'Tampilkan menu navigasi aplikasi' : 'Sembunyikan menu agar layar mushaf luas & penuh'}
        >
          {isLandscapeFullscreen ? (
            <>
              <Eye className="w-3.5 h-3.5 text-emerald-400" />
              <span>Tampilkan Menu</span>
            </>
          ) : (
            <>
              <EyeOff className="w-3.5 h-3.5 text-amber-400" />
              <span>Sembunyikan Menu</span>
            </>
          )}
        </button>
      )}

      {/* Top Navigation & Status Bar (Auto-hidden in landscape phone view) */}
      <div className={isLandscapeFullscreen ? 'hidden' : 'block'}>
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          location={location}
          onOpenLocationModal={() => setIsLocationModalOpen(true)}
          onOpenSettings={() => setIsSettingsModalOpen(true)}
          onOpenExportPdf={() => setIsExportPdfModalOpen(true)}
          onOpenInstallModal={() => setIsInstallModalOpen(true)}
          onOpenQibla={() => {
            setActiveTab('prayer-times');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenMemorize={() => {
            setActiveTab('tarjih-prayers');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          nextPrayer={nextPrayer}
          isDarkMode={isDarkMode}
          onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        />
      </div>

      {/* Main Content Workspace */}
      <main className={`flex-1 max-w-7xl w-full mx-auto px-2 sm:px-6 lg:px-8 transition-all ${isLandscapeFullscreen ? 'py-1 pb-4' : 'py-6 pb-28 sm:pb-12'}`}>
        {activeTab === 'prayer-times' && (
          <PrayerTimesView
            prayerTimes={prayerTimes}
            location={location}
            settings={settings}
            nextPrayer={nextPrayer}
            onOpenSettings={() => setIsSettingsModalOpen(true)}
            onOpenLocationModal={() => setIsLocationModalOpen(true)}
            onRequestNotification={requestNotificationPermission}
            notificationGranted={notificationGranted}
            onUpdateLocation={setLocation}
            onOpenSHQ={() => {
              setActiveTab('quran-memorize-shq');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenQuran={() => {
              setActiveTab('quran');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'qibla' && (
          <QiblaCompassView
            location={location}
            onOpenLocationModal={() => setIsLocationModalOpen(true)}
            onUpdateLocation={setLocation}
          />
        )}

        {activeTab === 'dzikir-doa' && (
          <ErrorBoundary
            fallbackTitle="Modul Dzikir & Doa Mengalami Kendala"
            onBack={() => setActiveTab('prayer-times')}
            backLabel="Kembali ke Jadwal Sholat"
          >
            <DzikirDoaView onStartMemorize={handleStartMemorize} />
          </ErrorBoundary>
        )}

        {activeTab === 'tarjih-prayers' && (
          <ErrorBoundary
            fallbackTitle="Modul Bacaan Sholat & Hafalan Mengalami Kendala"
            resetStorageKeys={['tarjih_mastered_prayers']}
            onBack={() => setActiveTab('prayer-times')}
            backLabel="Kembali ke Jadwal Sholat"
          >
            <TarjihPrayersView
              onStartMemorize={handleStartMemorize}
              initialPrayer={memorizeTargetPrayer}
            />
          </ErrorBoundary>
        )}

        {activeTab === 'memorize' && (
          <ErrorBoundary
            fallbackTitle="Modul Hafalan Doa Mengalami Kendala"
            resetStorageKeys={['tarjih_mastered_prayers']}
            onBack={() => setActiveTab('prayer-times')}
            backLabel="Kembali ke Jadwal Sholat"
          >
            <TarjihPrayersView
              initialMode="memorize"
              initialPrayer={memorizeTargetPrayer}
              onStartMemorize={handleStartMemorize}
            />
          </ErrorBoundary>
        )}

        {(activeTab === 'quran' || activeTab === 'quran-mapping' || activeTab === 'quran-memorize-shq' || activeTab === 'quran-medis') && (
          <ErrorBoundary
            fallbackTitle="Modul Al-Qur'an Mengalami Kendala"
            fallbackDescription="Terjadi gangguan saat memuat modul Al-Qur'an atau Hafalan Qur'an. Anda dapat memuat ulang modul, memulihkan data tersimpan, atau kembali ke Jadwal Sholat."
            resetStorageKeys={[
              'oase_shq_plan',
              'oase_shq_retention',
              'oase_shq_history',
              'tarjih_quran_repeat_config',
              'tarjih_last_read_quran',
              'tarjih_quran_audio_volume',
            ]}
            onBack={() => setActiveTab('prayer-times')}
            backLabel="Kembali ke Jadwal Sholat"
          >
            <QuranView
              initialSurahNumber={
                activeTab === 'quran-mapping' ? selectedSurahForMapping : selectedSurahForQuran
              }
              initialMode={
                activeTab === 'quran-mapping'
                  ? 'mapping'
                  : activeTab === 'quran-memorize-shq'
                  ? 'shq'
                  : activeTab === 'quran-medis'
                  ? 'medis'
                  : 'mushaf'
              }
              onOpenQuranMapping={handleOpenQuranMapping}
              onOpenQuranMemorize={handleOpenQuranMemorize}
              onOpenQuranMedis={() => {
                setActiveTab('quran-medis');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenQuranNotes={handleOpenQuranNotes}
              isLandscapeFullscreen={isLandscapeFullscreen}
              isFocusMode={isQuranFocusMode}
              onToggleFocusMode={() => setIsQuranFocusMode(!isQuranFocusMode)}
            />
          </ErrorBoundary>
        )}

        {activeTab === 'quran-notes' && (
          <ErrorBoundary
            fallbackTitle="Modul Catatan Pengajian Mengalami Kendala"
            resetStorageKeys={['tarjih_kajian_notes_v1']}
            onBack={() => setActiveTab('prayer-times')}
            backLabel="Kembali ke Jadwal Sholat"
          >
            <KajianNotesView
              initialSurahNumber={selectedSurahForNotes}
              initialAyahNumber={selectedAyahForNotes}
              onNavigateToQuran={(surahNumber, ayahNumber) => {
                setSelectedSurahForQuran(surahNumber);
                setActiveTab('quran');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </ErrorBoundary>
        )}

        {activeTab === 'khgt' && <KhgtCalendarView />}
      </main>

      {/* Fixed Bottom Navigation Bar for Mobile Phones (Auto-hidden in landscape phone view) */}
      <nav
        aria-label="Navigasi Bawah Layar HP"
        className={`sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-xl px-1.5 py-1.5 items-center justify-around ${isLandscapeFullscreen ? 'hidden' : 'flex'}`}
      >
        {/* Sholat */}
        <button
          onClick={() => {
            setActiveTab('prayer-times');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
            activeTab === 'prayer-times'
              ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Clock className="w-5 h-5 mb-0.5" />
          <span>Sholat</span>
        </button>

        {/* Kiblat */}
        <button
          onClick={() => {
            setActiveTab('qibla');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
            activeTab === 'qibla'
              ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Compass className="w-5 h-5 mb-0.5" />
          <span>Kiblat</span>
        </button>

        {/* Al-Qur'an */}
        <button
          onClick={() => {
            setActiveTab('quran');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
            activeTab === 'quran' || activeTab === 'quran-memorize-shq' || activeTab === 'quran-mapping' || activeTab === 'quran-medis' || activeTab === 'quran-notes'
              ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <BookOpen className="w-5 h-5 mb-0.5" />
          <span>Al-Qur'an</span>
        </button>

        {/* Doa */}
        <button
          id="mobile-bottom-nav-doa"
          onClick={() => {
            setActiveTab('tarjih-prayers');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
            activeTab === 'tarjih-prayers' || activeTab === 'dzikir-doa' || activeTab === 'memorize'
              ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <BookmarkCheck className="w-5 h-5 mb-0.5" />
          <span>Doa</span>
        </button>

        {/* Kalender */}
        <button
          onClick={() => {
            setActiveTab('khgt');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
            activeTab === 'khgt'
              ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Calendar className="w-5 h-5 mb-0.5" />
          <span>Kalender</span>
        </button>
      </nav>

      {/* Modals */}
      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        currentLocation={location}
        onSelectLocation={(newLoc) => setLocation(newLoc)}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={settings}
        onUpdateSettings={(newSettings) => setSettings(newSettings)}
        onRequestNotification={requestNotificationPermission}
        notificationGranted={notificationGranted}
      />

      <ExportPdfModal
        isOpen={isExportPdfModalOpen}
        onClose={() => setIsExportPdfModalOpen(false)}
        location={location}
        settings={settings}
        onOpenLocationModal={() => setIsLocationModalOpen(true)}
      />

      <InstallAppModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        deferredPrompt={deferredPrompt}
        onPromptInstall={promptInstall}
        isInstalled={isInstalled}
      />

      {/* Footer */}
      <footer className={`${isLandscapeFullscreen ? 'hidden' : 'block'} border-t border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/80 backdrop-blur-md py-6 px-4 text-center text-xs text-slate-500 dark:text-slate-400 mt-12`}>
        <div className="max-w-7xl mx-auto space-y-2">
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            Oase-Muslim: Aplikasi Muslim Terpadu
          </p>
          <p className="max-w-2xl mx-auto leading-relaxed">
            Dihitung berdasarkan metode hisab hakiki kontemporer yang konsisten digunakan Muhammadiyah, jadwal ini disesuaikan dengan Kalender Hijriah Global Tunggal Muhammadiyah, yang mendukung penyatuan waktu ibadah umat Islam secara global. Dilengkapi penunjuk arah kiblat presisi, dzikir & doa harian, Al-Qur'an Mushaf Indonesia dengan Tajwid Berwarna, Modul Tahfizh Doa, serta Kalender Hijriah Global Tunggal (KHGT).
          </p>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 pt-2">
            © {new Date().getFullYear()} Oase-Muslim • Aplikasi Muslim Terpadu
          </p>
        </div>
      </footer>
    </div>
  );
}
