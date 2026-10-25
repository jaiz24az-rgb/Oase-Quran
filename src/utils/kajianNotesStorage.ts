import { KajianNote } from '../types';

const DB_NAME = 'oase_kajian_notes_db';
const DB_VERSION = 1;
const STORE_NOTES = 'notes';
const STORE_AUDIO = 'audio_records';

export interface AudioRecord {
  id: string;
  noteId: string;
  blob: Blob;
  mimeType: string;
  duration: number;
  createdAt: number;
}

// Sample initial notes to provide rich context out-of-the-box
export const INITIAL_SAMPLE_NOTES: KajianNote[] = [
  {
    id: 'sample-kajian-1',
    title: 'Tafsir & Rahasia Tarbiyah Puasa Ramadhan',
    ustadz: 'Ustadz Dr. Nashiruddin, M.Ag.',
    locationVenue: 'Masjid Islamic Center / Halaqah Shubuh',
    date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    time: '05:30',
    category: 'tafsir',
    categoryLabel: 'Tafsir Al-Qur\'an',
    summary: 'Uraian mendalam makna ayat puasa, peningkatan ketaqwaan, kemudahan rukhshah bagi yang sakit/safar, dan diturunkannya Al-Qur\'an sebagai petunjuk dan pembeda.',
    content: `Bismillah. Catatan pengajian tafsir QS. Al-Baqarah ayat 183-185:

1. Makna "Kutiba 'Alaikumush Shiyam":
- Kata 'Kutiba' menunjukkan kewajiban yang telah digariskan dengan ketetapan kokoh.
- Puasa disyariatkan bukan untuk membebani fisik manusia, melainkan proses 'tarbiyah ruhiyah' (pendidikan jiwa) agar mencapai derajat La'allakum Tattaquun (Insan Bertaqwa).

2. Fiqih Kemudahan (Rukhshah):
- Bagi orang yang sakit atau sedang dalam safar (perjalanan jauh), syariat memberikan kelapangan untuk mengqadha di hari lain.
- Bagi orang yang sangat berat menjalankannya (lansia rentan / sakit menahun), wajib membayar fidyah memberi makan orang miskin.
- Kaidah agung: "Yuriidullaahu bikumul-yusra wa laa yuriidu bikumul-'usr" (Allah menghendaki kemudahan bagimu dan tidak menghendaki kesukaran).

3. Al-Qur'an dan Bulan Ramadhan:
- Syahrul Qur'an: Al-Qur'an diturunkan sebagai huda (petunjuk), bayyinat (penjelasan), dan furqan (pembeda yang haq dan batil).
- Ustadz menekankan agar setiap hari ada alokasi tilawah disertai tadabbur terjemahan, bukan sekadar khatam lafazh.`,
    verseReferences: [
      {
        surahNumber: 2,
        surahName: 'Al-Baqarah',
        ayahStart: 183,
        ayahEnd: 185,
        noteSnippet: 'Kewajiban puasa untuk mencapai taqwa, kemudahan rukhshah, dan turunnya Al-Qur\'an.',
      },
    ],
    keyPoints: [
      'Tujuan puncak ibadah puasa adalah melatih ketakwaan dan muraqabatullah (merasa diawasi Allah).',
      'Syariat Islam dibangun atas asas kemudahan (Taysir), bukan beban kepayahan.',
      'Ramadhan adalah bulan penguatan interaksi akal dan hati dengan Al-Qur\'an.',
    ],
    amalanPraktis: [
      'Menyusun target tilawah harian 1 juz + tadabbur 1 lembar terjemahan.',
      'Memperbanyak doa di waktu sahur dan menjelang berbuka puasa.',
      'Menjaga lisan dari perkataan sia-sia saat berpuasa.',
    ],
    tags: ['puasa', 'ramadhan', 'tafsir', 'al-baqarah'],
    hasAudio: false,
    audioDurationSeconds: 0,
    audioMarkers: [
      {
        id: 'm1',
        seconds: 45,
        formattedTime: '00:45',
        label: 'Pembukaan & Makna Taqwa di ayat 183',
        ayahReference: { surahNumber: 2, ayahNumber: 183 },
      },
      {
        id: 'm2',
        seconds: 240,
        formattedTime: '04:00',
        label: 'Prinsip Kemudahan Agama di ayat 185',
        ayahReference: { surahNumber: 2, ayahNumber: 185 },
      },
    ],
    isFavorite: true,
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'sample-kajian-2',
    title: '4 Karakter Calon Penghuni Surga Seluas Langit dan Bumi',
    ustadz: 'Buya Yahya',
    locationVenue: 'Kajian Rutin Majelis Ilmu / Siaran Tafsir',
    date: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0],
    time: '20:00',
    category: 'tadabbur',
    categoryLabel: 'Tadabbur Ayat',
    summary: 'Bedah QS. Ali \'Imran 133-136 mengenai seruan bersegera memohon ampunan Allah dan 4 amalan utama: infak lapang & sempit, menahan amarah, memaafkan manusia, dan segera bertaubat.',
    content: `Ringkasan Tadabbur QS. Ali 'Imran 133-134:

Ayat 133 mengajak manusia berpacu (Wa Saari'uu) menuju maghfirah Allah dan surga yang luasnya membentang seluas langit dan bumi yang dipersiapkan khusus bagi orang-orang bertaqwa (Al-Muttaqin).

Karakteristik Muttaqin yang diurai dalam pengajian:
1. "Alladziina yunfiquuna fis-sarraa'i wadh-dharraa'":
- Berinfak dalam segala situasi: saat rezeki sedang lapang maupun saat sedang sempit.
- Infak di waktu sempit adalah bukti ketulusan iman bahwa rezeki bersumber dari Allah.

2. "Wal-kaadzimiinal-ghaizh":
- Mampu menahan gejolak amarah ketika sedang mampu melampiaskannya.
- Al-Ghaizh adalah kemarahan yang mendidih di dada.

3. "Wal-'aafiina 'anin-naas":
- Bukan hanya menahan marah, tetapi berlapang dada memaafkan kesalahan orang lain sebelum orang tersebut meminta maaf.
- Allah mencintai orang-orang yang berbuat kebaikan (Al-Muhsinin).

4. "Walladziina idzaa fa'aluu faahisyatan... dzakarullaah":
- Jika tergelincir berbuat dosa atau menzalimi diri sendiri, segera mengingat Allah dan memohon ampun atas dosa-dosa mereka.`,
    verseReferences: [
      {
        surahNumber: 3,
        surahName: 'Ali \'Imran',
        ayahStart: 133,
        ayahEnd: 136,
        noteSnippet: 'Bersegera meraih ampunan dan surga, sifat-sifat muttaqin: dermawan, penahan marah, pemaaf, dan taubat.',
      },
    ],
    keyPoints: [
      'Jangan menunda taubat; bersegeralah menyambut pintu ampunan Allah.',
      'Kedermawanan sejati teruji saat kondisi ekonomi sedang sulit.',
      'Kekuatan jiwa tertinggi seorang mukmin tercermin dari kemampuannya memaafkan.',
    ],
    amalanPraktis: [
      'Menyiapkan kotak infak subuh di rumah untuk sedekah istiqamah walau seribu rupiah.',
      'Melatih menahan amarah dengan berwudhu dan mengubah posisi (duduk/berbaring).',
      'Memaafkan semua kesalahan orang lain setiap kali sebelum tidur.',
    ],
    tags: ['surga', 'sedekah', 'akhlak', 'ali-imran'],
    hasAudio: false,
    audioDurationSeconds: 0,
    audioMarkers: [],
    isFavorite: false,
    createdAt: Date.now() - 86400000 * 5,
    updatedAt: Date.now() - 86400000 * 5,
  },
];

// Open IndexedDB instance safely
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this environment'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Notes store
      if (!db.objectStoreNames.contains(STORE_NOTES)) {
        const notesStore = db.createObjectStore(STORE_NOTES, { keyPath: 'id' });
        notesStore.createIndex('date', 'date', { unique: false });
        notesStore.createIndex('category', 'category', { unique: false });
        notesStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }

      // Audio store
      if (!db.objectStoreNames.contains(STORE_AUDIO)) {
        const audioStore = db.createObjectStore(STORE_AUDIO, { keyPath: 'id' });
        audioStore.createIndex('noteId', 'noteId', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Fallback to localStorage for notes
const LOCAL_STORAGE_KEY = 'oase_kajian_notes_v1';

function getLocalNotesFallback(): KajianNote[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_NOTES));
      return INITIAL_SAMPLE_NOTES;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_SAMPLE_NOTES;
  }
}

function saveLocalNotesFallback(notes: KajianNote[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(notes));
  } catch (err) {
    console.warn('Failed saving notes to localStorage fallback', err);
  }
}

// Public API
export async function getAllKajianNotes(): Promise<KajianNote[]> {
  try {
    const db = await openDatabase();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NOTES, 'readonly');
      const store = tx.objectStore(STORE_NOTES);
      const req = store.getAll();

      req.onsuccess = () => {
        let results: KajianNote[] = req.result || [];
        if (results.length === 0) {
          // Seed initial sample notes into IndexedDB
          seedSampleNotes(db).then((seeded) => resolve(seeded));
        } else {
          // Sort by updatedAt desc
          results.sort((a, b) => b.updatedAt - a.updatedAt);
          resolve(results);
        }
      };

      req.onerror = () => {
        resolve(getLocalNotesFallback());
      };
    });
  } catch {
    return getLocalNotesFallback();
  }
}

async function seedSampleNotes(db: IDBDatabase): Promise<KajianNote[]> {
  try {
    const tx = db.transaction(STORE_NOTES, 'readwrite');
    const store = tx.objectStore(STORE_NOTES);
    for (const note of INITIAL_SAMPLE_NOTES) {
      store.put(note);
    }
    return new Promise((resolve) => {
      tx.oncomplete = () => {
        saveLocalNotesFallback(INITIAL_SAMPLE_NOTES);
        resolve(INITIAL_SAMPLE_NOTES);
      };
      tx.onerror = () => resolve(INITIAL_SAMPLE_NOTES);
    });
  } catch {
    return INITIAL_SAMPLE_NOTES;
  }
}

export async function saveKajianNote(note: KajianNote): Promise<void> {
  const updatedNote = {
    ...note,
    updatedAt: Date.now(),
  };

  // Sync to localStorage
  try {
    const current = getLocalNotesFallback();
    const idx = current.findIndex((n) => n.id === updatedNote.id);
    if (idx >= 0) {
      current[idx] = updatedNote;
    } else {
      current.unshift(updatedNote);
    }
    saveLocalNotesFallback(current);
  } catch {
    // ignore
  }

  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NOTES, 'readwrite');
      const store = tx.objectStore(STORE_NOTES);
      const req = store.put(updatedNote);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Saved only to localStorage fallback', err);
  }
}

export async function deleteKajianNote(id: string): Promise<void> {
  // Sync to localStorage
  try {
    const current = getLocalNotesFallback().filter((n) => n.id !== id);
    saveLocalNotesFallback(current);
  } catch {
    // ignore
  }

  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_NOTES, STORE_AUDIO], 'readwrite');
      const notesStore = tx.objectStore(STORE_NOTES);
      const audioStore = tx.objectStore(STORE_AUDIO);

      notesStore.delete(id);

      // Also clean up any audio belonging to this note
      const audioIndex = audioStore.index('noteId');
      const audioReq = audioIndex.getAll(id);
      audioReq.onsuccess = () => {
        const records: AudioRecord[] = audioReq.result || [];
        records.forEach((r) => audioStore.delete(r.id));
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('Deleted from localStorage only', err);
  }
}

// Audio Blob Storage in IndexedDB
export async function saveKajianAudioBlob(record: AudioRecord): Promise<void> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_AUDIO, 'readwrite');
      const store = tx.objectStore(STORE_AUDIO);
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('Failed to save audio blob to IndexedDB', err);
    throw err;
  }
}

export async function getKajianAudioBlob(audioId: string): Promise<Blob | null> {
  try {
    const db = await openDatabase();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_AUDIO, 'readonly');
      const store = tx.objectStore(STORE_AUDIO);
      const req = store.get(audioId);
      req.onsuccess = () => {
        const record = req.result as AudioRecord | undefined;
        if (record && record.blob) {
          resolve(record.blob);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function deleteKajianAudioBlob(audioId: string): Promise<void> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_AUDIO, 'readwrite');
      const store = tx.objectStore(STORE_AUDIO);
      const req = store.delete(audioId);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Could not delete audio blob', err);
  }
}
