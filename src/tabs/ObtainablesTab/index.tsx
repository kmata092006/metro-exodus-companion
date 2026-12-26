import { useProgressStore } from '../../store/useProgressStore';
import { CollectiblesSubtabView } from './CollectiblesSubtabView';
import { GearModsSubtabView } from './GearModsSubtabView';
import { OverallObtainablesView } from './OverallObtainablesView';

export function ObtainablesTab() {
  const obtainablesSubtab = useProgressStore((s) => s.obtainablesSubtab);

  if (obtainablesSubtab === 'collectibles') {
    return <CollectiblesSubtabView />;
  }
  if (obtainablesSubtab === 'gear-mods') {
    return <GearModsSubtabView />;
  }
  return <OverallObtainablesView />;
}
