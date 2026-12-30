import type { RenderResponse } from './types';

export interface RenderRequest {
  scenes: {
    title: string;
    narration: string;
    duration: number;
    imageUrl: string | null;
  }[];
  music: { id: string; name: string; mood: string; url: string | null } | null;
}

export interface RenderResult {
  response: RenderResponse;
  source: 'api' | 'mock';
}

// Publicly hosted sample clip; replace with a real pipeline output later.
const SAMPLE_VIDEO_URL =
  'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

function mockRenderResponse(request: RenderRequest): RenderResponse {
  const sceneCount = Math.max(request.scenes.length, 1);
  const totalDuration = request.scenes.reduce((acc, s) => acc + s.duration, 0);
  return {
    renderId: `mock_render_${Date.now().toString(36)}`,
    status: 'ready',
    videoUrl: SAMPLE_VIDEO_URL,
    durationSeconds: totalDuration || sceneCount * 5,
    scenes: request.scenes.map((s) => ({
      title: s.title,
      narration: s.narration,
      duration: s.duration,
      imageUrl: s.imageUrl,
    })),
  };
}

function isRenderResponse(value: unknown): value is RenderResponse {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.renderId === 'string' &&
    v.status === 'ready' &&
    typeof v.videoUrl === 'string' &&
    v.videoUrl.length > 0
  );
}

export async function requestRender(request: RenderRequest): Promise<RenderResult> {
  try {
    const res = await fetch('/api/render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

    if (res.ok) {
      const data: unknown = await res.json();
      if (isRenderResponse(data)) {
        return { response: data, source: 'api' };
      }
      throw new Error('Render endpoint returned an unexpected response shape.');
    }

    if (res.status === 404 || res.status === 405 || res.status === 501) {
      // Hosted preview build has no /api/render handler; fall back to the
      // client-side mock so the preview still works end to end.
      return { response: mockRenderResponse(request), source: 'mock' };
    }

    throw new Error(`Render request failed with status ${res.status}.`);
  } catch (e) {
    // fetch-level failure (e.g. route missing on a static host) also falls back
    if (
      e instanceof TypeError &&
      (e.message.includes('Failed to fetch') || e.message.includes('NetworkError'))
    )
      return { response: mockRenderResponse(request), source: 'mock' };
    throw e;
  }
}
