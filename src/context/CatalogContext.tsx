import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  BlogPost,
  Destination,
  Experience,
  GalleryItem,
  SafariPackage,
  SiteSettingsMap,
  Testimonial,
} from '../types/safari';
import {
  STATIC_BLOG_POSTS,
  STATIC_DESTINATIONS,
  STATIC_EXPERIENCES,
  STATIC_GALLERY,
  STATIC_PACKAGES,
  STATIC_SETTINGS,
  STATIC_TESTIMONIALS,
} from '../data/staticCatalog';

interface CatalogState {
  loading: boolean;
  error: string | null;
  settings: SiteSettingsMap;
  packages: SafariPackage[];
  destinations: Destination[];
  experiences: Experience[];
  gallery: GalleryItem[];
  blogPosts: BlogPost[];
  testimonials: Testimonial[];
  refresh: () => Promise<void>;
}

const CatalogContext = createContext<CatalogState | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<SiteSettingsMap>(STATIC_SETTINGS);
  const [packages, setPackages] = useState<SafariPackage[]>(STATIC_PACKAGES);
  const [destinations, setDestinations] = useState<Destination[]>(STATIC_DESTINATIONS);
  const [experiences, setExperiences] = useState<Experience[]>(STATIC_EXPERIENCES);
  const [gallery, setGallery] = useState<GalleryItem[]>(STATIC_GALLERY);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(STATIC_BLOG_POSTS);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(STATIC_TESTIMONIALS);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/public/bootstrap');
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        // Static / GitHub Pages hosting: seamlessly keep bundled static catalog
        return;
      }
      const data = await res.json();
      if (data.settings) setSettings({ ...STATIC_SETTINGS, ...data.settings });
      if (Array.isArray(data.packages) && data.packages.length > 0) setPackages(data.packages);
      if (Array.isArray(data.destinations) && data.destinations.length > 0) {
        setDestinations(data.destinations);
      }
      if (Array.isArray(data.experiences) && data.experiences.length > 0) {
        setExperiences(data.experiences);
      }
      if (Array.isArray(data.gallery) && data.gallery.length > 0) setGallery(data.gallery);
      if (Array.isArray(data.blogPosts) && data.blogPosts.length > 0) setBlogPosts(data.blogPosts);
      if (Array.isArray(data.testimonials) && data.testimonials.length > 0) {
        setTestimonials(data.testimonials);
      }
    } catch {
      // Offline or static GitHub Pages mode: retain bundled catalog without errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <CatalogContext.Provider
      value={{
        loading,
        error,
        settings,
        packages,
        destinations,
        experiences,
        gallery,
        blogPosts,
        testimonials,
        refresh,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogState {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used inside CatalogProvider.');
  }
  return ctx;
}
