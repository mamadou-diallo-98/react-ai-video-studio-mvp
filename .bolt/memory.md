# Project memory

## Product intent & audience

- AI video studio MVP: user describes a video via prompt, uploads images, manages a scene list (title, narration, duration), and previews rendered output. Current focus: a 30-second teaser.
- Audience: creators/developers prototyping an AI video generation pipeline; MVP stage, in-memory state acceptable.
- Roadmap: real FFmpeg/video-API backend will later replace the stub; the mock response JSON shape is the contract the UI depends on — keep it stable when swapping implementations.

## Brand personality & voice

- Professional creative-tool feel: focused, capable, production-grade prototype.
- UI copy is concise and action-oriented ("Generate storyboard"), with helpful status feedback.

## Visual design & UX direction

- Two-column studio layout: left column for prompt box, image upload, and scene list; right column for the video preview player.
- Scene cards include editable title, narration text, duration slider, and a running total duration indicator.
- Background music panel below the scene list: clickable track rows (highlight when selected), "No soundtrack" option, per-track play/stop auditioning.
- Status badges color-coded: Draft, Queued, Rendering, Ready, Failed; failed scenes render red with error message below the player.
- When the render API is missing and the client fallback responds, an amber "preview stub" notice appears below the player so mock output is never mistaken for real output; notice disappears when the real API responds.
- Preview player: placeholder before first render, spinner overlay during render, HTML5 `<video>` playback after.
- Interactions: Ctrl/Cmd+Enter submits the prompt; drag-and-drop image upload (also click-to-upload); each upload creates a new scene using the image as thumbnail.
- Tailwind classes with lucide-react icons per global instructions (see `.bolt/prompt`).

## Decisions, constraints & rationale

- Stack: Vite + React + Tailwind; JSX, React hooks, lucide-react only — per `.bolt/prompt`. Imports use `@/` alias (= `src/`).
- Render flow uses a dedicated client module (`@/lib` render client) that calls the real `/api/render` first and, on 404/missing route (published bolt.host build), falls back to a client-side mock returning the same response shape. Keeps dev-server middleware (`server/renderStub.ts` in `vite.config.ts`) working in dev.
- Fallback mock is clearly labeled in the UI as a preview stub; response format unchanged so a real backend drops in with no UI edits.
- Error/retry behavior: failed renders reset scenes from Failed back to Draft, clear the previous video, and surface the error below the player so retry starts clean.
- Music selection: `MusicSelector` with three "epic" options (Epic Strings, Drums of Dawn, The Last Stand); chosen track ID included in render request. Preview audio uses publicly hosted samples; not mixed into the stub preview video.
- Prototype uses in-memory state; no persistence layer yet.
- Sample video/audio are publicly hosted — internet required for playback.

## Open questions & assumptions

- Real FFmpeg/video-API pipeline not chosen yet; mock response shape assumed sufficient as the future contract. Audio mixing into output is stub territory.
- Sample soundtrack files are temporary; real licensed tracks to come with the render pipeline.
- No auth/user accounts yet; if added later, credentials belong only in secure storage (never in code or memory).
- No persistence — unclear whether scenes/projects/music selection need server-side or local storage later.
- Scene generation from prompt is stubbed/heuristic; real AI scene generation TBD.
- Sample video/audio hosting is temporary; self-hosted or generated assets needed for offline use.
- Unresolved: whether the production host can later serve a real `/api/render` serverless handler, or whether the client fallback remains the long-term production path.