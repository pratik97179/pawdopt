// Mock events and articles from the prototype's sample content. Replaced by a backend later.
import type { IconName } from '@/components/Icon';

export type PetEvent = {
  id: string;
  month: string;
  day: string;
  title: string;
  where: string;
  time: string;
  /** Token name (without --) for the date tile. */
  tint: string;
};

export type FeaturedEvent = {
  id: string;
  when: string;
  title: string;
  body: string;
};

export type Article = {
  id: string;
  tag: string;
  readMinutes: number;
  title: string;
  dek: string;
  tint: string;
  icon: IconName;
};

export const featuredEvent: FeaturedEvent = {
  id: 'adoption-day',
  when: 'Sat, Dec 12 · 10 am–4 pm',
  title: 'Winter Adoption Day at Riverside Park',
  body: 'Five shelters, one meadow. Meet adoptable pups, chat with fosters, grab a cocoa.',
};

export const events: PetEvent[] = [
  { id: 'yoga', month: 'Dec', day: '07', title: 'Puppy yoga in the park', where: 'Elm Park Dog Run', time: '9 am', tint: 'tint-sky' },
  { id: 'foster', month: 'Dec', day: '10', title: 'Foster parent info night', where: 'Maple Street Shelter', time: '6:30 pm', tint: 'tint-butter' },
  { id: 'walk', month: 'Dec', day: '14', title: 'Senior dog stroll', where: 'Willow Meadow', time: '11 am', tint: 'tint-lilac' },
  { id: 'cookie', month: 'Dec', day: '20', title: 'Bake treats for shelter pups', where: 'Bark & Brew Café', time: '2 pm', tint: 'tint-peach' },
];

/** Events the user has already said yes to (mock). */
export const initialRsvps = ['yoga'];

export const articles: Article[] = [
  { id: 'first-72', tag: 'Guide', readMinutes: 4, title: 'Your first 72 hours with a rescue dog', dek: 'Quiet room, slow intros, and why the crate is a cave, not a cage.', tint: 'tint-sage-soft', icon: 'home' },
  { id: 'olive', tag: 'Story', readMinutes: 3, title: 'Olive waited 200 days. Then Sam walked in.', dek: 'A senior lab, a retired teacher, and a very long nap together.', tint: 'tint-peach', icon: 'heart' },
  { id: 'winter-paws', tag: 'Health', readMinutes: 5, title: 'Keeping paws safe on salted winter paths', dek: 'Balms, booties, and a quick rinse routine after walks.', tint: 'tint-sky', icon: 'snow' },
];
