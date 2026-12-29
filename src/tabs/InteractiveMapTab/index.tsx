import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ITEMS, REGION_MAPS } from '../../data';
import { useProgressStore } from '../../store/useProgressStore';
import type { ItemCategory, ObtainableItem, ObtainedPinsMode, PoiCategory } from '../../types';
import { ITEM_CATEGORY_META } from './mapIcons';
import { MapCanvas, type ActiveFlyTarget } from './MapCanvas';
import { MapControlsDrawer } from './MapControlsDrawer';
import { MapRegionHeader } from './MapRegionHeader';

export function InteractiveMapTab() {
  const activeProfileId = useProgressStore((s) => s.activeProfileId);
  const profiles = useProgressStore((s) => s.profiles);
  const mapPrefs = useProgressStore((s) => s.mapPrefs);
  const mapFocusTarget = useProgressStore((s) => s.mapFocusTarget);
  const updateMapPrefs = useProgressStore((s) => s.updateMapPrefs);
  const setMapFocusTarget = useProgressStore((s) => s.setMapFocusTarget);
  const toggleItem = useProgressStore((s) => s.toggleItem);
  const setItemNote = useProgressStore((s) => s.setItemNote);
  const openObtainableItem = useProgressStore((s) => s.openObtainableItem);
  const openObtainables = useProgressStore((s) => s.openObtainables);
  const pushToast = useProgressStore((s) => s.pushToast);

  const [drawerOpen, setDrawerOpen] = useState(true);
  const [flyTarget, setFlyTarget] = useState<ActiveFlyTarget | null>(null);
  const [pulsingPinId, setPulsingPinId] = useState<string | null>(null);
  const flyCounterRef = useRef(0);
  const pulseTimerRef = useRef<number | null>(null);

  const activeProfile = profiles[activeProfileId];
  const obtainedItems = activeProfile?.obtainedItems ?? {};
  const itemNotes = activeProfile?.itemNotes ?? {};

  const obtainedPinsMode: ObtainedPinsMode =
    mapPrefs.obtainedPinsMode ?? (mapPrefs.hideCompletedPins ? 'hide' : 'dim');
  const showPois = mapPrefs.showPois ?? true;

  const activeMap = REGION_MAPS[mapPrefs.activeMapId] ?? REGION_MAPS['the-volga'];

  const itemsById = useMemo(() => {
    const map = new Map<string, ObtainableItem>();
    for (const item of ITEMS) map.set(item.id, item);
    return map;
  }, []);

  const chapterTotalItems = useMemo(
    () => ITEMS.filter((item) => item.chapterId === activeMap.chapterId).length,
    [activeMap.chapterId],
  );

  // Clean up pulse timer on unmount
  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  // Consume Locate on Map target from Obtainables or Home
  useEffect(() => {
    if (!mapFocusTarget) return;

    const targetMap = REGION_MAPS[mapFocusTarget.mapId];
    const targetPin = targetMap?.pins.find((p) => p.id === mapFocusTarget.pinId);
    if (!targetMap || !targetPin) {
      setMapFocusTarget(null);
      return;
    }

    const patch: Partial<typeof mapPrefs> = {};
    const notes: string[] = [];

    if (mapPrefs.activeMapId !== targetMap.id) {
      patch.activeMapId = targetMap.id;
    }

    if (!mapPrefs.visibleItemCategories.includes(targetPin.category)) {
      patch.visibleItemCategories = [...mapPrefs.visibleItemCategories, targetPin.category];
      notes.push(`enabled ${ITEM_CATEGORY_META[targetPin.category].label}`);
    }

    const isPinComplete =
      targetPin.itemIds.length > 0 &&
      targetPin.itemIds.every((id) => Boolean(obtainedItems[id]));
    if (isPinComplete && obtainedPinsMode === 'hide') {
      patch.obtainedPinsMode = 'dim';
      patch.hideCompletedPins = false;
      notes.push('switched obtained pins to Dim');
    }

    if (Object.keys(patch).length > 0) {
      updateMapPrefs(patch);
    }
    if (notes.length > 0) {
      pushToast({
        variant: 'info',
        message: `Revealed "${targetPin.title}" (${notes.join(' & ')}).`,
      });
    }

    flyCounterRef.current += 1;
    setFlyTarget({
      mapId: targetMap.id,
      pinId: targetPin.id,
      token: flyCounterRef.current,
    });
    setPulsingPinId(targetPin.id);

    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => {
      setPulsingPinId(null);
      pulseTimerRef.current = null;
    }, 4500);

    setMapFocusTarget(null);
  }, [
    mapFocusTarget,
    mapPrefs,
    obtainedItems,
    obtainedPinsMode,
    updateMapPrefs,
    setMapFocusTarget,
    pushToast,
  ]);

  const handleFlyHandled = useCallback(() => {
    setFlyTarget(null);
  }, []);

  const handleSelectMap = (mapId: string) => {
    if (mapId === activeMap.id) return;
    setPulsingPinId(null);
    setFlyTarget(null);
    updateMapPrefs({ activeMapId: mapId });
  };

  const handleToggleItemCategory = (category: ItemCategory) => {
    const exists = mapPrefs.visibleItemCategories.includes(category);
    const next = exists
      ? mapPrefs.visibleItemCategories.filter((c) => c !== category)
      : [...mapPrefs.visibleItemCategories, category];
    updateMapPrefs({ visibleItemCategories: next });
  };

  const handleSetAllItemCategories = (categories: ItemCategory[]) => {
    const mapCategories = new Set(activeMap.pins.map((p) => p.category));
    const keptFromOtherMaps = mapPrefs.visibleItemCategories.filter(
      (c) => !mapCategories.has(c),
    );
    updateMapPrefs({
      visibleItemCategories: Array.from(new Set([...keptFromOtherMaps, ...categories])),
    });
  };

  const handleTogglePoiCategory = (category: PoiCategory) => {
    const exists = mapPrefs.visiblePoiCategories.includes(category);
    const next = exists
      ? mapPrefs.visiblePoiCategories.filter((c) => c !== category)
      : [...mapPrefs.visiblePoiCategories, category];
    updateMapPrefs({ visiblePoiCategories: next });
  };

  const handleSetAllPoiCategories = (categories: PoiCategory[]) => {
    const mapCategories = new Set(activeMap.pois.map((p) => p.category));
    const keptFromOtherMaps = mapPrefs.visiblePoiCategories.filter(
      (c) => !mapCategories.has(c),
    );
    updateMapPrefs({
      visiblePoiCategories: Array.from(new Set([...keptFromOtherMaps, ...categories])),
    });
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <MapRegionHeader
        activeMapId={activeMap.id}
        obtainedItems={obtainedItems}
        onSelectMap={handleSelectMap}
        onOpenObtainables={() => openObtainables('all')}
      />

      <div className="relative flex min-h-0 flex-1 gap-3 overflow-hidden">
        <MapCanvas
          activeMap={activeMap}
          itemsById={itemsById}
          obtainedItems={obtainedItems}
          itemNotes={itemNotes}
          obtainedPinsMode={obtainedPinsMode}
          visibleItemCategories={mapPrefs.visibleItemCategories}
          showPois={showPois}
          visiblePoiCategories={mapPrefs.visiblePoiCategories}
          flyTarget={flyTarget}
          pulsingPinId={pulsingPinId}
          drawerOpen={drawerOpen}
          onOpenDrawer={() => setDrawerOpen(true)}
          onToggleItem={toggleItem}
          onNoteChange={setItemNote}
          onInspectItem={openObtainableItem}
          onFlyHandled={handleFlyHandled}
        />

        {drawerOpen && (
          <MapControlsDrawer
            activeMap={activeMap}
            chapterTotalItems={chapterTotalItems}
            obtainedItems={obtainedItems}
            obtainedPinsMode={obtainedPinsMode}
            visibleItemCategories={mapPrefs.visibleItemCategories}
            showPois={showPois}
            visiblePoiCategories={mapPrefs.visiblePoiCategories}
            onCollapse={() => setDrawerOpen(false)}
            onChangeObtainedMode={(mode) => updateMapPrefs({ obtainedPinsMode: mode })}
            onToggleItemCategory={handleToggleItemCategory}
            onSetAllItemCategories={handleSetAllItemCategories}
            onToggleShowPois={() => updateMapPrefs({ showPois: !showPois })}
            onTogglePoiCategory={handleTogglePoiCategory}
            onSetAllPoiCategories={handleSetAllPoiCategories}
          />
        )}
      </div>
    </div>
  );
}
