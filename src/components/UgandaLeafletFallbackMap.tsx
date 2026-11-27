import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Destination } from '../types/safari';

export interface FallbackMapItem {
  destination: Destination;
  position: { lat: number; lng: number };
}

interface UgandaLeafletFallbackMapProps {
  items: FallbackMapItem[];
  selectedId: string;
  infoWindowOpen: boolean;
  onSelect: (dest: Destination) => void;
  onCloseInfoWindow: () => void;
}

const UGANDA_CENTER: [number, number] = [1.3733, 32.2903];

function createPinIcon(isSelected: boolean): L.DivIcon {
  const fill = isSelected ? '#D6A84E' : '#102D22';
  const stroke = isSelected ? '#102D22' : '#D6A84E';
  const dot = isSelected ? '#102D22' : '#F5F2E9';
  const size = isSelected ? 36 : 30;
  const height = Math.round(size * 1.25);

  return L.divIcon({
    className: 'tug-leaflet-pin',
    iconSize: [size, height],
    iconAnchor: [size / 2, height],
    popupAnchor: [0, -height + 4],
    html: `<svg width="${size}" height="${height}" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 3px 6px rgba(16,45,34,0.35)); cursor: pointer;">
      <path d="M16 1.5C8.268 1.5 2 7.768 2 15.5C2 25.75 16 38.5 16 38.5C16 38.5 30 25.75 30 15.5C30 7.768 23.732 1.5 16 1.5Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
      <circle cx="16" cy="15.5" r="5" fill="${dot}"/>
    </svg>`,
  });
}

export function UgandaLeafletFallbackMap({
  items,
  selectedId,
  infoWindowOpen,
  onSelect,
  onCloseInfoWindow,
}: UgandaLeafletFallbackMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});
  const onSelectRef = useRef(onSelect);
  const onCloseRef = useRef(onCloseInfoWindow);
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);

  onSelectRef.current = onSelect;
  onCloseRef.current = onCloseInfoWindow;
  navigateRef.current = navigate;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: UGANDA_CENTER,
      zoom: 7,
      scrollWheelZoom: false,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    map.on('popupclose', () => {
      onCloseRef.current();
    });

    mapRef.current = map;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    Object.values(markersRef.current).forEach((marker) => marker.remove());
    markersRef.current = {};

    items.forEach(({ destination, position }) => {
      const marker = L.marker([position.lat, position.lng], {
        icon: createPinIcon(destination.id === selectedId),
        title: destination.name,
        zIndexOffset: destination.id === selectedId ? 1000 : 0,
      }).addTo(map);

      // Build popup safely via DOM APIs (no HTML string interpolation)
      const wrapper = document.createElement('div');
      wrapper.className = 'p-0.5 text-[#102D22] space-y-1.5 min-w-[190px] max-w-[230px]';

      const regionEl = document.createElement('p');
      regionEl.className = 'text-[10px] uppercase tracking-wider font-semibold text-[#183D2E] m-0';
      regionEl.textContent = destination.region;
      wrapper.appendChild(regionEl);

      const titleEl = document.createElement('h4');
      titleEl.className = 'font-display text-sm font-semibold text-[#102D22] leading-snug m-0';
      titleEl.textContent = destination.name;
      wrapper.appendChild(titleEl);

      const descEl = document.createElement('p');
      descEl.className = 'text-xs text-[#1B2921]/80 line-clamp-2 m-0';
      descEl.textContent = destination.shortDescription;
      wrapper.appendChild(descEl);

      const linkBtn = document.createElement('button');
      linkBtn.type = 'button';
      linkBtn.className =
        'inline-flex items-center gap-1 text-xs font-semibold text-[#102D22] hover:text-[#D6A84E] pt-1 cursor-pointer bg-transparent border-0 p-0';
      linkBtn.textContent = 'View Destination →';
      linkBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        navigateRef.current(`/destinations/${destination.slug}`);
      });
      wrapper.appendChild(linkBtn);

      marker.bindPopup(wrapper, { maxWidth: 250 });
      marker.on('click', () => {
        onSelectRef.current(destination);
      });

      markersRef.current[destination.id] = marker;
    });
  }, [items]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    items.forEach(({ destination }) => {
      const marker = markersRef.current[destination.id];
      if (!marker) return;
      const selected = destination.id === selectedId;
      marker.setIcon(createPinIcon(selected));
      marker.setZIndexOffset(selected ? 1000 : 0);

      if (selected) {
        map.panTo([Number(destination.latitude), Number(destination.longitude)], {
          animate: true,
        });
        if (infoWindowOpen) {
          marker.openPopup();
        } else {
          marker.closePopup();
        }
      }
    });
  }, [items, selectedId, infoWindowOpen]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full z-0"
      aria-label="Interactive Uganda Safari Map"
    />
  );
}
