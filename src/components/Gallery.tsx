import { useEffect, useMemo, useRef, useState, type TouchEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Reveal3D } from '@/components/Motion';
import { GALLERY_PHOTOS, type GalleryPhoto } from '@/data/gallery';

const SORTED_GALLERY_PHOTOS = [...GALLERY_PHOTOS].sort((a, b) => b.date.localeCompare(a.date));

const FILTERS = ['All', 'Tournament', 'Trophy', 'Training', 'Event', 'News'] as const;

type Filter = (typeof FILTERS)[number];

export default function Gallery() {
  const [filter, setFilter] = useState<Filter>('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const isSwiping = useRef(false);

  const availableFilters = useMemo<Filter[]>(
    () => FILTERS.filter((item) => item === 'All' || SORTED_GALLERY_PHOTOS.some((photo) => photo.category === item)),
    []
  );

  const filteredPhotos = useMemo(
    () => (filter === 'All' ? SORTED_GALLERY_PHOTOS : SORTED_GALLERY_PHOTOS.filter((photo) => photo.category === filter)),
    [filter]
  );

  const currentPhoto = filteredPhotos[activeIndex] ?? filteredPhotos[0];

  useEffect(() => {
    if (!filteredPhotos.length) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setActiveIndex((index) => (index - 1 + filteredPhotos.length) % filteredPhotos.length);
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setActiveIndex((index) => (index + 1) % filteredPhotos.length);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [filteredPhotos.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [lightboxOpen]);

  function selectFilter(nextFilter: Filter) {
    setFilter(nextFilter);
    setActiveIndex(0);
    setLightboxOpen(false);
  }

  function showPrevious() {
    setActiveIndex((index) => (index - 1 + filteredPhotos.length) % filteredPhotos.length);
  }

  function showNext() {
    setActiveIndex((index) => (index + 1) % filteredPhotos.length);
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const distance = event.changedTouches[0]?.clientX - touchStartX.current;
    isSwiping.current = Math.abs(distance) > 50;
    if (distance > 50) showPrevious();
    if (distance < -50) showNext();
    touchStartX.current = null;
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

        {SORTED_GALLERY_PHOTOS.length === 0 ? (
          <div className="mt-14 grid place-items-center py-20 text-ink-400">
            <p>No photos yet.</p>
          </div>
        ) : currentPhoto ? (
          <Reveal3D className="mt-12" delay={0.25}>
            <div className="mx-auto max-w-6xl">
              <div
                className="group relative mx-auto w-full sm:max-w-[80vw] lg:max-w-[50vw]"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (isSwiping.current) {
                      isSwiping.current = false;
                      return;
                    }
                    setLightboxOpen(true);
                  }}
                  className="relative block h-[40vh] max-h-[40vh] w-full overflow-hidden rounded-3xl border border-gold-500/20 bg-ink-800/40 shadow-card focus:outline-none focus:ring-2 focus:ring-gold-400/70 sm:h-[50vh] sm:max-h-[50vh]"
                  aria-label={`Open photo: ${currentPhoto.caption}`}
                >
                  <AnimatePresence initial={false} mode="wait">
                    <motion.img
                      key={currentPhoto.image}
                      src={currentPhoto.image}
                      alt={currentPhoto.alt}
                      width={1200}
                      height={900}
                      loading={activeIndex === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-contain"
                      initial={{ opacity: 0, scale: 1.015 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                    />
                  </AnimatePresence>
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/35 via-transparent to-transparent opacity-70" />
                </button>

                <CarouselArrow direction="previous" onClick={showPrevious} />
                <CarouselArrow direction="next" onClick={showNext} />
              </div>

              <div className="mt-6 text-center">
                <span className="text-[10px] uppercase tracking-[0.25em] text-gold-600">{currentPhoto.category}</span>
                <p className="mx-auto mt-3 max-w-4xl text-base leading-relaxed text-ink-200 sm:text-lg">
                  {currentPhoto.caption}
                </p>
                <p className="mt-3 text-xs font-medium tracking-[0.18em] text-ink-400">
                  {activeIndex + 1} / {filteredPhotos.length}
                </p>
                <div className="mt-3 flex items-center justify-center gap-1.5" aria-label="Gallery slide indicators">
                  {filteredPhotos.map((photo, index) => (
                    <button
                      key={photo.image}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        index === activeIndex ? 'w-7 bg-gold-500' : 'w-1.5 bg-ink-700 hover:bg-gold-500/60'
                      }`}
                      aria-label={`Show photo ${index + 1}`}
                      aria-current={index === activeIndex}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-7 flex gap-3 overflow-x-auto px-1 pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {filteredPhotos.map((photo, index) => (
                  <button
                    key={photo.image}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className={`group/thumb relative w-24 shrink-0 snap-start overflow-hidden rounded-xl border-2 bg-ink-950 transition-all duration-300 sm:w-32 ${
                      index === activeIndex
                        ? 'border-gold-500 shadow-glow-gold'
                        : 'border-ink-700/60 opacity-65 hover:border-gold-500/50 hover:opacity-100'
                    }`}
                    aria-label={`Show photo ${index + 1}: ${photo.caption}`}
                    aria-current={index === activeIndex}
                  >
                    <div className="aspect-[4/3]">
                      <img
                        src={photo.image}
                        alt={photo.alt}
                        width={320}
                        height={240}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover/thumb:scale-105"
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </Reveal3D>
        ) : null}
      </div>

      {lightboxOpen && currentPhoto && (
        <GalleryLightbox
          photos={filteredPhotos}
          index={activeIndex}
          onClose={() => setLightboxOpen(false)}
          onPrevious={showPrevious}
          onNext={showNext}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        />
      )}
    </section>
  );
}

function CarouselArrow({
  direction,
  onClick,
}: {
  direction: 'previous' | 'next';
  onClick: () => void;
}) {
  const isPrevious = direction === 'previous';
  const label = isPrevious ? 'Previous photo' : 'Next photo';
  const Icon = isPrevious ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`absolute top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-gold-300/50 bg-gold-500 text-ink-950 shadow-lg transition-all duration-300 hover:scale-110 hover:bg-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-200 sm:h-14 sm:w-14 ${
        isPrevious ? 'left-3 sm:-left-7' : 'right-3 sm:-right-7'
      }`}
      aria-label={label}
    >
      <Icon className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={2.5} />
    </button>
  );
}

function GalleryLightbox({
  photos,
  index,
  onClose,
  onPrevious,
  onNext,
  onTouchStart,
  onTouchEnd,
}: {
  photos: GalleryPhoto[];
  index: number;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onTouchStart: (event: TouchEvent<HTMLDivElement>) => void;
  onTouchEnd: (event: TouchEvent<HTMLDivElement>) => void;
}) {
  const photo = photos[index];

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-ink-950/95 p-5 backdrop-blur-sm sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Gallery photo viewer"
      onClick={onClose}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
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
            width={1200}
            height={900}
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
