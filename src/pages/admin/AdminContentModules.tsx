import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { BlogPost, Destination, GalleryItem, Testimonial } from '../../types/safari';

interface Props {
  getToken: () => Promise<string | null>;
  onCatalogUpdated: () => Promise<void>;
}

export function AdminDestinationsModule({ getToken, onCatalogUpdated }: Props) {
  const [items, setItems] = useState<Destination[]>([]);
  const [name, setName] = useState('');
  const [region, setRegion] = useState('Western Uganda');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [heroImage, setHeroImage] = useState('/src/assets/images/hero_uganda_savannah_1795797249695.jpg');
  const [lat, setLat] = useState('0.5');
  const [lng, setLng] = useState('30.5');

  const load = useCallback(async () => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/destinations', { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setItems((await res.json()).destinations || []);
  }, [getToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/destinations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        region,
        shortDescription,
        description,
        heroImage,
        wildlifeHighlights: ['Ugandan Wildlife'],
        activities: ['Game Drives', 'Nature Walks'],
        bestTimeToVisit: 'Year-round',
        latitude: Number(lat),
        longitude: Number(lng),
        isFeatured: true,
      }),
    });
    if (res.ok) {
      setName('');
      setShortDescription('');
      setDescription('');
      await load();
      await onCatalogUpdated();
    }
  };

  const handleDelete = async (id: string) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/destinations/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    await load();
    await onCatalogUpdated();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="bg-white rounded-xl p-6 border border-[#102D22]/10 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#102D22]">Add Destination</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="Destination Name" value={name} onChange={(e) => setName(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          <input required placeholder="Region" value={region} onChange={(e) => setRegion(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          <input required placeholder="Hero Image URL" value={heroImage} onChange={(e) => setHeroImage(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          <input required placeholder="Short Summary" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} className="sm:col-span-2 px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Lat" value={lat} onChange={(e) => setLat(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
            <input required placeholder="Lng" value={lng} onChange={(e) => setLng(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          </div>
        </div>
        <textarea required rows={2} placeholder="Detailed description..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
        <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#102D22] text-[#F5F2E9] text-xs font-semibold">
          <Plus className="w-3.5 h-3.5 text-[#D6A84E]" />
          Add Destination
        </button>
      </form>

      <div className="bg-white rounded-xl border border-[#102D22]/10 divide-y divide-[#102D22]/10">
        {items.map((d) => (
          <div key={d.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#183D2E]">{d.region} · ({d.latitude}, {d.longitude})</p>
              <h4 className="font-display text-base font-semibold text-[#102D22]">{d.name}</h4>
            </div>
            <button type="button" onClick={() => handleDelete(d.id)} className="p-1.5 text-red-700 hover:bg-red-50 rounded">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminGalleryModule({ getToken, onCatalogUpdated }: Props) {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Wildlife');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [mediaUrl, setMediaUrl] = useState('');
  const [location, setLocation] = useState('');

  const load = useCallback(async () => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/gallery', { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setItems((await res.json()).items || []);
  }, [getToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/gallery', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, category, mediaType, mediaUrl, location, caption: title, isFeatured: true }),
    });
    if (res.ok) {
      setTitle('');
      setMediaUrl('');
      setLocation('');
      await load();
      await onCatalogUpdated();
    }
  };

  const handleDelete = async (id: string) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/gallery/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    await load();
    await onCatalogUpdated();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="bg-white rounded-xl p-6 border border-[#102D22]/10 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#102D22]">Add Gallery Photo or Video</h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input required placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg">
            <option>Wildlife</option>
            <option>Gorilla Trekking</option>
            <option>Landscapes</option>
            <option>Safari Adventures</option>
            <option>Cultural Experiences</option>
            <option>Accommodation</option>
          </select>
          <select value={mediaType} onChange={(e) => setMediaType(e.target.value as 'image' | 'video')} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg">
            <option value="image">Image</option>
            <option value="video">Video</option>
          </select>
          <input placeholder="Park / Location" value={location} onChange={(e) => setLocation(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
        </div>
        <input required placeholder="Media URL (https://... or /src/assets/images/...)" value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} className="w-full px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
        <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#102D22] text-[#F5F2E9] text-xs font-semibold">
          <Plus className="w-3.5 h-3.5 text-[#D6A84E]" />
          Add to Gallery
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-xl p-4 border border-[#102D22]/10 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] text-[#183D2E] font-medium">{item.category} · {item.mediaType}</p>
              <h4 className="font-display text-sm font-semibold text-[#102D22] truncate">{item.title}</h4>
            </div>
            <button type="button" onClick={() => handleDelete(item.id)} className="p-1.5 text-red-700 hover:bg-red-50 rounded shrink-0">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminBlogModule({ getToken, onCatalogUpdated }: Props) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Gorilla Trekking');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');

  const load = useCallback(async () => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/blog', { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setPosts((await res.json()).posts || []);
  }, [getToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault();
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/blog', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        category,
        excerpt,
        content,
        featuredImage: '/src/assets/images/gorilla_bwindi_mist_1795797250481.jpg',
        seoTitle: seoTitle || title,
        metaDescription: metaDescription || excerpt,
        isPublished: true,
      }),
    });
    if (res.ok) {
      setTitle('');
      setExcerpt('');
      setContent('');
      setSeoTitle('');
      setMetaDescription('');
      await load();
      await onCatalogUpdated();
    }
  };

  const handleDelete = async (id: string) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/blog/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    await load();
    await onCatalogUpdated();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handlePublish} className="bg-white rounded-xl p-6 border border-[#102D22]/10 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#102D22]">Publish Travel Guide Article</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required placeholder="Article Title" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          <input required placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          <input placeholder="SEO Title (optional)" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          <input placeholder="Meta Description (optional)" value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
        </div>
        <input required placeholder="Short Excerpt" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className="w-full px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
        <textarea required rows={4} placeholder="Full article content..." value={content} onChange={(e) => setContent(e.target.value)} className="w-full px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
        <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#102D22] text-[#F5F2E9] text-xs font-semibold">
          <Plus className="w-3.5 h-3.5 text-[#D6A84E]" />
          Publish Post
        </button>
      </form>

      <div className="bg-white rounded-xl border border-[#102D22]/10 divide-y divide-[#102D22]/10">
        {posts.map((p) => (
          <div key={p.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#183D2E]">{p.category} · {p.isPublished ? 'Published' : 'Draft'}</p>
              <h4 className="font-display text-base font-semibold text-[#102D22]">{p.title}</h4>
            </div>
            <button type="button" onClick={() => handleDelete(p.id)} className="p-1.5 text-red-700 hover:bg-red-50 rounded">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminTestimonialsModule({ getToken, onCatalogUpdated }: Props) {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [guestName, setGuestName] = useState('');
  const [guestOrigin, setGuestOrigin] = useState('');
  const [safariTaken, setSafariTaken] = useState('');
  const [quote, setQuote] = useState('');
  const [isPlaceholder, setIsPlaceholder] = useState(false);

  const load = useCallback(async () => {
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/testimonials', { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setItems((await res.json()).testimonials || []);
  }, [getToken]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/testimonials', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ guestName, guestOrigin, safariTaken, quote, rating: 5, isPlaceholder, isPublished: true }),
    });
    if (res.ok) {
      setGuestName('');
      setGuestOrigin('');
      setSafariTaken('');
      setQuote('');
      await load();
      await onCatalogUpdated();
    }
  };

  const handleDelete = async (id: string) => {
    const token = await getToken();
    if (!token) return;
    await fetch(`/api/admin/testimonials/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    await load();
    await onCatalogUpdated();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="bg-white rounded-xl p-6 border border-[#102D22]/10 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#102D22]">Add Verified Guest Testimonial</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="Guest Name" value={guestName} onChange={(e) => setGuestName(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          <input required placeholder="Country / City" value={guestOrigin} onChange={(e) => setGuestOrigin(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
          <input required placeholder="Safari Taken" value={safariTaken} onChange={(e) => setSafariTaken(e.target.value)} className="px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
        </div>
        <textarea required rows={3} placeholder="Authentic customer review quote..." value={quote} onChange={(e) => setQuote(e.target.value)} className="w-full px-3 py-2 text-xs bg-[#F5F2E9] border border-[#102D22]/15 rounded-lg" />
        <label className="inline-flex items-center gap-2 text-xs text-[#1B2921]">
          <input type="checkbox" checked={isPlaceholder} onChange={(e) => setIsPlaceholder(e.target.checked)} />
          Mark as demonstration placeholder
        </label>
        <div>
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#102D22] text-[#F5F2E9] text-xs font-semibold">
            <Plus className="w-3.5 h-3.5 text-[#D6A84E]" />
            Save Testimonial
          </button>
        </div>
      </form>

      <div className="bg-white rounded-xl border border-[#102D22]/10 divide-y divide-[#102D22]/10">
        {items.map((t) => (
          <div key={t.id} className="p-4 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-[#183D2E]">{t.guestName} · {t.guestOrigin} {t.isPlaceholder ? '· Placeholder' : ''}</p>
              <p className="text-xs text-[#1B2921]/80 mt-1">“{t.quote}”</p>
            </div>
            <button type="button" onClick={() => handleDelete(t.id)} className="p-1.5 text-red-700 hover:bg-red-50 rounded shrink-0">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
