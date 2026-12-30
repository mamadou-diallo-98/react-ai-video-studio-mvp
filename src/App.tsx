import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Upload,
  Wand2,
  Trash2,
  Play,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Film,
  Sparkles,
} from 'lucide-react';
import { Volume2, Music4, Square } from 'lucide-react';
import type { Scene, SceneStatus } from './types';
import { seedScenes } from './seedScenes';
import { musicTracks, NONE_TRACK_ID } from './musicTracks';
import { requestRender } from './renderClient';

const STATUS_STYLES: Record<SceneStatus, { label: string; classes: string }> = {
  draft: {
    label: 'Draft',
    classes: 'bg-neutral-200 text-neutral-700 border-neutral-300',
  },
  queued: {
    label: 'Queued',
    classes: 'bg-sky-50 text-sky-700 border-sky-300',
  },
  rendering: {
    label: 'Rendering',
    classes: 'bg-amber-50 text-amber-800 border-amber-300',
  },
  ready: {
    label: 'Ready',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-300',
  },
  failed: {
    label: 'Failed',
    classes: 'bg-red-50 text-red-700 border-red-300',
  },
};

const uid = () => Math.random().toString(36).slice(2, 10);

function StatusBadge({ status }: { status: SceneStatus }) {
  const s = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${s.classes}`}
    >
      {status === 'rendering' && <Loader2 className="h-3 w-3 animate-spin" />}
      {status === 'ready' && <CheckCircle2 className="h-3 w-3" />}
      {status === 'failed' && <AlertCircle className="h-3 w-3" />}
      {s.label}
    </span>
  );
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

interface PromptBoxProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled: boolean;
}

function PromptBox({ value, onChange, onSubmit, disabled }: PromptBoxProps) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
      <label
        htmlFor="studio-prompt"
        className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-700"
      >
        <Sparkles className="h-4 w-4 text-neutral-500" />
        Describe your video
      </label>
      <textarea
        id="studio-prompt"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) onSubmit();
        }}
        placeholder="e.g. A 60-second product teaser with three scenes: hook, features, call to action…"
        rows={3}
        className="w-full resize-none rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition focus:border-neutral-400 focus:bg-white focus:ring-2 focus:ring-neutral-200"
      />
      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-neutral-400">⌘/Ctrl + Enter to submit</span>
        <button
          type="button"
          onClick={onSubmit}
          disabled={disabled}
          className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Wand2 className="h-4 w-4" />
          Generate storyboard
        </button>
      </div>
    </div>
  );
}

interface ImageUploadProps {
  onUpload: (dataUrl: string) => void;
}

function ImageUpload({ onUpload }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback(
    (file: File | undefined) => {
      if (!file || !file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') onUpload(reader.result);
      };
      reader.readAsDataURL(file);
    },
    [onUpload]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleFile(e.dataTransfer.files[0]);
      }}
      onClick={() => inputRef.current?.click()}
      className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition ${
        dragging
          ? 'border-neutral-500 bg-neutral-100'
          : 'border-neutral-300 bg-white hover:border-neutral-400 hover:bg-neutral-50'
      }`}
    >
      <Upload className="h-5 w-5 text-neutral-500" />
      <p className="text-sm font-medium text-neutral-700">
        Drop an image here or click to upload
      </p>
      <p className="text-xs text-neutral-400">
        Adds a new scene using the image as the thumbnail
      </p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}

interface SceneListProps {
  scenes: Scene[];
  onUpdate: (id: string, patch: Partial<Scene>) => void;
  onDelete: (id: string) => void;
}

function SceneList({ scenes, onUpdate, onDelete }: SceneListProps) {
  return (
    <ul className="flex flex-col gap-3">
      {scenes.map((scene) => (
        <li
          key={scene.id}
          className="flex gap-3 rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm transition hover:shadow-md"
        >
          <div className="h-20 w-28 flex-shrink-0 overflow-hidden rounded-xl bg-neutral-100">
            {scene.imageUrl ? (
              <img
                src={scene.imageUrl}
                alt={scene.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Film className="h-6 w-6 text-neutral-300" />
              </div>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <input
                value={scene.title}
                onChange={(e) => onUpdate(scene.id, { title: e.target.value })}
                className="w-full truncate rounded border border-transparent bg-transparent px-1 py-0.5 text-sm font-semibold text-neutral-900 outline-none transition hover:border-neutral-200 focus:border-neutral-400 focus:ring-1 focus:ring-neutral-300"
              />
              <div className="flex flex-shrink-0 items-center gap-2">
                <StatusBadge status={scene.status} />
                <button
                  type="button"
                  onClick={() => onDelete(scene.id)}
                  aria-label={`Delete scene ${scene.title}`}
                  className="rounded-lg p-1 text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <textarea
              value={scene.narration}
              onChange={(e) => onUpdate(scene.id, { narration: e.target.value })}
              rows={2}
              placeholder="Narration…"
              className="w-full resize-none rounded-lg border border-transparent bg-transparent px-1 py-0.5 text-sm text-neutral-600 placeholder:text-neutral-400 outline-none transition hover:border-neutral-200 focus:border-neutral-400 focus:ring-1 focus:ring-neutral-300"
            />
            <div className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-neutral-400" />
              <input
                type="range"
                min={1}
                max={30}
                value={scene.duration}
                onChange={(e) =>
                  onUpdate(scene.id, { duration: Number(e.target.value) })
                }
                className="h-1 flex-1 accent-neutral-900"
              />
              <span className="w-12 text-right text-xs font-medium tabular-nums text-neutral-600">
                {scene.duration}s
              </span>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

interface MusicSelectorProps {
  tracks: typeof musicTracks;
  selectedId: string;
  onSelect: (id: string) => void;
  playingId: string | null;
  onPreview: (id: string | null) => void;
}

function MusicSelector({ tracks, selectedId, onSelect, playingId, onPreview }: MusicSelectorProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <Music4 className="h-4 w-4 text-neutral-500" />
        <h2 className="text-sm font-semibold text-neutral-700">Background music</h2>
      </div>
      <div className="flex flex-col gap-2">
        {tracks.map((track) => {
          const isSelected = track.id === selectedId;
          const isPlaying = track.id === playingId;
          return (
            <div
              key={track.id}
              onClick={() => onSelect(track.id)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2 transition ${
                isSelected
                  ? 'border-neutral-900 bg-neutral-50 ring-1 ring-neutral-900'
                  : 'border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50'
              }`}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-neutral-900">{track.name}</p>
                <p className="truncate text-xs text-neutral-500">{track.mood}</p>
              </div>
              {track.url && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPreview(isPlaying ? null : track.id);
                  }}
                  aria-label={isPlaying ? `Stop preview of ${track.name}` : `Preview ${track.name}`}
                  className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border transition ${
                    isPlaying
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-300 text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  {isPlaying ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
              )}
            </div>
          );
        })}
      </div>
      <p className="flex items-center gap-1.5 text-xs text-neutral-400">
        <Volume2 className="h-3.5 w-3.5 flex-shrink-0" />
        The selected track is mixed into the render as background music.
      </p>
    </div>
  );
}

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [scenes, setScenes] = useState<Scene[]>(seedScenes);
  const [rendering, setRendering] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedTrackId, setSelectedTrackId] = useState<string>(musicTracks[0]?.id ?? NONE_TRACK_ID);
  const [usedMockRender, setUsedMockRender] = useState(false);
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const totalDuration = scenes.reduce((acc, s) => acc + s.duration, 0);

  const stopPreview = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    setPlayingTrackId(null);
  }, []);

  const previewTrack = useCallback(
    (id: string | null) => {
      stopPreview();
      if (!id) return;
      const track = musicTracks.find((t) => t.id === id);
      if (!track?.url) return;
      const audio = new Audio(track.url);
      audioRef.current = audio;
      audio.onended = () => setPlayingTrackId(null);
      audio.onerror = () => {
        setError('Could not play track preview.');
        setPlayingTrackId(null);
      };
      audio.play().catch(() => {
        setError('Could not play track preview.');
        setPlayingTrackId(null);
      });
      setPlayingTrackId(id);
    },
    [stopPreview]
  );

  useEffect(() => stopPreview, [stopPreview]);

  const generateStoryboard = useCallback(() => {
    if (!prompt.trim()) return;
    setScenes((prev) => [
      ...prev,
      ...['Hook', 'Main point', 'Call to action'].map((part) => ({
        id: uid(),
        title: `${part} — ${prompt.trim().slice(0, 32)}`,
        narration: prompt.trim(),
        duration: 5,
        imageUrl: null,
        status: 'draft' as SceneStatus,
      })),
    ]);
    setPrompt('');
  }, [prompt]);

  const uploadScene = useCallback((dataUrl: string) => {
    setScenes((prev) => [
      ...prev,
      {
        id: uid(),
        title: 'Uploaded image',
        narration: '',
        duration: 5,
        imageUrl: dataUrl,
        status: 'draft',
      },
    ]);
  }, []);

  const updateScene = useCallback((id: string, patch: Partial<Scene>) => {
    setScenes((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  }, []);

  const deleteScene = useCallback((id: string) => {
    setScenes((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const renderVideo = useCallback(async () => {
    if (scenes.length === 0) return;
    setRendering(true);
    setError(null);
    setUsedMockRender(false);
    setScenes((prev) =>
      prev.map((s) => ({ ...s, status: 'queued' as SceneStatus }))
    );

    // Mark scenes as rendering while the stub request is in flight.
    const renderTimer = setTimeout(() => {
      setScenes((prev) =>
        prev.map((s) =>
          s.status === 'queued' ? { ...s, status: 'rendering' } : s
        )
      );
    }, 300);

    try {
      const { response, source } = await requestRender({
        scenes: scenes.map(({ title, narration, duration, imageUrl }) => ({
          title,
          narration,
          duration,
          imageUrl,
        })),
        music:
          musicTracks.find((t) => t.id === selectedTrackId && t.url) ?? null,
      });
      setVideoUrl(response.videoUrl);
      setUsedMockRender(source === 'mock');
      setScenes((prev) =>
        prev.map((s) => ({ ...s, status: 'ready' as SceneStatus }))
      );
    } catch (e) {
      setVideoUrl(null);
      setUsedMockRender(false);
      setError(e instanceof Error ? e.message : 'Render failed');
      setScenes((prev) =>
        prev.map((s) => ({ ...s, status: 'draft' as SceneStatus }))
      );
    } finally {
      clearTimeout(renderTimer);
      setRendering(false);
    }
  }, [scenes, selectedTrackId]);

  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-6 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-900">
            <Film className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight">AI Video Studio</h1>
            <p className="text-xs text-neutral-500">
              Prompt, storyboard, render — all in one place
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-[1fr_1.1fr]">
        {/* Left column: prompt, upload, scene list */}
        <div className="flex flex-col gap-6">
          <PromptBox
            value={prompt}
            onChange={setPrompt}
            onSubmit={generateStoryboard}
            disabled={!prompt.trim()}
          />
          <ImageUpload onUpload={uploadScene} />
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-neutral-700">
                Scenes {scenes.length > 0 && `(${scenes.length})`}
              </h2>
              {scenes.length > 0 && (
                <span className="text-xs text-neutral-500">
                  Total {formatDuration(totalDuration)}
                </span>
              )}
            </div>
            {scenes.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-neutral-300 bg-white/60 p-6 text-center text-sm text-neutral-400">
                No scenes yet. Use the prompt box above or upload an image to
                get started.
              </p>
            ) : (
              <SceneList
                scenes={scenes}
                onUpdate={updateScene}
                onDelete={deleteScene}
              />
            )}
          </div>
          <MusicSelector
            tracks={musicTracks}
            selectedId={selectedTrackId}
            onSelect={setSelectedTrackId}
            playingId={playingTrackId}
            onPreview={previewTrack}
          />
        </div>

        {/* Right column: preview + render */}
        <div className="flex flex-col gap-4 lg:sticky lg:top-8 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-900 shadow-sm">
            {videoUrl ? (
              <video
                key={videoUrl}
                src={videoUrl}
                controls
                className="aspect-video w-full"
              />
            ) : (
              <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 text-neutral-400">
                <Play className="h-8 w-8" />
                <p className="text-sm">Preview appears here after rendering</p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={renderVideo}
            disabled={rendering || scenes.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {rendering ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="h-4 w-4" />
            )}
            {rendering ? 'Rendering…' : 'Render video'}
          </button>
          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          {usedMockRender && (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-800">
              Preview stub: no render API is connected in this hosted build, so
              a sample clip is shown instead. Wire up the real pipeline to get
              actual output.
            </p>
          )}
          <p className="text-xs text-neutral-400">
            The render step currently returns a sample clip so you can wire up
            FFmpeg and a real video API later.
          </p>
        </div>
      </main>
    </div>
  );
}
