export type GalleryPhoto = {
  image: string;
  category: 'Tournament' | 'Trophy' | 'Training' | 'Event' | 'News';
  caption: string;
  alt: string;
};

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    image: '/gallery/chennai-fide-rating-tournament-2026.jpg',
    category: 'Tournament',
    caption: 'Prize presentation at the GKCA & MMCA International FIDE Rating Tournament 2026, Chennai',
    alt: 'A student receiving a trophy on stage at an international FIDE rating tournament in Chennai',
  },
  {
    image: '/gallery/second-place-trophy-tournament.jpg',
    category: 'Tournament',
    caption: 'Sashwin K secured 2nd place with 4/5 in the ChessBoot India District Level Chess Tournament (Under 9 Boys)',
    alt: 'Sashwin K, a young chess student, receiving the 2nd place trophy on stage at the ChessBoot India District Level Chess Tournament, Under 9 Boys',
  },
  {
    image: '/gallery/students-with-trophies.jpg',
    category: 'Trophy',
    caption: 'Our students with their trophies',
    alt: 'Two students smiling beside a table full of chess trophies',
  },
  {
    image: '/gallery/our-stars-trophies.jpg?v=20261206',
    category: 'Trophy',
    caption: 'Our stars: four young champions with their trophies',
    alt: 'Four children holding chess trophies outdoors',
  },
];
