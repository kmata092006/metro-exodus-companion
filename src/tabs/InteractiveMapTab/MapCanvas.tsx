import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ImageOverlay,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  Tooltip,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { Layers, Maximize2, Minus, Plus } from 'lucide-react';
import { getMapBounds, wikiToLeaflet } from '../../services/mapCoords';
import type {
  ItemCategory,
  MapPin,
  ObtainableItem,
  ObtainedPinsMode,
  PoiCategory,
  RegionMapData,
} from '../../types';
import {
  getObtainableDivIcon,
  getObtainableIconPath,
  getPoiDivIcon,
  ITEM_CATEGORY_META,
  POI_CATEGORY_META,
} from './mapIcons';
import { PinPopupContent } from './PinPopupContent';
import { PoiPopupContent } from './PoiPopupContent';

const PIN_CATEGORY_SINGULAR: Record<ItemCategory, string> = {
  diary: 'Diary',
  postcard: 'Postcard',
  sheet_music: 'Sheet Music',
  night_hunter_stash: 'Night Hunter Stash',
  side_item: 'Crew Item',
  suit_upgrade: 'Suit Upgrade',
  base_weapon: 'Base Weapon',
  weapon_upgrade: 'Weapon Mod',
};

const SPIDERFY_PIXEL_THRESHOLD = 26;

interface SpiderfyState {
  mapId: string;
  center: [number, number];
  positions: Record<string, [number, number]>;
}

function MapSpiderfyBridge({
  mapRef,
  onCollapse,
}: {
  mapRef: React.MutableRefObject<L.Map | null>;
  onCollapse: () => void;
}) {
  const map = useMapEvents({
    click: () => onCollapse(),
    zoomstart: () => onCollapse(),
  });

  useEffect(() => {
    mapRef.current = map;
    return () => {
      if (mapRef.current === map) {
        mapRef.current = null;
      }
    };
  }, [map, mapRef]);

  return null;
}

export interface ActiveFlyTarget {
  mapId: string;
  pinId: string;
  token: number;
}

interface MapCanvasProps {
  activeMap: RegionMapData;
  itemsById: Map<string, ObtainableItem>;
  obtainedItems: Record<string, boolean>;
  itemNotes: Record<string, string>;
  obtainedPinsMode: ObtainedPinsMode;
  visibleItemCategories: ItemCategory[];
  showPois: boolean;
  visiblePoiCategories: PoiCategory[];
  flyTarget: ActiveFlyTarget | null;
  pulsingPinId: string | null;
  drawerOpen: boolean;
  onOpenDrawer: () => void;
  onToggleItem: (itemId: string) => void;
  onNoteChange: (itemId: string, note: string) => void;
  onInspectItem: (itemId: string, checklistGroup: 'collectibles' | 'gear-mods') => void;
  onFlyHandled: () => void;
}

function getPaddedBounds(bounds: [number, number]): L.LatLngBoundsExpression {
  const [width, height] = bounds;
  const padX = Math.round(width * 0.2);
  const padY = Math.round(height * 0.2);
  return [
    [-padY, -padX],
    [height + padY, width + padX],
  ];
}

function MapViewportController({
  activeMap,
  flyTarget,
  markerRefs,
  onFlyHandled,
}: {
  activeMap: RegionMapData;
  flyTarget: ActiveFlyTarget | null;
  markerRefs: React.MutableRefObject<Record<string, L.Marker | null>>;
  onFlyHandled: () => void;
}) {
  const map = useMap();
  const lastFittedMapRef = useRef<string | null>(null);
  const lastFlyTokenRef = useRef<number | null>(null);
  const flyingUntilRef = useRef<number>(0);
  const boundsRef = useRef(activeMap.bounds);
  boundsRef.current = activeMap.bounds;

  // Keep Leaflet viewport synced with container resizes (window resize, drawer collapse/expand)
  // and re-fit / re-center the region so it scales proportionally with its card.
  useEffect(() => {
    const container = map.getContainer();
    let frame: number | null = null;
    const observer = new ResizeObserver(() => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        frame = null;
        map.invalidateSize({ animate: false });
        if (Date.now() < flyingUntilRef.current) return;
        const size = map.getSize();
        if (size.x < 10 || size.y < 10) return;
        map.fitBounds(getMapBounds(boundsRef.current), {
          padding: [16, 16],
          animate: false,
        });
      });
    });
    observer.observe(container);
    return () => {
      observer.disconnect();
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [map]);

  // Fit map bounds cleanly whenever region switches (unless a pin focus is immediately queued)
  useEffect(() => {
    if (lastFittedMapRef.current === activeMap.id) return;
    lastFittedMapRef.current = activeMap.id;
    const isFocusingThisMap = flyTarget && flyTarget.mapId === activeMap.id;
    if (!isFocusingThisMap) {
      map.invalidateSize({ animate: false });
      map.fitBounds(getMapBounds(activeMap.bounds), {
        padding: [16, 16],
        animate: false,
      });
    }
  }, [activeMap.id, activeMap.bounds, flyTarget, map]);

  // Smooth flyTo + popup open when Locate on Map fires
  useEffect(() => {
    if (!flyTarget || flyTarget.mapId !== activeMap.id) return;
    if (lastFlyTokenRef.current === flyTarget.token) return;

    const pin = activeMap.pins.find((p) => p.id === flyTarget.pinId);
    if (!pin) {
      lastFlyTokenRef.current = flyTarget.token;
      onFlyHandled();
      return;
    }

    lastFlyTokenRef.current = flyTarget.token;
    const targetLatLng = wikiToLeaflet(pin.x, pin.y);
    const targetZoom = activeMap.bounds[0] <= 1024 ? 1 : 0.75;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const openTargetPopup = () => {
      const marker = markerRefs.current[pin.id];
      if (marker) {
        marker.openPopup();
      }
    };

    map.invalidateSize({ animate: false });
    flyingUntilRef.current = Date.now() + 1800;
    if (reducedMotion) {
      map.setView(targetLatLng, targetZoom, { animate: false });
      window.setTimeout(openTargetPopup, 60);
    } else {
      map.flyTo(targetLatLng, targetZoom, { duration: 0.75 });
      const timer = window.setTimeout(openTargetPopup, 800);
      onFlyHandled();
      return () => window.clearTimeout(timer);
    }

    onFlyHandled();
  }, [activeMap.id, activeMap.bounds, activeMap.pins, flyTarget, map, markerRefs, onFlyHandled]);

  return null;
}

function MapOverlayControls({
  bounds,
  drawerOpen,
  onOpenDrawer,
}: {
  bounds: [number, number];
  drawerOpen: boolean;
  onOpenDrawer: () => void;
}) {
  const map = useMap();
  const controlsRef = useRef<HTMLDivElement | null>(null);
  const drawerBtnRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (controlsRef.current) {
      L.DomEvent.disableClickPropagation(controlsRef.current);
      L.DomEvent.disableScrollPropagation(controlsRef.current);
    }
    if (drawerBtnRef.current) {
      L.DomEvent.disableClickPropagation(drawerBtnRef.current);
      L.DomEvent.disableScrollPropagation(drawerBtnRef.current);
    }
  }, [drawerOpen]);

  return (
    <>
      {/* Custom Dark Metro Zoom & Fit Controls */}
      <div
        ref={controlsRef}
        className="pointer-events-auto absolute left-3 top-3 z-[500] flex flex-col gap-1.5 rounded-xl border border-[var(--border-hover)] bg-[#14161b]/92 p-1.5 shadow-lg backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => map.zoomIn()}
          title="Zoom in"
          aria-label="Zoom in"
          className="launcher-control flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)]"
        >
          <Plus className="h-4 w-4" strokeWidth={2.25} />
        </button>
        <button
          type="button"
          onClick={() => map.zoomOut()}
          title="Zoom out"
          aria-label="Zoom out"
          className="launcher-control flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--bg-card-hover)]"
        >
          <Minus className="h-4 w-4" strokeWidth={2.25} />
        </button>
        <div className="mx-1 h-px bg-[var(--border-hairline)]" aria-hidden="true" />
        <button
          type="button"
          onClick={() =>
            map.fitBounds(getMapBounds(bounds), {
              padding: [16, 16],
              animate: true,
            })
          }
          title="Reset view / Fit bounds"
          aria-label="Reset map view"
          className="launcher-control flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[var(--pill-diary-text)] hover:border-[var(--pill-diary-border)] hover:bg-[var(--pill-diary-bg)]"
        >
          <Maximize2 className="h-3.5 w-3.5" strokeWidth={2.25} />
        </button>
      </div>

      {/* Expand Layers Drawer Button (shown when collapsed) */}
      {!drawerOpen && (
        <div
          ref={drawerBtnRef}
          className="pointer-events-auto absolute right-3 top-3 z-[500]"
        >
          <button
            type="button"
            onClick={onOpenDrawer}
            className="launcher-control inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-hover)] bg-[#14161b]/92 px-3 text-xs font-semibold text-[var(--text-primary)] shadow-lg backdrop-blur-md hover:border-[var(--accent-nixie)]"
          >
            <Layers className="h-3.5 w-3.5 text-[var(--accent-nixie)]" />
            <span>Layers</span>
          </button>
        </div>
      )}
    </>
  );
}

export function MapCanvas({
  activeMap,
  itemsById,
  obtainedItems,
  itemNotes,
  obtainedPinsMode,
  visibleItemCategories,
  showPois,
  visiblePoiCategories,
  flyTarget,
  pulsingPinId,
  drawerOpen,
  onOpenDrawer,
  onToggleItem,
  onNoteChange,
  onInspectItem,
  onFlyHandled,
}: MapCanvasProps) {
  const markerRefs = useRef<Record<string, L.Marker | null>>({});
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [spiderfy, setSpiderfy] = useState<SpiderfyState | null>(null);

  const collapseSpiderfy = useCallback(() => {
    setSpiderfy((prev) => (prev ? null : prev));
  }, []);

  useEffect(() => {
    setSpiderfy(null);
  }, [activeMap.id, flyTarget?.token]);

  const activeSpiderfy = spiderfy && spiderfy.mapId === activeMap.id ? spiderfy : null;

  const imageBounds = useMemo(() => getMapBounds(activeMap.bounds), [activeMap.bounds]);
  const maxBounds = useMemo(() => getPaddedBounds(activeMap.bounds), [activeMap.bounds]);

  const visibleItemSet = useMemo(() => new Set(visibleItemCategories), [visibleItemCategories]);
  const visiblePoiSet = useMemo(() => new Set(visiblePoiCategories), [visiblePoiCategories]);

  const visiblePins = useMemo(() => {
    return activeMap.pins.filter((pin) => {
      if (!visibleItemSet.has(pin.category)) return false;
      const isComplete =
        pin.itemIds.length > 0 && pin.itemIds.every((id) => Boolean(obtainedItems[id]));
      if (isComplete && obtainedPinsMode === 'hide') return false;
      return true;
    });
  }, [activeMap.pins, visibleItemSet, obtainedItems, obtainedPinsMode]);

  const visiblePois = useMemo(() => {
    if (!showPois) return [];
    return activeMap.pois.filter((poi) => visiblePoiSet.has(poi.category));
  }, [activeMap.pois, showPois, visiblePoiSet]);

  const buildPinIcon = (pin: MapPin) => {
    const total = pin.itemIds.length;
    const done = pin.itemIds.filter((id) => Boolean(obtainedItems[id])).length;
    const state: 'unobtained' | 'partial' | 'complete' =
      total > 0 && done >= total ? 'complete' : done > 0 ? 'partial' : 'unobtained';
    const badgeText =
      total > 1 ? (state === 'complete' ? `${done}/${total}` : `${done}/${total}`) : undefined;
    const dimmed = state === 'complete' && obtainedPinsMode === 'dim';
    const pulsing = pulsingPinId === pin.id;

    return getObtainableDivIcon({
      iconPath: getObtainableIconPath(pin),
      color: ITEM_CATEGORY_META[pin.category].color,
      state,
      badgeText,
      dimmed,
      pulsing,
    });
  };

  const handleObtainablePinClick = useCallback(
    (pin: MapPin) => {
      const map = mapInstanceRef.current;
      if (!map) return;

      // Clicking a pin that is already spread opens its normal popup.
      if (activeSpiderfy && pin.id in activeSpiderfy.positions) {
        return;
      }

      const clickedPt = map.latLngToContainerPoint(wikiToLeaflet(pin.x, pin.y));
      const cluster = visiblePins.filter((candidate) => {
        const pt = map.latLngToContainerPoint(wikiToLeaflet(candidate.x, candidate.y));
        return Math.hypot(pt.x - clickedPt.x, pt.y - clickedPt.y) <= SPIDERFY_PIXEL_THRESHOLD;
      });

      if (cluster.length <= 1) {
        if (activeSpiderfy) setSpiderfy(null);
        return;
      }

      // Close popup immediately so the first click expands the cluster instead of hiding pins.
      const marker = markerRefs.current[pin.id];
      if (marker) {
        marker.closePopup();
        window.setTimeout(() => marker.closePopup(), 0);
      }

      const pts = cluster.map((c) => map.latLngToContainerPoint(wikiToLeaflet(c.x, c.y)));
      const cx = pts.reduce((acc, p) => acc + p.x, 0) / pts.length;
      const cy = pts.reduce((acc, p) => acc + p.y, 0) / pts.length;
      const centerLatLng = map.containerPointToLatLng(L.point(cx, cy));
      const radiusPx = Math.max(38, Math.min(76, 22 + cluster.length * 8));
      const ordered = [...cluster].sort((a, b) => a.title.localeCompare(b.title));
      const startAngle = ordered.length === 2 ? 0 : -Math.PI / 2;

      const positions: Record<string, [number, number]> = {};
      ordered.forEach((member, idx) => {
        const angle = startAngle + (idx * 2 * Math.PI) / ordered.length;
        const spreadPt = L.point(cx + Math.cos(angle) * radiusPx, cy + Math.sin(angle) * radiusPx);
        const spreadLatLng = map.containerPointToLatLng(spreadPt);
        positions[member.id] = [spreadLatLng.lat, spreadLatLng.lng];
      });

      setSpiderfy({
        mapId: activeMap.id,
        center: [centerLatLng.lat, centerLatLng.lng],
        positions,
      });
    },
    [activeMap.id, activeSpiderfy, visiblePins],
  );

  return (
    <div className="aurora-map-canvas aurora-map-card relative h-full min-h-[360px] min-w-0 flex-1 overflow-hidden rounded-[14px] border border-[var(--border-hairline)] bg-[#0e0f12] shadow-[0_8px_24px_rgba(0,0,0,0.28)]">
      <MapContainer
        crs={L.CRS.Simple}
        bounds={imageBounds}
        maxBounds={maxBounds}
        maxBoundsViscosity={0.85}
        minZoom={-4}
        maxZoom={2}
        zoomSnap={0.1}
        zoomDelta={0.5}
        wheelPxPerZoomLevel={90}
        zoomControl={false}
        attributionControl={false}
        className="h-full w-full"
      >
        <ImageOverlay key={activeMap.id} url={activeMap.imagePath} bounds={imageBounds} />

        <MapSpiderfyBridge mapRef={mapInstanceRef} onCollapse={collapseSpiderfy} />

        <MapViewportController
          activeMap={activeMap}
          flyTarget={flyTarget}
          markerRefs={markerRefs}
          onFlyHandled={onFlyHandled}
        />

        <MapOverlayControls
          bounds={activeMap.bounds}
          drawerOpen={drawerOpen}
          onOpenDrawer={onOpenDrawer}
        />

        {/* Spiderfy Connector Legs */}
        {activeSpiderfy &&
          Object.entries(activeSpiderfy.positions).map(([pinId, pos]) => (
            <Polyline
              key={`leg-${pinId}`}
              positions={[activeSpiderfy.center, pos]}
              interactive={false}
              pathOptions={{
                color: '#e59a3c',
                weight: 1.5,
                opacity: 0.65,
                dashArray: '3 4',
              }}
            />
          ))}

        {/* Reference POIs (Map-Only — Rendered slightly below obtainables) */}
        {visiblePois.map((poi) => {
          const poiMeta = POI_CATEGORY_META[poi.category];
          return (
            <Marker
              key={poi.id}
              position={wikiToLeaflet(poi.x, poi.y)}
              icon={getPoiDivIcon(poi.category)}
              zIndexOffset={-100}
            >
              <Tooltip
                direction="top"
                offset={[0, -15]}
                opacity={1}
                className="aurora-map-tooltip"
              >
                <span className="flex items-center gap-1.5">
                  <span
                    className="font-mono text-[0.625rem] font-semibold uppercase tracking-wide"
                    style={{ color: poiMeta.color }}
                  >
                    {poiMeta.label}
                  </span>
                  <span className="text-[var(--text-muted)]">&middot;</span>
                  <span className="font-medium text-[var(--text-primary)]">{poi.title}</span>
                </span>
              </Tooltip>
              <Popup minWidth={230} maxWidth={290} autoPanPadding={[32, 32]}>
                <PoiPopupContent poi={poi} />
              </Popup>
            </Marker>
          );
        })}

        {/* Trackable Obtainable Pins */}
        {visiblePins.map((pin) => {
          const linkedItems = pin.itemIds
            .map((id) => itemsById.get(id))
            .filter((item): item is ObtainableItem => Boolean(item));
          const isPulsing = pulsingPinId === pin.id;
          const isSpiderfied = Boolean(activeSpiderfy && pin.id in activeSpiderfy.positions);
          const position = activeSpiderfy?.positions[pin.id] ?? wikiToLeaflet(pin.x, pin.y);
          const catMeta = ITEM_CATEGORY_META[pin.category];
          const doneCount = pin.itemIds.filter((id) => Boolean(obtainedItems[id])).length;
          const totalCount = pin.itemIds.length;

          return (
            <Marker
              key={pin.id}
              ref={(ref) => {
                markerRefs.current[pin.id] = ref;
              }}
              position={position}
              icon={buildPinIcon(pin)}
              zIndexOffset={isPulsing ? 500 : isSpiderfied ? 350 : 100}
              eventHandlers={{
                click: () => handleObtainablePinClick(pin),
              }}
            >
              <Tooltip
                direction="top"
                offset={[0, -18]}
                opacity={1}
                className="aurora-map-tooltip"
              >
                <span className="flex items-center gap-1.5">
                  <span
                    className="font-mono text-[0.625rem] font-semibold uppercase tracking-wide"
                    style={{ color: catMeta.color }}
                  >
                    {PIN_CATEGORY_SINGULAR[pin.category]}
                  </span>
                  <span className="text-[var(--text-muted)]">&middot;</span>
                  <span className="font-medium text-[var(--text-primary)]">{pin.title}</span>
                  {totalCount > 1 && (
                    <span className="nixie-counter ml-0.5 text-[0.625rem] font-semibold text-[var(--text-secondary)]">
                      ({doneCount}/{totalCount})
                    </span>
                  )}
                </span>
              </Tooltip>
              <Popup minWidth={304} maxWidth={340} autoPanPadding={[40, 40]}>
                <PinPopupContent
                  pin={pin}
                  linkedItems={linkedItems}
                  obtainedItems={obtainedItems}
                  itemNotes={itemNotes}
                  onToggleItem={onToggleItem}
                  onNoteChange={onNoteChange}
                  onInspectItem={onInspectItem}
                />
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
