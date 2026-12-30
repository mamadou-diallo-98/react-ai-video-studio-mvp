export type SceneStatus = 'draft' | 'queued' | 'rendering' | 'ready' | 'failed';

export interface Scene {
  id: string;
  title: string;
  narration: string;
  duration: number; // seconds
  imageUrl: string | null;
  status: SceneStatus;
}

export interface SceneInput {
  title: string;
  narration: string;
  duration: number;
  imageUrl: string | null;
}

export interface MusicTrack {
  id: string;
  name: string;
  mood: string;
  url: string | null; // null = no soundtrack
}

export interface RenderResponse {
  renderId: string;
  status: 'ready';
  videoUrl: string;
  durationSeconds: number;
  scenes: SceneInput[];
}
