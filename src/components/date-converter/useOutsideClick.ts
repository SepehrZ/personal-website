import { useEffect, useEffectEvent, type RefObject } from 'react';

/* Closes a pop-up when the visitor presses anywhere outside of it. */
export function useOutsideClick(box: RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  const onPress = useEffectEvent((e: PointerEvent) => { if (!box.current!.contains(e.target as Node)) close(); });
  useEffect(() => {
    if (!open) return;
    document.addEventListener('pointerdown', onPress);
    return () => document.removeEventListener('pointerdown', onPress);
  }, [open]);
}
