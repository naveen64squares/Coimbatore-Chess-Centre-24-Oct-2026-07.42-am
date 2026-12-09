export type GalleryPhoto = {
  image: string;
  category: 'Tournament' | 'Trophy' | 'Training' | 'Event' | 'News';
  caption: string;
  alt: string;
  date: string;
};

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    image: '/gallery/mithran-5th-place-district-level-chennai.jpg',
    category: 'Tournament',
    caption: 'Mithran secured 5th place with 5/6 in a District Level Chess Tournament, Chennai',
    alt: 'Mithran, a young chess student, receiving his 5th place prize at a district level chess tournament in Chennai',
    date: '2026-12-09',
  },
  {
    image: '/gallery/harshi-4th-place-international-rapid-rating.jpg',
    category: 'Tournament',
    caption: 'Harshi secured 4th place with 5/9 in the 1st International Rapid Rating Chess Tournament, organised by the Coimbatore District Chess Association',
    alt: 'Harshi, a young chess student, receiving her 4th place prize at the 1st International Rapid Rating Chess Tournament',
    date: '2026-12-09',
  },
  {
    image: '/gallery/harisha-3rd-place-under-10-girls.jpg',
    category: 'Tournament',
    caption: 'Harisha secured 3rd place with 4/9 in the Under 10 Girls category at the 1st International Rapid Rating Chess Tournament, organised by the Coimbatore District Chess Association',
    alt: 'Harisha, a young chess student, receiving her 3rd place trophy at the 1st International Rapid Rating Chess Tournament',
    date: '2026-12-08',
  },
  {
    image: '/gallery/nitin-6th-place-state-level-chennai.jpg',
    category: 'Tournament',
    caption: "Nitin secured 6th place with 4/6 in the State Level Children's Chess Tournament at Mohamed Sathak College of Arts and Science, Chennai",
    alt: "Nitin, a young chess student, receiving his 6th place trophy at the State Level Children's Chess Tournament in Chennai",
    date: '2026-12-08',
  },
  {
    image: '/gallery/second-place-trophy-tournament.jpg',
    category: 'Tournament',
    caption: 'Sashwin K secured 2nd place with 4/5 in the ChessBoot India District Level Chess Tournament (Under 9 Boys)',
    alt: 'Sashwin K, a young chess student, receiving the 2nd place trophy on stage at the ChessBoot India District Level Chess Tournament, Under 9 Boys',
    date: '2026-12-06',
  },
  {
    image: '/gallery/chennai-fide-rating-tournament-2026.jpg',
    category: 'Tournament',
    caption: 'Prize presentation at the GKCA & MMCA International FIDE Rating Tournament 2026, Chennai',
    alt: 'A student receiving a trophy on stage at an international FIDE rating tournament in Chennai',
    date: '2026-10-12',
  },
  {
    image: '/gallery/students-with-trophies.jpg',
    category: 'Trophy',
    caption: 'Our students with their trophies',
    alt: 'Two students smiling beside a table full of chess trophies',
    date: '2026-10-03',
  },
  {
    image: '/gallery/our-stars-trophies.jpg?v=20261206',
    category: 'Trophy',
    caption: 'Our stars: four young champions with their trophies',
    alt: 'Four children holding chess trophies outdoors',
    date: '2026-09-27',
  },
];
