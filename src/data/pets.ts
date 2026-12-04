// Mock data taken from the prototype's sample content. Replaced by a backend later.

export type Species = 'dog' | 'cat';
export type PetFilter = 'all' | 'dogs' | 'cats' | 'seniors';

/** Token names (without --) used to draw the pet's illustration. */
export type PetLook = {
  coat: string;
  ear: string;
  tint: string;
};

export type Pet = {
  id: string;
  name: string;
  species: Species;
  breed: string;
  age: string;
  senior: boolean;
  distanceKm: number;
  shelter: string;
  badge: string;
  look: PetLook;
};

export const pets: Pet[] = [
  { id: 'biscuit', name: 'Biscuit', species: 'dog', breed: 'Beagle mix', age: '2 yrs', senior: false, distanceKm: 1.2, shelter: 'Riverside Paws Rescue', badge: 'Good with kids', look: { coat: 'illo-fur-honey', ear: 'illo-fur-cocoa', tint: 'tint-sand' } },
  { id: 'luna', name: 'Luna', species: 'cat', breed: 'Domestic shorthair', age: '1 yr', senior: false, distanceKm: 2.0, shelter: 'Maple Street Shelter', badge: 'Lap cat', look: { coat: 'logo-paw', ear: 'illo-cat-eye', tint: 'tint-sage-soft' } },
  { id: 'pepper', name: 'Pepper', species: 'dog', breed: 'Border collie', age: '3 yrs', senior: false, distanceKm: 3.4, shelter: 'Hilltop Animal Haven', badge: 'High energy', look: { coat: 'illo-fur-cream', ear: 'logo-paw', tint: 'tint-sky' } },
  { id: 'mochi', name: 'Mochi', species: 'dog', breed: 'Shiba inu', age: '5 yrs', senior: false, distanceKm: 4.1, shelter: 'Riverside Paws Rescue', badge: 'Calm', look: { coat: 'illo-fur-ginger', ear: 'illo-fur-ginger-dark', tint: 'tint-peach' } },
  { id: 'olive', name: 'Olive', species: 'dog', breed: 'Labrador', age: '9 yrs', senior: true, distanceKm: 2.8, shelter: 'Golden Years Sanctuary', badge: 'Senior sweetheart', look: { coat: 'illo-fur-wheat', ear: 'illo-fur-wheat-dark', tint: 'tint-butter' } },
  { id: 'ziggy', name: 'Ziggy', species: 'cat', breed: 'Tabby', age: '4 yrs', senior: false, distanceKm: 5.0, shelter: 'Maple Street Shelter', badge: 'Chatty', look: { coat: 'illo-fur-tabby', ear: 'illo-leaf', tint: 'tint-lilac' } },
  { id: 'bramble', name: 'Bramble', species: 'dog', breed: 'Terrier mix', age: '8 mos', senior: false, distanceKm: 1.9, shelter: 'Hilltop Animal Haven', badge: 'Puppy', look: { coat: 'illo-fur-taupe', ear: 'illo-fur-taupe-dark', tint: 'tint-sage-soft' } },
  { id: 'clover', name: 'Clover', species: 'dog', breed: 'Greyhound', age: '10 yrs', senior: true, distanceKm: 6.3, shelter: 'Golden Years Sanctuary', badge: 'Couch pro', look: { coat: 'illo-fur-grey', ear: 'illo-fur-grey-dark', tint: 'tint-sky' } },
];

export function filterPets(list: Pet[], filter: PetFilter): Pet[] {
  switch (filter) {
    case 'dogs':
      return list.filter((p) => p.species === 'dog');
    case 'cats':
      return list.filter((p) => p.species === 'cat');
    case 'seniors':
      return list.filter((p) => p.senior);
    default:
      return list;
  }
}
