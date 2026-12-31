import { sportRegistry } from '@/sports/registry';

/** A sport's display name: the plugin's own, else the key made readable ("table_tennis" → "Table Tennis"). */
export const sportLabel = (key: string) =>
    sportRegistry.get(key)?.displayName ?? key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
