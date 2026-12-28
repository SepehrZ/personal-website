'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { reducedMotion } from '@/lib/season';

type Props = {
  as?: 'h1' | 'span';
  className?: string;
  children: string;
  /* for a title inside a larger button: a new number types the title again. Without it, a click on the title does that. */
  play?: number;
};

/* A title that types itself when it appears, and again when it is clicked. Used on every project page. */
export function TypedTitle({ as: Tag = 'h1', className = '', children: text, play }: Props) {
  /* null: not started yet. The whole title is in the page, but the styles hide it until then */
  const [letters, setLetters] = useState<number | null>(null);
  const [block, setBlock] = useState(false);
  const box = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const type = useCallback(() => {
    clearTimeout(timer.current);
    const el = box.current!;
    if (reducedMotion()) { setLetters(text.length); return; }
    /* keep the full size while typing, so nothing around the title moves */
    if (!el.style.minHeight) {
      const { width, height } = el.getBoundingClientRect();
      el.style.minWidth = Math.floor(width) + 'px';
      el.style.minHeight = height + 'px';
    }
    let count = 0;
    setBlock(true);
    const step = () => {
      setLetters(count);
      if (count++ < text.length) timer.current = setTimeout(step, 60 + Math.random() * 45);
      else timer.current = setTimeout(() => { setBlock(false); el.removeAttribute('style'); }, 700);
    };
    step();
  }, [text]);

  useEffect(() => {
    const first = requestAnimationFrame(type);
    return () => { cancelAnimationFrame(first); clearTimeout(timer.current); };
  }, [type, play]);

  return (
    <Tag ref={box} data-type="" className={`${className}${letters === null ? ' wait' : ''}`.trim() || undefined} onClick={play === undefined ? type : undefined}>
      {/* screen readers get the whole title, not the half-typed one */}
      <span className="typewhole">{text}</span>
      <span aria-hidden="true">{letters === null ? text : text.slice(0, letters)}</span>
      <span className="typeblock" aria-hidden="true" hidden={!block} />
    </Tag>
  );
}
