import { useState } from 'react';
import { Play, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { ResilientImage } from '../components/ResilientImage';
import type { GalleryItem } from '../types/safari';

const CATEGORIES = [
  'All',
  'Wildlife',
  'Gorilla Trekking',
  'Landscapes',
  'Safari Adventures',
  'Cultural Experiences',
  'Accommodation',
];

export function GalleryPage() {
  const { gallery } = useCatalog();
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  const items = category === 'All' ? gallery : gallery.filter((i) => i.category === category);

  return (
    <div className="pt-24 pb-20 bg-[#F5F2E9] min-h-screen">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#183D2E] mb-2">
            Photo &amp; Video Gallery
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#102D22]">
            Through Uganda’s Wild Landscapes
          </h1>
          <p className="mt-4 text-base text-[#1B2921]/80">
            Explore wildlife, gorilla trekking, lodges, and river expeditions across Uganda.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-10">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#102D22] text-[#F5F2E9]'
                  : 'bg-white text-[#1B2921] border border-[#102D22]/10 hover:border-[#102D22]/30'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#102D22]/10 p-12 text-center text-sm text-[#1B2921]/70">
            No media items have been added to {category} yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item)}
                className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-[#102D22] text-left border border-[#102D22]/10"
              >
                {item.mediaType === 'video' ? (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-[#183D2E] text-[#F5F2E9] p-6">
                    <Play className="w-10 h-10 text-[#D6A84E] mb-2" />
                    <span className="font-display text-base font-medium">{item.title}</span>
                  </div>
                ) : (
                  <ResilientImage
                    src={item.mediaUrl}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#102D22]/85 via-transparent to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-5 text-[#F5F2E9]">
                  <p className="text-xs text-[#D6A84E]">{item.category}</p>
                  <h2 className="font-display text-lg font-semibold">{item.title}</h2>
                  {item.location && (
                    <p className="text-xs text-[#F5F2E9]/70 mt-0.5">{item.location}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#102D22]/92 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-w-4xl w-full bg-[#102D22] border border-white/15 rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-[#F5F2E9]">
              <div>
                <p className="text-xs text-[#D6A84E]">{selected.category}</p>
                <h3 className="font-display text-lg font-semibold">{selected.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close viewer"
                className="p-2 rounded hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-[16/10] bg-black flex items-center justify-center">
              {selected.mediaType === 'video' ? (
                <video
                  src={selected.mediaUrl}
                  controls
                  className="w-full h-full"
                />
              ) : (
                <ResilientImage
                  src={selected.mediaUrl}
                  alt={selected.title}
                  className="w-full h-full object-contain"
                />
              )}
            </div>
            {(selected.caption || selected.location) && (
              <div className="px-5 py-4 text-sm text-[#F5F2E9]/85 flex justify-between gap-4">
                <span>{selected.caption}</span>
                {selected.location && <span className="text-xs text-[#D6A84E]">{selected.location}</span>}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
