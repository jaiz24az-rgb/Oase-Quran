export interface PrayerTimeData {
  imsak: string;
  subuh: string;
  terbit: string;
  dhuha: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
}

export interface LocationConfig {
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  timezone: number; // e.g. 7 for WIB, 8 for WITA, 9 for WIT
  isGps?: boolean;
}

export interface TarjihSettings {
  subuhAngle: number; // default -18° according to Munas Tarjih 31
  isyaAngle: number;  // default -18°
  asrShadowFactor: number; // 1 for standard / Tarjih
  ihtiyatMinutes: number; // default 2 minutes safety margin
  alarmEnabled: {
    imsak: boolean;
    subuh: boolean;
    terbit: boolean;
    dhuha: boolean;
    dzuhur: boolean;
    ashar: boolean;
    maghrib: boolean;
    isya: boolean;
  };
  soundType: 'adzan' | 'takbir' | 'chime' | 'silent';
}

export interface QiblaInfo {
  bearing: number; // Azimuth in degrees from North (0° - 360°)
  distanceKm: number; // Distance to Ka'bah in kilometers
  directionCardinal: string; // e.g. "Barat Laut (295°)"
}

export type TarjihPrayerCategory =
  | 'bacaan_sholat'
  | 'sholat_fardhu'
  | 'sholat_sunnah'
  | 'sholat_jenazah'
  | 'sholat_gerhana'
  | 'sholat_hajat'
  | 'dzikir_sholat'
  | 'dzikir_pagi_petang'
  | 'doa_alquran'
  | 'doa_hadist'
  | 'doa_harian';

export interface TarjihPrayerItem {
  id: string;
  category: TarjihPrayerCategory;
  title: string;
  subtitle?: string;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string; // Referensi Hadits Shahih / Kitab Fiqih Sunnah / Al-Qur'an
  stepOrder?: number;
  notes?: string;
  audioText?: string;
}

export interface MemorizeProgress {
  itemId: string;
  status: 'not_started' | 'learning' | 'mastered';
  lastPracticed: string;
  masteryLevel: number; // 0 - 100%
  timesPracticed: number;
}

export interface QuranSurah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string; // e.g. "Pembukaan"
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface QuranAyah {
  number: number;
  numberInSurah: number;
  text: string;
  translation: string;
  transliteration?: string;
  audioUrl?: string;
}

export interface KhgtEvent {
  id: string;
  title: string;
  hijriDate: string; // e.g. "1 Muharram 1447 H"
  gregorianDate: string; // e.g. "26 Juni 2025"
  description: string;
  type: 'hari_raya' | 'puasa_wajib' | 'puasa_sunnah' | 'peringatan';
  khgtNote?: string;
}

export interface SurahFlowSection {
  ayatRange: string;
  title: string;
  coreMessage: string;
}

export interface QuranMappingItem {
  surahNumber: number;
  surahName: string;
  arabicName: string;
  meaning: string;
  revelationType: 'Makkiyyah' | 'Madaniyyah';
  numberOfAyahs: number;
  chronologicalOrder: number;
  juz: string;
  estimatedReadingMinutes: number; // 5-15 menit

  // 1. Pokok Kandungan
  pokokKandungan: {
    temaUtama: string;
    konteksDanLatarBelakang: string;
    urgensiMemahami: string;
  };

  // 2. Pelajaran & Hikmah Hidup
  pelajaranDanHikmah: string[];

  // 3. Hukum Islam yang Terkandung
  hukumIslam: {
    perintah: string[];
    larangan: string[];
    prinsipSyariah: string;
  };

  // 4. Keterkaitan Antar Surah (Munasabah)
  keterkaitanAntarSurah: {
    denganSebelumnya: string;
    denganSesudahnya: string;
    benangMerah: string;
  };

  // 5. Gambaran Besar Seluruh Quran & Peta Alur
  gambaranBesar: {
    posisiDalamQuran: string;
    petaAlurTema: SurahFlowSection[];
    kunciPesan: string;
  };
}

export interface MedicalDiagramLabel {
  id: string;
  title: string;
  desc: string;
  x: number; // percentage (0-100)
  y: number; // percentage (0-100)
}

export interface QuranMedicalEntry {
  id: string;
  title: string;
  arabicTerm?: string;
  latinScientificName?: string;
  category:
    | 'nutrisi-herbal'
    | 'biomekanika-ibadah'
    | 'kesehatan-mental'
    | 'embriologi-anatomi'
    | 'higienitas-pencegahan';
  categoryLabel: string;
  organSystems: ('jantung' | 'otak' | 'pencernaan' | 'imun' | 'tulang' | 'reproduksi' | 'kulit-mata')[];
  summary: string;

  // Al-Qur'an
  quranVerse: {
    surahNumber: number;
    surahName: string;
    ayahNumber: number | string;
    arabicText: string;
    transliteration: string;
    translation: string;
    tafsirBrief: string;
  };

  // Hadits Shahih
  hadith: {
    narrator: string;
    arabicText?: string;
    translation: string;
    grade: 'Shahih' | 'Hasan';
    context: string;
  };

  // Medis & Sains Modern
  modernScience: {
    keyCompounds: string[];
    biochemicalMechanism: string;
    clinicalBenefits: string[];
    modernResearchStudies: {
      journal: string;
      finding: string;
    }[];
  };

  // Panduan Praktis & Keamanan Medis
  practicalGuide: {
    recommendedUsage: string;
    dosageOrMethod: string;
    contraindicationsAndCautions: string[];
    lifestyleTips: string[];
  };

  // Infografis Visual Diagram Medis
  visualIllustration: {
    type: 'anatomy-flow' | 'bio-diagram' | 'biochemical-cell' | 'posture-biomechanics';
    caption: string;
    accentColor: string;
    diagramData: {
      title: string;
      subtitle: string;
      labels: MedicalDiagramLabel[];
    };
  };
}

export interface AudioTimestampMarker {
  id: string;
  seconds: number;
  formattedTime: string; // e.g. "04:15"
  label: string;
  ayahReference?: {
    surahNumber: number;
    ayahNumber: number;
  };
}

export interface KajianNoteVerseReference {
  surahNumber: number;
  surahName: string;
  ayahStart: number;
  ayahEnd?: number;
  noteSnippet?: string;
}

export interface KajianNote {
  id: string;
  title: string;
  ustadz: string;
  locationVenue?: string;
  date: string;
  time?: string;
  category: 'tafsir' | 'tadabbur' | 'tematik' | 'fiqih' | 'akhlaq' | 'sirah';
  categoryLabel: string;
  summary: string;
  content: string;
  verseReferences: KajianNoteVerseReference[];
  keyPoints: string[];
  amalanPraktis: string[];
  tags: string[];

  // Audio Note Integration
  hasAudio: boolean;
  audioId?: string;
  audioDurationSeconds?: number;
  audioMimeType?: string;
  audioDateRecorded?: string;
  audioMarkers?: AudioTimestampMarker[];

  isFavorite?: boolean;
  createdAt: number;
  updatedAt: number;
}

export type AppTab =
  | 'prayer-times'
  | 'qibla'
  | 'dzikir-doa'
  | 'tarjih-prayers'
  | 'memorize'
  | 'quran'
  | 'quran-mapping'
  | 'quran-memorize-shq'
  | 'quran-medis'
  | 'quran-notes'
  | 'khgt';


