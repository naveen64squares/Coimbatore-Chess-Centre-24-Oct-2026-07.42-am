import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Reveal3D } from '@/components/Motion';
import { GALLERY_PHOTOS, type GalleryPhoto } from '@/data/gallery';

const FILTERS = ['All', 'Tournament', 'Trophy', 'Training', 'Event', 'News'] as const;

type Filter = (typeof FILTERS)[number];

export default function Gallery() {
  const [filter, setFilter] = useState<Filter>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const availableFilters = useMemo<Filter[]>(
    () => FILTERS.filter((item) => item === 'All' || GALLERY_PHOTOS.some((photo) => photo.category === item)),
    []
  );

  const filteredPhotos = useMemo(
    () => (filter === 'All' ? GALLERY_PHOTOS : GALLERY_PHOTOS.filter((photo) => photo.category === filter)),
    [filter]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxIndex(null);
      if (event.key === 'ArrowLeft') {
        setLightboxIndex((index) => (index === null ? null : (index - 1 + filteredPhotos.length) % filteredPhotos.length));
      }
      if (event.key === 'ArrowRight') {
        setLightboxIndex((index) => (index === null ? null : (index + 1) % filteredPhotos.length));
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [filteredPhotos.length, lightboxIndex]);

  function selectFilter(nextFilter: Filter) {
    setFilter(nextFilter);
    setLightboxIndex(null);
  }

  return (
    <section id="gallery" className="relative py-28 bg-gradient-to-b from-ink-900 to-ink-950">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal3D className="text-center max-w-2xl mx-auto">
          <span className="text-xs uppercase tracking-[0.3em] text-gold-600">News & Gallery</span>
          <h2 className="mt-4 font-display text-4xl lg:text-5xl font-semibold text-ink-50 text-balance">
            Tournaments, trophies & moments
          </h2>
          <p className="mt-4 text-ink-300">
            A peek into life at the centre — explore highlights from our students and events.
          </p>
        </Reveal3D>

        <Reveal3D className="mt-10 flex flex-wrap gap-2" delay={0.15}>
          {availableFilters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => selectFilter(item)}
              className={`px-4 py-1.5 rounded-full text-sm transition-all duration-300 ${
                filter === item
                  ? 'bg-gradient-to-r from-gold-500 to-gold-400 text-white font-semibold shadow-glow-gold'
                  : 'border border-ink-700/60 text-ink-300 hover:border-gold-500/40 hover:text-gold-700'
              }`}
            >
              {item}
            </button>
          ))}
        </Reveal3D>

        {filteredPhotos.length === 0 ? (
          <div className="mt-14 grid place-items-center py-20 text-ink-400">
            <p>No photos yet.</p>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPhotos.map((photo, index) => (
              <GalleryCard
                key={photo.image}
                photo={photo}
                onClick={() => setLightboxIndex(index)}
              />
            ))}
          </div>
        )}
      </div>

      {lightboxIndex !== null && filteredPhotos[lightboxIndex] && (
        <GalleryLightbox
          photos={filteredPhotos}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onPrevious={() => setLightboxIndex((index) => (index === null ? null : (index - 1 + filteredPhotos.length) % filteredPhotos.length))}
          onNext={() => setLightboxIndex((index) => (index === null ? null : (index + 1) % filteredPhotos.length))}
        />
      )}
    </section>
  );
}

function GalleryCard({ photo, onClick }: { photo: GalleryPhoto; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative overflow-hidden rounded-2xl border border-gold-500/15 bg-ink-950 text-left shadow-card transition-all duration-500 hover:-translate-y-1 hover:border-gold-500/40 hover:shadow-glow-gold focus:outline-none focus:ring-2 focus:ring-gold-400/70"
      aria-label={`Open photo: ${photo.caption}`}
    >
      <div className="aspect-[4/3] overflow-hidden bg-ink-950">
        <img
          src={photo.image}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <div className="p-5">
        <span className="text-[10px] uppercase tracking-[0.2em] text-gold-600">{photo.category}</span>
        <p className="mt-2 text-sm leading-relaxed text-ink-200">{photo.caption}</p>
      </div>
    </button>
  );
}

function GalleryLightbox({
  photos,
  index,
  onClose,
  onPrevious,
  onNext,
}: {
  photos: GalleryPhoto[];
  index: number;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
}) {
  const touchStartX = useRef<number | null>(null);
  const photo = photos[index];

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-ink-950/95 p-5 backdrop-blur-sm sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Gallery photo viewer"
      onClick={onClose}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0].clientX;
      }}
      onTouchEnd={(event) => {
        if (touchStartX.current === null) return;
        const distance = event.changedTouches[0].clientX - touchStartX.current;
        if (distance > 50) onPrevious();
        if (distance < -50) onNext();
        touchStartX.current = null;
      }}
    >
      <div className="relative flex max-h-full w-full max-w-5xl flex-col items-center" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-1 right-0 z-10 grid h-10 w-10 place-items-center rounded-full bg-ink-800/90 text-ink-100 transition-colors hover:text-gold-300 sm:-top-3 sm:right-1"
          aria-label="Close photo viewer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative flex min-h-0 w-full items-center justify-center">
          <button
            type="button"
            onClick={onPrevious}
            className="absolute left-0 z-10 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full bg-ink-800/90 text-ink-100 shadow-lg transition-all hover:scale-105 hover:text-gold-300 sm:h-12 sm:w-12"
            aria-label="Previous photo"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <img
            src={photo.image}
            alt={photo.alt}
            className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain shadow-card"
          />
          <button
            type="button"
            onClick={onNext}
            className="absolute right-0 z-10 grid h-11 w-11 translate-x-1/2 place-items-center rounded-full bg-ink-800/90 text-ink-100 shadow-lg transition-all hover:scale-105 hover:text-gold-300 sm:h-12 sm:w-12"
            aria-label="Next photo"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        <div className="mt-5 max-w-3xl text-center">
          <p className="text-sm leading-relaxed text-ink-200 sm:text-base">{photo.caption}</p>
          <p className="mt-2 text-xs uppercase tracking-[0.2em] text-gold-600">
            {photo.category} · {index + 1} / {photos.length}
          </p>
        </div>
      </div>
    </div>
  );
}
