import type { MusicTrack } from './types';

// Sample tracks for the music selector. Replace the URLs with real
// licensed audio assets (or a library API) when wiring the render pipeline.
export const NONE_TRACK_ID = 'none';

export const musicTracks: MusicTrack[] = [
  {
    id: NONE_TRACK_ID,
    name: 'No soundtrack',
    mood: 'Silent',
    url: null,
  },
  {
    id: 'epic-strings',
    name: 'Epic Strings',
    mood: 'Heroic, sweeping, orchestral',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: 'drums-of-dawn',
    name: 'Drums of Dawn',
    mood: 'Percussive, tense, building',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
  },
  {
    id: 'last-stand',
    name: 'The Last Stand',
    mood: 'Dark, dramatic, climactic',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
  },
];
