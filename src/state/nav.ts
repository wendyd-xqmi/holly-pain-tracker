import { router, useIsFocused } from 'expo-router';
import { useEffect } from 'react';
import type { Entry } from '../model/types';
import { useDiary } from './diary';

/** Back one screen, or to Today if there is nothing behind this one. */
export const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** The entry for a screen. Leaves the screen if the entry is deleted or its creation is undone. */
export function useEntry(id: string | undefined): Entry | undefined {
  const entry = useDiary().entries.find((e) => e.id === id);
  const focused = useIsFocused();
  useEffect(() => { if (focused && !entry) leave(); }, [focused, entry]);
  return entry;
}
