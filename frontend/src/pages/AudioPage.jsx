
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Music,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Upload,
  Download,
  Trash2,
  ArrowUpDown,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import UploadModal from '../components/UploadModal';
import ConfirmModal from '../components/ConfirmModal';
import api, { API_BASE_URL } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatBytes, formatDate } from '../utils/formatters';

const formatTime = (sec) => {
  if (!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

const AudioPage = () => {
  const [tracks, setTracks] = useState([]);
  const [storageUsage, setStorageUsage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const audioRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);

  const { addToast } = useToast();

  const fetchAudio = useCallback(async () => {
    setLoading(true);
    try {
      const [filesRes, storageRes] = await Promise.all([
        api.get(`/files?category=audio&sortBy=${sortBy}`),
        api.get('/storage/usage'),
      ]);
      setTracks(filesRes.data.files);
      setStorageUsage(storageRes.data);
    } catch {
      addToast('Failed to load audio library', 'error');
    } finally {
      setLoading(false);
    }
  }, [sortBy, addToast]);

  useEffect(() => {
    fetchAudio();
  }, [fetchAudio]);

  const filteredTracks = searchQuery.trim()
    ? tracks.filter((t) => t.originalName.toLowerCase().includes(searchQuery.toLowerCase()))
    : tracks;

  const currentTrack = filteredTracks[currentIndex] || null;
  const token = localStorage.getItem('driveea_token');
  const baseUrl = API_BASE_URL;

  const streamUrl = currentTrack
    ? `${baseUrl}/files/${currentTrack._id}/stream?token=${encodeURIComponent(token || '')}`
    : '';

  const playTrack = (idx) => {
    setCurrentIndex(idx);
    setPlaying(true);
    setTimeout(() => {
      audioRef.current?.play().catch(() => { });
    }, 50);
  };

  const togglePlay = () => {
    if (!audioRef.current || !currentTrack) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play().catch(() => { });
      setPlaying(true);
    }
  };

  const handlePrev = () => {
    if (filteredTracks.length === 0) return;
    playTrack((currentIndex - 1 + filteredTracks.length) % filteredTracks.length);
  };

  const handleNext = () => {
    if (filteredTracks.length === 0) return;
    playTrack((currentIndex + 1) % filteredTracks.length);
  };

  const handleDownload = async (file) => {
    try {
      const res = await api.get(`/files/${file._id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', file.originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast('Failed to download audio', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/files/${deleteTarget._id}`);
      addToast(`"${deleteTarget.originalName}" moved to Trash`);
      setDeleteTarget(null);
      fetchAudio();
    } catch {
      addToast('Failed to delete audio', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      storageUsage={storageUsage}
      onOpenUploadModal={() => setShowUploadModal(true)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="space-y-6 pb-28">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#292536]">Audio</h1>
            <p className="text-sm text-[#777681]">
              Stream your uploaded MP3, WAV, AAC, M4A, and OGG tracks
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white border border-[#EAE8F0] rounded-xl px-3 py-2 text-xs font-medium text-[#292536]">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#FF5A36]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="date">Sort by Date</option>
                <option value="name">Sort by Name</option>
                <option value="size">Sort by Size</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#FF6A24] text-white text-xs font-semibold shadow-sm cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Audio
            </button>
          </div>
        </div>

        {/* Featured Track Card */}
        {currentTrack && (
          <div className="rounded-3xl bg-white border border-[#EAE8F0] p-6 flex flex-col sm:flex-row items-center gap-6 shadow-xs">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#FF5A36] to-[#FF6A24] flex items-center justify-center shadow-sm shrink-0">
              <Music className="w-9 h-9 text-white" />
            </div>
            <div className="flex-1 text-center sm:text-left min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FF5A36]">
                Featured Track
              </span>
              <h2 className="text-lg font-bold text-[#292536] truncate mt-0.5">
                {currentTrack.originalName}
              </h2>
              <p className="text-xs text-[#777681] mt-1">
                {formatBytes(currentTrack.size)} • Uploaded {formatDate(currentTrack.createdAt)}
              </p>
            </div>
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#FF6A24] text-white font-semibold text-sm shadow-sm cursor-pointer shrink-0"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
              {playing ? 'Pause' : 'Play Now'}
            </button>
          </div>
        )}

        {/* Track List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-2xl skeleton" />
            ))}
          </div>
        ) : filteredTracks.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#EAE8F0] p-12 text-center space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FF5A36] to-[#FF6A24] flex items-center justify-center mx-auto">
              <Music className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-base font-semibold text-[#292536]">No audio tracks yet</h3>
            <p className="text-sm text-[#777681] max-w-md mx-auto">
              Upload MP3, WAV, AAC, M4A, or OGG files to build your personal DriveEA audio library.
            </p>
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#FF6A24] text-white text-sm font-semibold cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Upload Audio
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredTracks.map((track, idx) => {
              const isActive = idx === currentIndex;
              return (
                <div
                  key={track._id}
                  data-testid="file-item"
                  data-filename={track.originalName}
                  onClick={() => playTrack(idx)}
                  className={`flex items-center justify-between px-4 py-3 rounded-2xl border transition cursor-pointer ${isActive
                    ? 'bg-[#FDE8E8]/50 border-[#FF5A36]/40 shadow-xs'
                    : 'bg-white border-[#EAE8F0] hover:border-[#FF5A36]/30 hover:shadow-xs'
                    }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF5A36] to-[#FF6A24] flex items-center justify-center text-white shrink-0">
                      {isActive && playing ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4 ml-0.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#292536] truncate">
                        {track.originalName}
                      </p>
                      <p className="text-xs text-[#777681]">
                        {formatBytes(track.size)} • {formatDate(track.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div
                    className="flex items-center gap-1.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      data-testid="download-file-btn"
                      onClick={() => handleDownload(track)}
                      className="p-2 text-[#777681] hover:text-[#FF5A36] hover:bg-orange-50 rounded-lg cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      data-testid="delete-file-btn"
                      onClick={() => setDeleteTarget(track)}
                      className="p-2 text-[#777681] hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Persistent Bottom Audio Player */}
      {currentTrack && (
        <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#EAE8F0] px-4 lg:px-8 py-3 shadow-lg">
          <audio
            ref={audioRef}
            src={streamUrl}
            onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
            onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
            onEnded={handleNext}
          />
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 w-full sm:w-1/4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF5A36] to-[#FF6A24] flex items-center justify-center shrink-0">
                <Music className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#292536] truncate">
                  {currentTrack.originalName}
                </p>
                <p className="text-[11px] text-[#777681]">
                  {formatBytes(currentTrack.size)}
                </p>
              </div>
            </div>

            <div className="flex-1 w-full max-w-xl space-y-1">
              <div className="flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="text-[#777681] hover:text-[#292536] cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="w-9 h-9 rounded-full bg-gradient-to-r from-[#FF5A36] to-[#FF6A24] text-white flex items-center justify-center cursor-pointer shadow-sm"
                >
                  {playing ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="text-[#777681] hover:text-[#292536] cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-[#777681]">
                <span>{formatTime(currentTime)}</span>
                <input
                  type="range"
                  min={0}
                  max={duration || 0}
                  step="0.1"
                  value={currentTime}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (audioRef.current) audioRef.current.currentTime = v;
                    setCurrentTime(v);
                  }}
                  className="flex-1 accent-[#FF5A36] cursor-pointer"
                />
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-3 w-1/4 justify-end">
              <button
                type="button"
                onClick={() => {
                  if (audioRef.current) audioRef.current.muted = !muted;
                  setMuted(!muted);
                }}
                className="text-[#777681] hover:text-[#292536] cursor-pointer"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step="0.05"
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setVolume(v);
                  if (audioRef.current) audioRef.current.volume = v;
                }}
                className="w-20 accent-[#FF5A36] cursor-pointer"
              />
              <button
                type="button"
                onClick={() => {
                  const nextSpeed = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
                  setSpeed(nextSpeed);
                  if (audioRef.current) audioRef.current.playbackRate = nextSpeed;
                }}
                className="px-2 py-1 rounded-lg bg-[#F5F4FA] border border-[#EAE8F0] text-xs font-medium text-[#292536] cursor-pointer"
              >
                {speed}x
              </button>
            </div>
          </div>
        </div>
      )}

      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUploadComplete={fetchAudio}
      />

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Move to Trash?"
        message={`Are you sure you want to move "${deleteTarget?.originalName}" to Trash?`}
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </DashboardLayout>
  );
};

export default AudioPage;