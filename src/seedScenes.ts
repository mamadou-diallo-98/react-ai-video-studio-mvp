import type { Scene } from './types';

// Pre-loaded demo storyboard: 30-second dramatic adventure teaser.
export const seedScenes: Scene[] = [
  {
    id: 'scene-hero-cliff',
    title: 'The Hero at the Cliffside',
    narration:
      'At sunset, a spiky-haired hero stands at the edge of a cliffside castle, the wind rising. Below, the sea crashes — and destiny waits.',
    duration: 10,
    imageUrl:
      'https://images.pexels.com/photos/34713437/pexels-photo-34713437.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    status: 'draft',
  },
  {
    id: 'scene-leap',
    title: 'The Leap',
    narration:
      'With a battle cry, he leaps from the cliff, plunging through the air toward the crashing waves far below.',
    duration: 10,
    imageUrl:
      'https://images.pexels.com/photos/8966770/pexels-photo-8966770.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    status: 'draft',
  },
  {
    id: 'scene-rival',
    title: 'The Rival Awaits',
    narration:
      'He surfaces to find a rival standing on a boat, blade drawn, watching in silence. The final confrontation begins.',
    duration: 10,
    imageUrl:
      'https://images.pexels.com/photos/5613707/pexels-photo-5613707.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    status: 'draft',
  },
];
