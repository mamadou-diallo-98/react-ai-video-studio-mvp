import type { IncomingMessage, ServerResponse } from 'node:http';
import type { MusicTrack, RenderResponse } from '../src/types';

// Sample state returned by the /api/render stub.
// Replace the body of handleRenderRequest with a real render pipeline
// (FFmpeg + video API) later — the response shape is the contract.
const SAMPLE_VIDEO_URL =
  'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

export function buildSampleRenderResponse(sceneCount: number): RenderResponse {
  return {
    renderId: `render_${Date.now().toString(36)}`,
    status: 'ready',
    videoUrl: SAMPLE_VIDEO_URL,
    durationSeconds: sceneCount * 5,
    scenes: Array.from({ length: sceneCount }, (_, i) => ({
      title: `Scene ${i + 1}`,
      narration: 'Sample narration track.',
      duration: 5,
      imageUrl: null,
    })),
  };
}

export interface RenderRequestBody {
  scenes?: unknown[];
  music?: MusicTrack | null;
}

export function handleRenderRequest(req: IncomingMessage, res: ServerResponse): void {
  let body = '';
  req.on('data', (chunk: Buffer) => {
    body += chunk.toString();
  });
  req.on('end', () => {
    let sceneCount = 3;
    try {
      const parsed = JSON.parse(body) as RenderRequestBody;
      if (Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
        sceneCount = Math.min(parsed.scenes.length, 20);
      }
    } catch {
      // Malformed body: fall back to the default sample state.
    }
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(buildSampleRenderResponse(sceneCount)));
  });
}
