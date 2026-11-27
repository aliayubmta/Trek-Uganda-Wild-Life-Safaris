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
  paymentGatewayConfigured: boolean;
  refresh: () => Promise<void>;
}

const CatalogContext = createContext<CatalogState | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<SiteSettingsMap>({});
  const [packages, setPackages] = useState<SafariPackage[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [paymentGatewayConfigured, setPaymentGatewayConfigured] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) {
        throw new Error('Unable to load Trek Uganda safari catalog.');
      }
      const data = await res.json();
      setSettings(data.settings || {});
      setPackages(data.packages || []);
      setDestinations(data.destinations || []);
      setExperiences(data.experiences || []);
      setGallery(data.gallery || []);
      setBlogPosts(data.blogPosts || []);
      setTestimonials(data.testimonials || []);
      setPaymentGatewayConfigured(Boolean(data.paymentGatewayConfigured));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load catalog.');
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
        paymentGatewayConfigured,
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
