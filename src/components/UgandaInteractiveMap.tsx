import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import { ArrowRight, Compass, MapPin } from 'lucide-react';
import type { Destination, SafariPackage } from '../types/safari';

const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';
const UGANDA_CENTER = { lat: 1.3733, lng: 32.2903 };
const Z_INDEX_SELECTED = 1000;
const Z_INDEX_HOVER = 999;

interface UgandaInteractiveMapProps {
  destinations: Destination[];
  packages: SafariPackage[];
}

interface LatLngLiteral {
  lat: number;
  lng: number;
}

interface DestinationWithCoords {
  destination: Destination;
  position: LatLngLiteral;
  baseZIndex: number;
}

interface DestinationMarkerProps {
  item: DestinationWithCoords;
  isSelected: boolean;
  isHovered: boolean;
  infoWindowOpen: boolean;
  onSelect: (dest: Destination) => void;
  onCloseInfoWindow: () => void;
  onHoverChange: (id: string | null) => void;
}

function DestinationMarker({
  item,
  isSelected,
  isHovered,
  infoWindowOpen,
  onSelect,
  onCloseInfoWindow,
  onHoverChange,
}: DestinationMarkerProps) {
  const { destination, position, baseZIndex } = item;
  const [markerRef, marker] = useAdvancedMarkerRef();

  const zIndex = isSelected
    ? Z_INDEX_SELECTED
    : isHovered
    ? Z_INDEX_HOVER
    : baseZIndex;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        zIndex={zIndex}
        title={destination.name}
        onClick={() => onSelect(destination)}
        onMouseEnter={() => onHoverChange(destination.id)}
        onMouseLeave={() => onHoverChange(null)}
      >
        <Pin
          background={isSelected ? '#D6A84E' : '#102D22'}
          borderColor={isSelected ? '#102D22' : '#D6A84E'}
          glyphColor={isSelected ? '#102D22' : '#F5F2E9'}
          scale={isSelected ? 1.25 : isHovered ? 1.15 : 1.0}
        />
      </AdvancedMarker>

      {isSelected && infoWindowOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={240}
          onCloseClick={onCloseInfoWindow}
        >
          <div className="p-1 text-[#102D22] space-y-1.5">
            <p className="text-[10px] uppercase tracking-wider font-semibold text-[#183D2E]">
              {destination.region}
            </p>
            <h4 className="font-display text-sm font-semibold text-[#102D22] leading-snug">
              {destination.name}
            </h4>
            <p className="text-xs text-[#1B2921]/80 line-clamp-2">
              {destination.shortDescription}
            </p>
            <Link
              to={`/destinations/${destination.slug}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#102D22] hover:text-[#D6A84E] pt-0.5"
            >
              View Destination
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function MapCameraSync({
  selectedDestination,
}: {
  selectedDestination: Destination | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || !selectedDestination) return;
    const lat = Number(selectedDestination.latitude);
    const lng = Number(selectedDestination.longitude);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.panTo({ lat, lng });
    }
  }, [map, selectedDestination]);

  return null;
}

function MapCanvas({
  items,
  selectedId,
  infoWindowOpen,
  onSelect,
  onCloseInfoWindow,
}: {
  items: DestinationWithCoords[];
  selectedId: string;
  infoWindowOpen: boolean;
  onSelect: (dest: Destination) => void;
  onCloseInfoWindow: () => void;
}) {
  const status = useApiLoadingStatus();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const selectedDestination =
    items.find((item) => item.destination.id === selectedId)?.destination || null;

  useEffect(() => {
    if (status === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }, [status]);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#E8E3D5] text-[#102D22]">
        <Compass className="w-8 h-8 text-[#D6A84E] mb-3" />
        <p className="font-display text-lg font-semibold">Interactive Map Unavailable</p>
        <p className="text-xs text-[#1B2921]/75 max-w-sm mt-1">
          Use the destination buttons below to browse Uganda’s national parks and wildlife reserves.
        </p>
      </div>
    );
  }

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      defaultCenter={UGANDA_CENTER}
      defaultZoom={7}
      gestureHandling="cooperative"
      streetViewControl={false}
      mapTypeControl={true}
      fullscreenControl={true}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      className="w-full h-full"
    >
      <MapCameraSync selectedDestination={selectedDestination} />
      {items.map((item) => (
        <DestinationMarker
          key={item.destination.id}
          item={item}
          isSelected={item.destination.id === selectedId}
          isHovered={hoveredId === item.destination.id}
          infoWindowOpen={infoWindowOpen}
          onSelect={onSelect}
          onCloseInfoWindow={onCloseInfoWindow}
          onHoverChange={setHoveredId}
        />
      ))}
    </GoogleMap>
  );
}

export function UgandaInteractiveMap({ destinations, packages }: UgandaInteractiveMapProps) {
  const [selectedId, setSelectedId] = useState<string>(destinations[0]?.id || '');
  const [infoWindowOpen, setInfoWindowOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!selectedId && destinations.length > 0) {
      setSelectedId(destinations[0].id);
    }
  }, [destinations, selectedId]);

  // Sort markers by latitude descending so southern pins render cleanly above northern pins
  const markerItems = useMemo<DestinationWithCoords[]>(() => {
    return destinations
      .map((destination) => ({
        destination,
        lat: Number(destination.latitude),
        lng: Number(destination.longitude),
      }))
      .filter((entry) => Number.isFinite(entry.lat) && Number.isFinite(entry.lng))
      .sort((a, b) => b.lat - a.lat)
      .map((entry, index) => ({
        destination: entry.destination,
        position: { lat: entry.lat, lng: entry.lng },
        baseZIndex: index,
      }));
  }, [destinations]);

  const selectedDestination =
    destinations.find((d) => d.id === selectedId) || destinations[0] || null;

  const handleSelectDestination = useCallback((dest: Destination) => {
    setSelectedId(dest.id);
    setInfoWindowOpen(true);
  }, []);

  const handleCloseInfoWindow = useCallback(() => {
    setInfoWindowOpen(false);
  }, []);

  const relatedPackages = selectedDestination
    ? packages
        .filter((p) => {
          const keyword = selectedDestination.name.split(' ')[0].toLowerCase();
          return (
            p.destinationsSummary.toLowerCase().includes(keyword) ||
            p.overview.toLowerCase().includes(keyword)
          );
        })
        .slice(0, 2)
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      <div className="lg:col-span-7 flex flex-col">
        <div className="relative h-[420px] sm:h-[480px] rounded-xl overflow-hidden border border-[#102D22]/15 bg-[#E8E3D5]">
          {GOOGLE_MAPS_API_KEY ? (
            <APIProvider
              apiKey={GOOGLE_MAPS_API_KEY}
              libraries={['marker']}
              language="en"
              region="UG"
            >
              <MapCanvas
                items={markerItems}
                selectedId={selectedDestination?.id || ''}
                infoWindowOpen={infoWindowOpen}
                onSelect={handleSelectDestination}
                onCloseInfoWindow={handleCloseInfoWindow}
              />
            </APIProvider>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#E8E3D5] text-[#102D22]">
              <Compass className="w-8 h-8 text-[#D6A84E] mb-3" />
              <p className="font-display text-lg font-semibold">Interactive Uganda Safari Map</p>
              <p className="text-xs text-[#1B2921]/75 max-w-sm mt-1">
                Configure VITE_GOOGLE_MAPS_API_KEY to enable the interactive Google Map view. Use the destination selector below to explore parks.
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {destinations.map((dest) => {
            const active = dest.id === selectedDestination?.id;
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => handleSelectDestination(dest)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#102D22] text-[#F5F2E9]'
                    : 'bg-[#E8E3D5] text-[#1B2921] hover:bg-[#102D22]/10'
                }`}
              >
                {dest.name.replace(' National Park', '')}
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5 bg-white border border-[#102D22]/10 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
        {selectedDestination ? (
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#183D2E] font-medium mb-2">
                <MapPin className="w-3.5 h-3.5 text-[#D6A84E]" />
                <span>{selectedDestination.region}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedDestination.bestTimeToVisit}</span>
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#102D22]">
                {selectedDestination.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#1B2921]/85">
                {selectedDestination.description}
              </p>
            </div>

            <div className="pt-4 border-t border-[#102D22]/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-semibold text-[#102D22] uppercase tracking-wider mb-2">
                  Wildlife Highlights
                </h4>
                <ul className="space-y-1 text-sm text-[#1B2921]/80">
                  {selectedDestination.wildlifeHighlights.slice(0, 4).map((w) => (
                    <li key={w}>· {w}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-[#102D22] uppercase tracking-wider mb-2">
                  Key Activities
                </h4>
                <ul className="space-y-1 text-sm text-[#1B2921]/80">
                  {selectedDestination.activities.slice(0, 4).map((a) => (
                    <li key={a}>· {a}</li>
                  ))}
                </ul>
              </div>
            </div>

            {relatedPackages.length > 0 && (
              <div className="pt-4 border-t border-[#102D22]/10">
                <h4 className="text-xs font-semibold text-[#102D22] uppercase tracking-wider mb-2">
                  Related Safari Packages
                </h4>
                <div className="space-y-2">
                  {relatedPackages.map((pkg) => (
                    <Link
                      key={pkg.id}
                      to={`/safaris/${pkg.slug}`}
                      className="flex items-center justify-between text-sm font-medium text-[#102D22] hover:text-[#D6A84E] py-1 transition-colors"
                    >
                      <span>{pkg.title}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-3 flex items-center gap-3">
              <Link
                to={`/destinations/${selectedDestination.slug}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded bg-[#102D22] text-[#F5F2E9] hover:bg-[#183D2E] transition-colors whitespace-nowrap"
              >
                Explore Destination
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={`/book?destination=${encodeURIComponent(selectedDestination.name)}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded border border-[#102D22]/20 text-[#102D22] hover:border-[#102D22] transition-colors whitespace-nowrap"
              >
                Plan Visit
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center text-[#1B2921]/60">
            <Compass className="w-8 h-8 text-[#D6A84E] mb-3" />
            <p className="text-sm">Select a national park marker on the Uganda map to explore highlights.</p>
          </div>
        )}
      </div>
    </div>
  );
}
