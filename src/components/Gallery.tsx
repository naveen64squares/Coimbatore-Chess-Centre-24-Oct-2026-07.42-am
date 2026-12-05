import { useEffect, useState, useCallback, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Image as ImageIcon,
  ExternalLink,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Reveal3D } from '@/components/Motion';

type Photo = {
  id: string;
  url: string;
  caption: string | null;
  title: string | null;
  description: string | null;
  category: string | null;
  link_url: string | null;
  link_label: string | null;
};

const FILTERS = ['All', 'Tournament', 'Trophy', 'Training', 'Event', 'News'];

export default function Gallery() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [filter, setFilter] = useState('All');

  const fetchPhotos = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('gallery_photos')
      .select('id, url, caption, title, description, category, link_url, link_label')
      .order('created_at', { ascending: false });
    if (error) {
      console.error('[Gallery] Fetch photos error:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      });
    }
    if (!error && data) setPhotos(data as Photo[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  const filtered =
    filter === 'All'
      ? photos
      : photos.filter((p) => (p.category || '').toLowerCase() === filter.toLowerCase());

  useEffect(() => {
    if (current > filtered.length - 1) setCurrent(Math.max(0, filtered.length - 1));
  }, [filtered.length, current]);

  const goPrev = useCallback(
    () => setCurrent((i) => (filtered.length === 0 ? 0 : (i - 1 + filtered.length) % filtered.length)),
    [filtered.length]
  );
  const goNext = useCallback(
    () => setCurrent((i) => (filtered.length === 0 ? 0 : (i + 1) % filtered.length)),
    [filtered.length]
  );

  useEffect(() => {
    if (filtered.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev, filtered.length]);

  const photo = filtered.length > 0 ? filtered[current] : null;

  return (
    <section id="gallery" className="relative py-28 bg-gradient-to-b from-ink-900 to-ink-950">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal3D className="text-center max-w-2xl mx-auto">
          <span className="text-xs uppercase tracking-[0.3em] text-gold-600">News & Gallery</span>
          <h2 className="mt-4 font-display text-4xl lg:text-5xl font-semibold text-ink-50 text-balance">
            Tournaments, trophies & moments
          </h2>
          <p className="mt-4 text-ink-300">
            A peek into life at the centre — flip through highlights with the arrows or your
            keyboard.
          </p>
        </Reveal3D>

        <Reveal3D className="mt-10 flex flex-wrap items-center justify-between gap-4" delay={0.15}>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => {
                  setFilter(f);
                  setCurrent(0);
                }}
                className={`px-4 py-1.5 rounded-full text-sm transition-all duration-300 ${
                  filter === f
                    ? 'bg-gradient-to-r from-gold-500 to-gold-400 text-white font-semibold shadow-glow-gold'
                    : 'border border-ink-700/60 text-ink-300 hover:border-gold-500/40 hover:text-gold-700'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </Reveal3D>

        {loading ? (
          <div className="mt-14 grid place-items-center py-20">
            <Loader2 className="w-8 h-8 text-gold-600 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-14 grid place-items-center py-20 text-ink-400">
            <ImageIcon className="w-10 h-10 mb-3 opacity-50" />
            <p>No photos in this category yet.</p>
          </div>
        ) : (
          <FeaturedCarousel
            photo={photo!}
            index={current}
            total={filtered.length}
            onPrev={goPrev}
            onNext={goNext}
          />
        )}
      </div>
    </section>
  );
}

function FeaturedCarousel({
  photo,
  index,
  total,
  onPrev,
  onNext,
}: {
  photo: Photo;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const touchStartX = useRef<number | null>(null);
  const [direction, setDirection] = useState(0);
  const prevIndex = useRef(index);

  useEffect(() => {
    setDirection(index > prevIndex.current || (prevIndex.current === total - 1 && index === 0) ? 1 : -1);
    prevIndex.current = index;
  }, [index, total]);

  return (
    <div
      className="mt-12 select-none"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        if (dx > 50) onPrev();
        else if (dx < -50) onNext();
        touchStartX.current = null;
      }}
    >
      <div className="relative mx-auto max-w-4xl">
        <button
          onClick={onPrev}
          className="absolute left-0 sm:-left-6 top-1/2 -translate-y-1/2 z-20 grid place-items-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-ink-800/80 text-ink-100 hover:text-gold-300 hover:bg-ink-700 hover:scale-110 transition-all duration-200 shadow-lg"
          aria-label="Previous photo"
        >
          <ChevronLeft className="w-7 h-7 sm:w-8 sm:h-8" />
        </button>

        <button
          onClick={onNext}
          className="absolute right-0 sm:-right-6 top-1/2 -translate-y-1/2 z-20 grid place-items-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-ink-800/80 text-ink-100 hover:text-gold-300 hover:bg-ink-700 hover:scale-110 transition-all duration-200 shadow-lg"
          aria-label="Next photo"
        >
          <ChevronRight className="w-7 h-7 sm:w-8 sm:h-8" />
        </button>

        <figure
          key={photo.id}
          className="relative overflow-hidden rounded-2xl border border-gold-500/15 shadow-card bg-ink-950"
          style={{
            animation: `${direction >= 0 ? 'slideInRight' : 'slideInLeft'} 0.5s ease-out`,
          }}
        >
          <div className="relative aspect-[16/10] w-full bg-ink-950">
            <img
              src={photo.url}
              alt={photo.title || photo.caption || 'Gallery photo'}
              loading="eager"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/10 to-transparent pointer-events-none" />

            {photo.category && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-ink-950/70 backdrop-blur-sm text-[10px] uppercase tracking-wider text-gold-300 border border-gold-500/20">
                {photo.category}
              </span>
            )}

            {photo.link_url && (
              <a
                href={photo.link_url}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-500/90 text-white text-xs font-semibold hover:bg-gold-500 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {photo.link_label || 'View Details'}
              </a>
            )}

            {(photo.title || photo.description || photo.caption) && (
              <figcaption className="absolute bottom-0 left-0 right-0 p-5 sm:p-7 text-left pointer-events-none">
                {photo.title && (
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ink-50">
                    {photo.title}
                  </h3>
                )}
                {photo.description && (
                  <p className="mt-2 text-ink-200 text-sm sm:text-base leading-relaxed line-clamp-3">
                    {photo.description}
                  </p>
                )}
                {!photo.title && !photo.description && photo.caption && (
                  <p className="text-ink-200 text-sm leading-relaxed">{photo.caption}</p>
                )}
              </figcaption>
            )}
          </div>
        </figure>

        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            onClick={onPrev}
            className="grid place-items-center w-9 h-9 rounded-full border border-ink-700/60 text-ink-300 hover:border-gold-500/40 hover:text-gold-700 transition-colors sm:hidden"
            aria-label="Previous photo"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <span className="text-sm text-ink-400">
            <span className="text-gold-400 font-semibold">{index + 1}</span>
            <span className="text-ink-600"> / </span>
            {total}
          </span>

          <button
            onClick={onNext}
            className="grid place-items-center w-9 h-9 rounded-full border border-ink-700/60 text-ink-300 hover:border-gold-500/40 hover:text-gold-700 transition-colors sm:hidden"
            aria-label="Next photo"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
