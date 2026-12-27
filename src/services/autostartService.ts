import { disable, enable, isEnabled } from '@tauri-apps/plugin-autostart';
import { isTauriRuntime } from './backupService';

export interface AutostartState {
  supported: boolean;
  enabled: boolean;
}

export async function getAutostartEnabled(): Promise<AutostartState> {
  if (!isTauriRuntime()) {
    return { supported: false, enabled: false };
  }
  const enabled = await isEnabled();
  return { supported: true, enabled };
}

export async function setAutostartEnabled(nextEnabled: boolean): Promise<AutostartState> {
  if (!isTauriRuntime()) {
    return { supported: false, enabled: false };
  }
  if (nextEnabled) {
    await enable();
  } else {
    await disable();
  }
  const enabled = await isEnabled();
  return { supported: true, enabled };
}
