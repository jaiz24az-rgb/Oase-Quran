import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  Mic,
  MicOff,
  Square,
  Pause,
  Play,
  RotateCcw,
  Upload,
  Plus,
  Trash2,
  Edit3,
  Bookmark,
  BookmarkCheck,
  Search,
  Pin,
  Share2,
  Copy,
  Check,
  Download,
  Calendar,
  User,
  MapPin,
  Tag,
  Clock,
  Sparkles,
  Layers,
  ChevronRight,
  ExternalLink,
  Volume2,
  X,
  FileText,
  Heart,
} from 'lucide-react';
import { KajianNote, KajianNoteVerseReference, AudioTimestampMarker } from '../types';
import { SURAH_LIST } from '../data/quranData';
import {
  getAllKajianNotes,
  saveKajianNote,
  deleteKajianNote,
  saveKajianAudioBlob,
  getKajianAudioBlob,
  deleteKajianAudioBlob,
} from '../utils/kajianNotesStorage';
import { useKajianAudioRecorder, formatAudioSeconds } from '../utils/useKajianAudioRecorder';
import { KajianAudioPlayer } from './KajianAudioPlayer';
import { KajianVerseAccordion } from './KajianVerseAccordion';

interface KajianNotesViewProps {
  onNavigateToQuran: (surahNumber: number, ayahNumber: number) => void;
  initialSurahNumber?: number;
  initialAyahNumber?: number;
  onClose?: () => void;
}

const CATEGORIES: { id: KajianNote['category']; label: string }[] = [
  { id: 'tafsir', label: 'Tafsir Al-Qur\'an' },
  { id: 'tadabbur', label: 'Tadabbur Ayat' },
  { id: 'tematik', label: 'Tematik & Aqidah' },
  { id: 'fiqih', label: 'Fiqih Ibadah' },
  { id: 'akhlaq', label: 'Akhlaq & Tazkiyah' },
  { id: 'sirah', label: 'Sirah Nabawiyah' },
];

export const KajianNotesView: React.FC<KajianNotesViewProps> = ({
  onNavigateToQuran,
  initialSurahNumber,
  initialAyahNumber,
  onClose,
}) => {
  const [notes, setNotes] = useState<KajianNote[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedNote, setSelectedNote] = useState<KajianNote | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterAudioOnly, setFilterAudioOnly] = useState<boolean>(false);
  const [copiedStatus, setCopiedStatus] = useState<boolean>(false);

  // Active audio blob state for current note
  const [activeAudioBlob, setActiveAudioBlob] = useState<Blob | null>(null);

  // Audio Recorder hook for live recording while taking notes
  const recorder = useKajianAudioRecorder();

  // Temporary edit state
  const [editTitle, setEditTitle] = useState<string>('');
  const [editUstadz, setEditUstadz] = useState<string>('');
  const [editVenue, setEditVenue] = useState<string>('');
  const [editDate, setEditDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [editTime, setEditTime] = useState<string>('19:30');
  const [editCategory, setEditCategory] = useState<KajianNote['category']>('tafsir');
  const [editSummary, setEditSummary] = useState<string>('');
  const [editContent, setEditContent] = useState<string>('');
  const [editVerseReferences, setEditVerseReferences] = useState<KajianNoteVerseReference[]>([]);
  const [editKeyPoints, setEditKeyPoints] = useState<string[]>([]);
  const [editAmalanPraktis, setEditAmalanPraktis] = useState<string[]>([]);
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editAudioMarkers, setEditAudioMarkers] = useState<AudioTimestampMarker[]>([]);

  // Temp inputs for adding verses / points
  const [newSurahNum, setNewSurahNum] = useState<number>(initialSurahNumber || 1);
  const [newAyahStart, setNewAyahStart] = useState<number>(initialAyahNumber || 1);
  const [newAyahEnd, setNewAyahEnd] = useState<number>(initialAyahNumber || 1);
  const [newVerseSnippet, setNewVerseSnippet] = useState<string>('');
  const [newPointInput, setNewPointInput] = useState<string>('');
  const [newAmalanInput, setNewAmalanInput] = useState<string>('');
  const [newTagInput, setNewTagInput] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const contentTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Load notes on mount
  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    setIsLoading(true);
    const data = await getAllKajianNotes();
    setNotes(data);
    setIsLoading(false);

    // If initialSurahNumber was provided, select or create note for it
    if (initialSurahNumber) {
      const match = data.find((n) =>
        n.verseReferences.some((v) => v.surahNumber === initialSurahNumber)
      );
      if (match) {
        selectNote(match);
      } else {
        handleStartNewNote(initialSurahNumber, initialAyahNumber);
      }
    } else if (data.length > 0 && !selectedNote) {
      selectNote(data[0]);
    }
  };

  const selectNote = async (note: KajianNote) => {
    setSelectedNote(note);
    setIsEditing(false);
    setActiveAudioBlob(null);

    if (note.hasAudio && note.audioId) {
      const blob = await getKajianAudioBlob(note.audioId);
      setActiveAudioBlob(blob);
    }
  };

  const handleStartNewNote = (surahNum?: number, ayahNum?: number) => {
    const targetSurah = surahNum
      ? SURAH_LIST.find((s) => s.number === surahNum)
      : SURAH_LIST[0];

    const defaultVerse: KajianNoteVerseReference[] = targetSurah
      ? [
          {
            surahNumber: targetSurah.number,
            surahName: targetSurah.englishName,
            ayahStart: ayahNum || 1,
            ayahEnd: ayahNum || 1,
            noteSnippet: `Uraian ayat ${ayahNum || 1}`,
          },
        ]
      : [];

    const newNoteId = `kajian-${Date.now()}`;
    const newDraft: KajianNote = {
      id: newNoteId,
      title: targetSurah ? `Kajian QS. ${targetSurah.englishName} (${targetSurah.name})` : 'Catatan Kajian Pengajian Baru',
      ustadz: '',
      locationVenue: '',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      category: 'tafsir',
      categoryLabel: 'Tafsir Al-Qur\'an',
      summary: '',
      content: '',
      verseReferences: defaultVerse,
      keyPoints: [''],
      amalanPraktis: [''],
      tags: targetSurah ? [targetSurah.englishName.toLowerCase()] : [],
      hasAudio: false,
      audioDurationSeconds: 0,
      audioMarkers: [],
      isFavorite: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    setSelectedNote(newDraft);
    populateEditForm(newDraft);
    setIsEditing(true);
    setActiveAudioBlob(null);
  };

  const populateEditForm = (note: KajianNote) => {
    setEditTitle(note.title);
    setEditUstadz(note.ustadz);
    setEditVenue(note.locationVenue || '');
    setEditDate(note.date);
    setEditTime(note.time || '19:30');
    setEditCategory(note.category);
    setEditSummary(note.summary);
    setEditContent(note.content);
    setEditVerseReferences([...note.verseReferences]);
    setEditKeyPoints(note.keyPoints.length > 0 ? [...note.keyPoints] : ['']);
    setEditAmalanPraktis(note.amalanPraktis.length > 0 ? [...note.amalanPraktis] : ['']);
    setEditTags([...note.tags]);
    setEditAudioMarkers(note.audioMarkers ? [...note.audioMarkers] : []);
  };

  const handleEditActiveNote = () => {
    if (!selectedNote) return;
    populateEditForm(selectedNote);
    setIsEditing(true);
  };

  const handleSaveNote = async () => {
    if (!selectedNote) return;

    const catObj = CATEGORIES.find((c) => c.id === editCategory);

    const updated: KajianNote = {
      ...selectedNote,
      title: editTitle.trim() || 'Catatan Kajian Tanpa Judul',
      ustadz: editUstadz.trim(),
      locationVenue: editVenue.trim(),
      date: editDate,
      time: editTime,
      category: editCategory,
      categoryLabel: catObj ? catObj.label : 'Kajian',
      summary: editSummary.trim(),
      content: editContent.trim(),
      verseReferences: editVerseReferences,
      keyPoints: editKeyPoints.map((p) => p.trim()).filter(Boolean),
      amalanPraktis: editAmalanPraktis.map((a) => a.trim()).filter(Boolean),
      tags: editTags.map((t) => t.trim()).filter(Boolean),
      audioMarkers: editAudioMarkers,
      updatedAt: Date.now(),
    };

    await saveKajianNote(updated);

    // Update list
    setNotes((prev) => {
      const idx = prev.findIndex((n) => n.id === updated.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }
      return [updated, ...prev];
    });

    setSelectedNote(updated);
    setIsEditing(false);
  };

  const handleDeleteNote = async (noteId: string) => {
    if (confirm('Hapus catatan pengajian ini beserta rekaman audio yang tersimpan?')) {
      await deleteKajianNote(noteId);
      const remaining = notes.filter((n) => n.id !== noteId);
      setNotes(remaining);
      if (selectedNote?.id === noteId) {
        setSelectedNote(remaining.length > 0 ? remaining[0] : null);
        setIsEditing(false);
        setActiveAudioBlob(null);
      }
    }
  };

  // Add verse reference to edit form
  const handleAddVerseReference = () => {
    const surah = SURAH_LIST.find((s) => s.number === newSurahNum);
    if (!surah) return;

    const ref: KajianNoteVerseReference = {
      surahNumber: surah.number,
      surahName: surah.englishName,
      ayahStart: Number(newAyahStart) || 1,
      ayahEnd: Number(newAyahEnd) || Number(newAyahStart) || 1,
      noteSnippet: newVerseSnippet.trim(),
    };

    setEditVerseReferences([...editVerseReferences, ref]);
    setNewVerseSnippet('');
  };

  const handleRemoveVerseReference = (idx: number) => {
    setEditVerseReferences(editVerseReferences.filter((_, i) => i !== idx));
  };

  // Live Audio Recording Handlers
  const handleFinishRecording = async () => {
    const result = await recorder.stopRecording();
    if (!result || !selectedNote) return;

    const audioId = `audio-${Date.now()}`;
    await saveKajianAudioBlob({
      id: audioId,
      noteId: selectedNote.id,
      blob: result.blob,
      mimeType: result.blob.type,
      duration: result.duration,
      createdAt: Date.now(),
    });

    const updatedNote: KajianNote = {
      ...selectedNote,
      hasAudio: true,
      audioId,
      audioDurationSeconds: result.duration,
      audioMimeType: result.blob.type,
      audioDateRecorded: new Date().toISOString(),
      updatedAt: Date.now(),
    };

    await saveKajianNote(updatedNote);
    setSelectedNote(updatedNote);
    setActiveAudioBlob(result.blob);
    setNotes((prev) => prev.map((n) => (n.id === updatedNote.id ? updatedNote : n)));
  };

  const handleInsertTimestampAtCursor = () => {
    const formatted = recorder.isRecording
      ? formatAudioSeconds(recorder.durationSeconds)
      : '00:00';
    const tag = ` [⏱️ ${formatted}] `;

    // Insert into content
    if (contentTextareaRef.current) {
      const textarea = contentTextareaRef.current;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const current = editContent;
      const updated = current.substring(0, start) + tag + current.substring(end);
      setEditContent(updated);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + tag.length;
        textarea.focus();
      }, 0);
    } else {
      setEditContent((prev) => prev + tag);
    }

    // Also add to audio markers
    const newMarker: AudioTimestampMarker = {
      id: `marker-${Date.now()}`,
      seconds: recorder.durationSeconds,
      formattedTime: formatted,
      label: `Poin pembahasan pengajian`,
    };
    setEditAudioMarkers((prev) => [...prev, newMarker]);
  };

  const handleUploadAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !selectedNote) return;

    const file = files[0];
    try {
      const res = await recorder.loadAudioFile(file);
      const audioId = `audio-uploaded-${Date.now()}`;

      await saveKajianAudioBlob({
        id: audioId,
        noteId: selectedNote.id,
        blob: res.blob,
        mimeType: file.type || 'audio/mp3',
        duration: res.duration,
        createdAt: Date.now(),
      });

      const updatedNote: KajianNote = {
        ...selectedNote,
        hasAudio: true,
        audioId,
        audioDurationSeconds: res.duration,
        audioMimeType: file.type || 'audio/mp3',
        audioDateRecorded: new Date().toISOString(),
        updatedAt: Date.now(),
      };

      await saveKajianNote(updatedNote);
      setSelectedNote(updatedNote);
      setActiveAudioBlob(res.blob);
      setNotes((prev) => prev.map((n) => (n.id === updatedNote.id ? updatedNote : n)));
    } catch (err) {
      alert('Gagal mengunggah file rekaman: ' + String(err));
    }
  };

  const handleDeleteAudio = async () => {
    if (!selectedNote || !selectedNote.audioId) return;
    if (confirm('Hapus rekaman audio dari catatan ini?')) {
      await deleteKajianAudioBlob(selectedNote.audioId);
      const updatedNote: KajianNote = {
        ...selectedNote,
        hasAudio: false,
        audioId: undefined,
        audioDurationSeconds: 0,
        audioMarkers: [],
        updatedAt: Date.now(),
      };
      await saveKajianNote(updatedNote);
      setSelectedNote(updatedNote);
      setActiveAudioBlob(null);
      setNotes((prev) => prev.map((n) => (n.id === updatedNote.id ? updatedNote : n)));
    }
  };

  // Share & Export helpers
  const handleCopySummary = () => {
    if (!selectedNote) return;

    let text = `📖 *CATATAN KAJIAN AL-QUR'AN*\n`;
    text += `*Judul:* ${selectedNote.title}\n`;
    if (selectedNote.ustadz) text += `*Pemateri:* ${selectedNote.ustadz}\n`;
    text += `*Waktu:* ${selectedNote.date} ${selectedNote.time || ''}\n`;
    if (selectedNote.locationVenue) text += `*Tempat:* ${selectedNote.locationVenue}\n`;
    text += `*Kategori:* ${selectedNote.categoryLabel}\n\n`;

    if (selectedNote.verseReferences.length > 0) {
      text += `📜 *Ayat yang Dibahas:*\n`;
      selectedNote.verseReferences.forEach((v) => {
        text += `- QS. ${v.surahName} (${v.surahNumber}): ${v.ayahStart}${v.ayahEnd && v.ayahEnd !== v.ayahStart ? ` - ${v.ayahEnd}` : ''}\n`;
      });
      text += `\n`;
    }

    if (selectedNote.summary) {
      text += `💡 *Intisari:*\n${selectedNote.summary}\n\n`;
    }

    if (selectedNote.keyPoints.length > 0) {
      text += `⭐ *Poin-Poin Penting:*\n`;
      selectedNote.keyPoints.forEach((p, i) => {
        text += `${i + 1}. ${p}\n`;
      });
      text += `\n`;
    }

    if (selectedNote.amalanPraktis.length > 0) {
      text += `🤲 *Amalan / Faedah Praktis:*\n`;
      selectedNote.amalanPraktis.forEach((a, i) => {
        text += `• ${a}\n`;
      });
      text += `\n`;
    }

    if (selectedNote.content) {
      text += `📝 *Uraian Catatan:*\n${selectedNote.content}\n\n`;
    }

    text += `_Dicatat melalui Oase-Muslim: Aplikasi Muslim Terpadu_`;

    navigator.clipboard.writeText(text).then(() => {
      setCopiedStatus(true);
      setTimeout(() => setCopiedStatus(false), 2500);
    });
  };

  const handleDownloadText = () => {
    if (!selectedNote) return;

    let text = `# ${selectedNote.title}\n\n`;
    text += `Pemateri: ${selectedNote.ustadz || '-'}\n`;
    text += `Tanggal: ${selectedNote.date} ${selectedNote.time || ''}\n`;
    text += `Lokasi: ${selectedNote.locationVenue || '-'}\n`;
    text += `Kategori: ${selectedNote.categoryLabel}\n\n`;

    text += `## Ayat Al-Qur'an Terkait\n`;
    selectedNote.verseReferences.forEach((v) => {
      text += `- QS. ${v.surahName} (${v.surahNumber}): ${v.ayahStart}-${v.ayahEnd || v.ayahStart}\n`;
    });
    text += `\n`;

    text += `## Intisari Kajian\n${selectedNote.summary}\n\n`;
    text += `## Uraian Lengkap\n${selectedNote.content}\n\n`;

    text += `## Poin Penting\n`;
    selectedNote.keyPoints.forEach((p, i) => {
      text += `${i + 1}. ${p}\n`;
    });
    text += `\n`;

    text += `## Amalan Praktis\n`;
    selectedNote.amalanPraktis.forEach((a) => {
      text += `- ${a}\n`;
    });

    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Catatan_Kajian_${selectedNote.title.replace(/\s+/g, '_')}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Filtered notes
  const filteredNotes = notes.filter((note) => {
    if (selectedCategory !== 'all' && note.category !== selectedCategory) return false;
    if (filterAudioOnly && !note.hasAudio) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = note.title.toLowerCase().includes(q);
      const matchUstadz = note.ustadz.toLowerCase().includes(q);
      const matchSummary = note.summary.toLowerCase().includes(q);
      const matchContent = note.content.toLowerCase().includes(q);
      const matchSurah = note.verseReferences.some(
        (v) => v.surahName.toLowerCase().includes(q) || String(v.surahNumber) === q
      );
      const matchTags = note.tags.some((t) => t.toLowerCase().includes(q));
      return matchTitle || matchUstadz || matchSummary || matchContent || matchSurah || matchTags;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner Toolbar */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold text-xs sm:text-sm uppercase tracking-wider">
            <BookOpen className="w-4 h-4" />
            <span>Kajian & Tadabbur Al-Qur'an</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            Catatan Pengajian & Audio Note Terpadu
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Mencatat dan mengurai pesan Al-Qur'an saat pengajian/kajian, rekam audio ceramah secara langsung, dan terhubung instan dengan Mushaf.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
          {/* Create New Note Button */}
          <button
            onClick={() => handleStartNewNote()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer hover:scale-102 active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>Catatan Kajian Baru</span>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              title="Tutup Halaman Catatan"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Floating Live Audio Recorder Banner when recording is active */}
      {recorder.isRecording && (
        <div className="sticky top-16 z-30 bg-emerald-950 text-white rounded-2xl p-4 shadow-xl border-2 border-emerald-500 animate-in slide-in-from-top-2 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500"></span>
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-rose-300 uppercase tracking-wider">
                    Sedang Merekam Suara Pengajian
                  </span>
                  <span className="font-mono text-sm font-bold text-white bg-emerald-900 px-2 py-0.5 rounded-md border border-emerald-700">
                    {recorder.formattedDuration}
                  </span>
                </div>
                <p className="text-[11px] text-emerald-300/80">
                  Anda dapat terus mengetik catatan di bawah secara bersamaan tanpa terganggu.
                </p>
              </div>
            </div>

            {/* Live Volume Level Wave Indicator */}
            <div className="hidden sm:flex items-center gap-1 h-6 px-3 bg-emerald-900/60 rounded-lg border border-emerald-700/60">
              <span className="text-[10px] text-emerald-400 mr-1 font-mono">MIC:</span>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((bar) => {
                const isActive = recorder.volumeLevel > bar * 11;
                return (
                  <span
                    key={bar}
                    className={`w-1 rounded-full transition-all duration-75 ${
                      isActive ? 'bg-emerald-400 h-5' : 'bg-emerald-800 h-1.5'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Action Buttons for Recorder */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-emerald-800/80 flex-wrap">
            <div className="flex items-center gap-2">
              {/* Insert Timestamp Pin at Cursor */}
              <button
                onClick={handleInsertTimestampAtCursor}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow-xs transition-transform active:scale-95 cursor-pointer"
                title="Sematkan menit rekaman ini ke dalam teks catatan"
              >
                <Pin className="w-3.5 h-3.5 text-slate-950" />
                <span>📌 Tandai Waktu ({recorder.formattedDuration})</span>
              </button>

              {/* Pause / Resume */}
              {recorder.isPaused ? (
                <button
                  onClick={recorder.resumeRecording}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Lanjutkan Rekam</span>
                </button>
              ) : (
                <button
                  onClick={recorder.pauseRecording}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-emerald-200 text-xs font-semibold border border-emerald-700 cursor-pointer"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>Jeda</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={recorder.cancelRecording}
                className="px-3 py-1.5 rounded-lg text-xs text-rose-300 hover:bg-rose-950/50 hover:text-rose-200 transition-colors cursor-pointer"
              >
                Batalkan
              </button>

              <button
                onClick={handleFinishRecording}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Selesai & Simpan Suara</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Left Notes Directory & Right Note Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: List of Notes & Filter (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          {/* Search & Filter Card */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari tema, ustadz, surah..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-emerald-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-xs text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Category Segmented Scroll */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                Semua ({notes.length})
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Audio filter toggle */}
            <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100 dark:border-slate-700">
              <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filterAudioOnly}
                  onChange={(e) => setFilterAudioOnly(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Hanya yang ada audio note</span>
              </label>
              <span className="text-[11px] text-slate-400">
                {filteredNotes.length} Catatan
              </span>
            </div>
          </div>

          {/* Notes List */}
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {isLoading ? (
              <div className="p-8 text-center text-xs text-slate-400 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                Memuat catatan pengajian...
              </div>
            ) : filteredNotes.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tidak ada catatan yang sesuai filter.
                </p>
                <button
                  onClick={() => handleStartNewNote()}
                  className="text-xs text-emerald-600 hover:underline font-bold"
                >
                  + Tulis Catatan Kajian Pertama
                </button>
              </div>
            ) : (
              filteredNotes.map((note) => {
                const isSelected = selectedNote?.id === note.id;
                return (
                  <div
                    key={note.id}
                    onClick={() => selectNote(note)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer text-left ${
                      isSelected
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-500 shadow-sm'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 line-clamp-1">
                        {note.title}
                      </h4>
                      {note.hasAudio && (
                        <span
                          className="flex items-center gap-1 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-300 shrink-0"
                          title="Memiliki rekaman audio suara pengajian"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>{formatAudioSeconds(note.audioDurationSeconds || 0)}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                      {note.ustadz && (
                        <>
                          <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
                            {note.ustadz}
                          </span>
                          <span>•</span>
                        </>
                      )}
                      <span>{note.date}</span>
                    </div>

                    {/* Verses chips */}
                    {note.verseReferences.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {note.verseReferences.map((v, i) => (
                          <span
                            key={i}
                            className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-100/70 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200"
                          >
                            QS. {v.surahName}: {v.ayahStart}{v.ayahEnd && v.ayahEnd !== v.ayahStart ? `-${v.ayahEnd}` : ''}
                          </span>
                        ))}
                      </div>
                    )}

                    {note.summary && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mt-1.5">
                        {note.summary}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Note Canvas & Editor (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {!selectedNote ? (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-12 border border-slate-200 dark:border-slate-700 text-center space-y-3">
              <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
              <h3 className="font-bold text-base text-slate-800 dark:text-slate-200">
                Pilih atau Buat Catatan Kajian
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Uraikan hikmah ayat Al-Qur'an saat menghadiri pengajian dan rekam audio penjelasan ustadz secara langsung.
              </p>
              <button
                onClick={() => handleStartNewNote()}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                + Mulai Tulis Catatan Baru
              </button>
            </div>
          ) : isEditing ? (
            /* ================= EDIT MODE ================= */
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-emerald-600" />
                  <span>Editor Catatan Pengajian & Tadabbur</span>
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleSaveNote}
                    className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </div>

              {/* Title, Ustadz, Venue */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Judul Pengajian / Tema Pembahasan
                  </label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Contoh: Tafsir QS. Al-Baqarah 183-185: Hakikat Taqwa Melalui Puasa"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Pemateri / Ustadz
                  </label>
                  <input
                    type="text"
                    value={editUstadz}
                    onChange={(e) => setEditUstadz(e.target.value)}
                    placeholder="Contoh: Ustadz Adi Hidayat / Buya Yahya"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tempat / Majelis / Kanal
                  </label>
                  <input
                    type="text"
                    value={editVenue}
                    onChange={(e) => setEditVenue(e.target.value)}
                    placeholder="Contoh: Masjid Al-Barkah / Kajian Shubuh"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal & Waktu
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-emerald-500"
                    />
                    <input
                      type="time"
                      value={editTime}
                      onChange={(e) => setEditTime(e.target.value)}
                      className="w-28 px-2 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Kategori Pengajian
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as KajianNote['category'])}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-emerald-500"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quran Verse Linker Section */}
              <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-emerald-600" />
                    <span>Tautan Ayat Al-Qur'an yang Dibahas ({editVerseReferences.length})</span>
                  </h4>
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400">
                    Otomatis menampilkan ayat Arab, tajwid, dan terjemahan
                  </span>
                </div>

                {/* Existing linked verses list */}
                {editVerseReferences.length > 0 && (
                  <div className="space-y-2">
                    {editVerseReferences.map((ref, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-800/60 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            QS. {ref.surahName} ({ref.surahNumber}): {ref.ayahStart}{ref.ayahEnd && ref.ayahEnd !== ref.ayahStart ? `-${ref.ayahEnd}` : ''}
                          </span>
                          {ref.noteSnippet && (
                            <span className="text-slate-500 truncate max-w-xs">
                              • {ref.noteSnippet}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveVerseReference(idx)}
                          className="text-rose-500 hover:text-rose-700 p-1"
                          title="Hapus referensi ayat ini"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add new verse picker */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end pt-2 border-t border-emerald-200/60 dark:border-emerald-800/60">
                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-0.5">
                      Pilih Surah
                    </label>
                    <select
                      value={newSurahNum}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setNewSurahNum(val);
                        setNewAyahStart(1);
                        setNewAyahEnd(1);
                      }}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
                    >
                      {SURAH_LIST.map((s) => (
                        <option key={s.number} value={s.number}>
                          {s.number}. {s.englishName} ({s.numberOfAyahs} Ayat)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-0.5">
                      Ayat Awal
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={SURAH_LIST.find((s) => s.number === newSurahNum)?.numberOfAyahs || 286}
                      value={newAyahStart}
                      onChange={(e) => setNewAyahStart(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-0.5">
                      Ayat Akhir
                    </label>
                    <input
                      type="number"
                      min={newAyahStart}
                      max={SURAH_LIST.find((s) => s.number === newSurahNum)?.numberOfAyahs || 286}
                      value={newAyahEnd}
                      onChange={(e) => setNewAyahEnd(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <button
                      type="button"
                      onClick={handleAddVerseReference}
                      className="w-full py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
                    >
                      + Tautkan Ayat
                    </button>
                  </div>
                </div>
              </div>

              {/* Summary / Intisari */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Intisari & Ringkasan Kajian Singkat
                </label>
                <textarea
                  rows={2}
                  value={editSummary}
                  onChange={(e) => setEditSummary(e.target.value)}
                  placeholder="Ringkasan 1-2 paragraf mengenai inti pesan yang disampaikan pemateri..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-emerald-500 leading-relaxed"
                />
              </div>

              {/* Full Content Notes with Quick Audio Timestamp Button */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Isi Uraian & Catatan Kajian Lengkap
                  </label>

                  <div className="flex items-center gap-2">
                    {recorder.isRecording && (
                      <button
                        type="button"
                        onClick={handleInsertTimestampAtCursor}
                        className="px-2 py-1 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                        title="Sematkan menit audio rekaman di posisi kursor"
                      >
                        <Pin className="w-3 h-3" />
                        <span>Sematkan Menit [{recorder.formattedDuration}]</span>
                      </button>
                    )}
                  </div>
                </div>

                <textarea
                  ref={contentTextareaRef}
                  rows={10}
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  placeholder="Ketik catatan pengajian di sini. Anda dapat mencatat poin-poin penjelasan ustadz, asbabun nuzul, tafsir lafazh, hikmah, dan tanya jawab..."
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-emerald-500 font-mono leading-relaxed"
                />
              </div>

              {/* Key Points (Poin-Poin Penting) */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Poin-Poin Pokok / Faedah Kajian
                </label>
                {editKeyPoints.map((point, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <span className="w-5 text-right font-mono text-xs text-slate-400">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={point}
                      onChange={(e) => {
                        const copy = [...editKeyPoints];
                        copy[idx] = e.target.value;
                        setEditKeyPoints(copy);
                      }}
                      placeholder="Tuliskan poin faedah..."
                      className="flex-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setEditKeyPoints(editKeyPoints.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-500 text-xs px-2"
                    >
                      ✕
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setEditKeyPoints([...editKeyPoints, ''])}
                  className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  + Tambah Poin Pokok
                </button>
              </div>

              {/* Actionable Takeaways (Amalan Praktis) */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Amalan Praktis / Tindak Lanjut Pasca Pengajian
                </label>
                {editAmalanPraktis.map((action, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <span className="w-5 text-right text-emerald-600 font-bold text-xs">
                      ✔
                    </span>
                    <input
                      type="text"
                      value={action}
                      onChange={(e) => {
                        const copy = [...editAmalanPraktis];
                        copy[idx] = e.target.value;
                        setEditAmalanPraktis(copy);
                      }}
                      placeholder="Contoh: Mengamalkan doa sebelum tidur, infak subuh..."
                      className="flex-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setEditAmalanPraktis(editAmalanPraktis.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-500 text-xs px-2"
                    >
                      ✕
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setEditAmalanPraktis([...editAmalanPraktis, ''])}
                  className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  + Tambah Amalan Praktis
                </button>
              </div>

              {/* Save & Cancel Footer */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
                >
                  Simpan Catatan Pengajian
                </button>
              </div>
            </div>
          ) : (
            /* ================= VIEW MODE ================= */
            <div className="space-y-4">
              {/* Note Header Card */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <span>{selectedNote.categoryLabel}</span>
                      <span>•</span>
                      <span>{selectedNote.date}</span>
                      {selectedNote.time && <span>({selectedNote.time})</span>}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                      {selectedNote.title}
                    </h2>
                  </div>

                  {/* Actions: Edit, Copy, Download, Delete */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      onClick={handleEditActiveNote}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 text-xs font-bold transition-colors cursor-pointer"
                      title="Edit Catatan"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={handleCopySummary}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                      title="Salin Rangkuman Catatan ke Clipboard / WhatsApp"
                    >
                      {copiedStatus ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="text-emerald-600">Tersalin!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin WA</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleDownloadText}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs transition-colors cursor-pointer"
                      title="Unduh Catatan Format Markdown"
                    >
                      <Download className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleDeleteNote(selectedNote.id)}
                      className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Hapus Catatan Ini"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Sub-info: Ustadz & Venue */}
                <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400 flex-wrap pt-1 border-t border-slate-100 dark:border-slate-700/60">
                  {selectedNote.ustadz && (
                    <div className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {selectedNote.ustadz}
                      </span>
                    </div>
                  )}

                  {selectedNote.locationVenue && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{selectedNote.locationVenue}</span>
                    </div>
                  )}

                  {selectedNote.tags && selectedNote.tags.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap">
                      <Tag className="w-3 h-3 text-slate-400" />
                      {selectedNote.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-[10px] text-slate-600 dark:text-slate-300"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Summary / Intisari */}
                {selectedNote.summary && (
                  <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-xs sm:text-sm text-amber-950 dark:text-amber-200 leading-relaxed">
                    <strong className="block text-amber-800 dark:text-amber-300 font-bold mb-1">
                      💡 Intisari Kajian:
                    </strong>
                    {selectedNote.summary}
                  </div>
                )}
              </div>

              {/* Audio Note Integration: Recorder or Player */}
              <div className="space-y-3">
                {selectedNote.hasAudio ? (
                  <KajianAudioPlayer
                    audioBlob={activeAudioBlob}
                    audioMarkers={selectedNote.audioMarkers}
                    title={selectedNote.title}
                    ustadz={selectedNote.ustadz}
                    onDeleteAudio={handleDeleteAudio}
                    onNavigateToVerse={(sNum, aNum) => onNavigateToQuran(sNum, aNum)}
                    onAddMarker={async (marker) => {
                      const updatedMarkers = [...(selectedNote.audioMarkers || []), marker];
                      const updated: KajianNote = {
                        ...selectedNote,
                        audioMarkers: updatedMarkers,
                        updatedAt: Date.now(),
                      };
                      await saveKajianNote(updated);
                      setSelectedNote(updated);
                      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
                    }}
                    onDeleteMarker={async (markerId) => {
                      const updatedMarkers = (selectedNote.audioMarkers || []).filter((m) => m.id !== markerId);
                      const updated: KajianNote = {
                        ...selectedNote,
                        audioMarkers: updatedMarkers,
                        updatedAt: Date.now(),
                      };
                      await saveKajianNote(updated);
                      setSelectedNote(updated);
                      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
                    }}
                  />
                ) : (
                  /* Audio Not Yet Recorded */
                  <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-dashed border-emerald-300 dark:border-emerald-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-center sm:text-left">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 shrink-0">
                        <Mic className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          Rekam Suara Kajian Pengajian
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Rekam penjelasan ustadz secara langsung sambil Anda membaca & mencatat ayat.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={recorder.startRecording}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-sm transition-all cursor-pointer hover:scale-102 active:scale-98"
                      >
                        <Mic className="w-4 h-4" />
                        <span>Mulai Rekam Suara</span>
                      </button>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="audio/*"
                        onChange={handleUploadAudio}
                        className="hidden"
                      />
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                        title="Unggah file rekaman yang sudah ada (.mp3 / .m4a / .wav)"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Audio</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Verses Connected to Quran Accordion */}
              {selectedNote.verseReferences && selectedNote.verseReferences.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-emerald-600" />
                      <span>Ayat Al-Qur'an yang Diurai dalam Kajian Ini</span>
                    </h3>
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                      Terhubung dengan Mushaf Digital
                    </span>
                  </div>

                  <div className="space-y-3">
                    {selectedNote.verseReferences.map((ref, idx) => (
                      <KajianVerseAccordion
                        key={`${ref.surahNumber}-${ref.ayahStart}-${idx}`}
                        reference={ref}
                        onNavigateToQuran={onNavigateToQuran}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Full Content Notes Display */}
              {selectedNote.content && (
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-700 shadow-sm space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <span>Uraian & Catatan Pengajian Lengkap</span>
                  </h3>
                  <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                    {selectedNote.content}
                  </div>
                </div>
              )}

              {/* Key Points & Practical Actions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Key Points */}
                {selectedNote.keyPoints && selectedNote.keyPoints.length > 0 && (
                  <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700 shadow-sm space-y-3">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>Faedah & Poin Penting</span>
                    </h4>
                    <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {selectedNote.keyPoints.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span className="leading-snug">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Practical Actions */}
                {selectedNote.amalanPraktis && selectedNote.amalanPraktis.length > 0 && (
                  <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-700 shadow-sm space-y-3">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <BookmarkCheck className="w-4 h-4 text-emerald-600" />
                      <span>Amalan & Tindak Lanjut Praktis</span>
                    </h4>
                    <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {selectedNote.amalanPraktis.map((action, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            ✔
                          </span>
                          <span className="leading-snug">{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
