import React, { useEffect, useRef } from 'react';
import { useWedding } from '../context/WeddingContext';

export default function CustomCursor() {
  const { t } = useWedding();
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);
  const labelsRef = useRef({ view: t.cursor.view, drag: t.cursor.drag });

  useEffect(() => {
    labelsRef.current = { view: t.cursor.view, drag: t.cursor.drag };
  }, [t.cursor.view, t.cursor.drag]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const pointerQuery = window.matchMedia('(pointer: fine) and (hover: hover)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (!pointerQuery.matches || motionQuery.matches) {
      return;
    }

    document.documentElement.classList.add('visol-custom-cursor');

    const pos = { x: -100, y: -100, rx: -100, ry: -100 };
    let visible = false;
    let mode = 'default';
    let isDark = false;
    let rafId = 0;

    const applyVisuals = () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      const label = labelRef.current;
      if (!dot || !ring || !label) return;

      const hidden = !visible || mode === 'text';
      dot.style.opacity = hidden || mode === 'view' || mode === 'drag' ? '0' : '1';
      ring.style.opacity = hidden ? '0' : '1';

      const accentColor = isDark ? '#FAF7F2' : '#132E27';
      const goldColor = '#C29D59';

      dot.style.backgroundColor = isDark ? goldColor : accentColor;

      if (mode === 'view' || mode === 'drag') {
        ring.style.width = '78px';
        ring.style.height = '78px';
        ring.style.backgroundColor = isDark ? '#C29D59' : '#0D231D';
        ring.style.borderColor = isDark ? '#D4B16E' : '#C29D59';
        label.style.opacity = '1';
        label.style.color = isDark ? '#0D231D' : '#FAF7F2';
        label.textContent = mode === 'view' ? labelsRef.current.view : labelsRef.current.drag;
      } else if (mode === 'pointer') {
        ring.style.width = '48px';
        ring.style.height = '48px';
        ring.style.backgroundColor = isDark
          ? 'rgba(194, 157, 89, 0.16)'
          : 'rgba(19, 46, 39, 0.08)';
        ring.style.borderColor = goldColor;
        label.style.opacity = '0';
        label.textContent = '';
      } else {
        ring.style.width = '34px';
        ring.style.height = '34px';
        ring.style.backgroundColor = 'transparent';
        ring.style.borderColor = isDark ? 'rgba(250, 247, 242, 0.65)' : 'rgba(19, 46, 39, 0.55)';
        label.style.opacity = '0';
        label.textContent = '';
      }
    };

    const detectContext = (target) => {
      if (!target || !(target instanceof Element)) {
        mode = 'default';
        isDark = false;
        return;
      }

      const darkEl = target.closest('[data-cursor-theme="dark"]');
      isDark = Boolean(darkEl);

      if (target.closest('input, textarea, select, [contenteditable="true"], [data-cursor="text"]')) {
        mode = 'text';
        return;
      }

      const customEl = target.closest('[data-cursor]');
      if (customEl) {
        const val = customEl.getAttribute('data-cursor');
        if (val === 'view' || val === 'drag' || val === 'pointer' || val === 'text') {
          mode = val;
          return;
        }
      }

      if (target.closest('a, button, [role="button"], label')) {
        mode = 'pointer';
        return;
      }

      mode = 'default';
    };

    const onMove = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        pos.rx = pos.x;
        pos.ry = pos.y;
        visible = true;
      }
      detectContext(e.target);
      applyVisuals();
    };

    const onLeave = () => {
      visible = false;
      applyVisuals();
    };

    const animate = () => {
      pos.rx += (pos.x - pos.rx) * 0.16;
      pos.ry += (pos.y - pos.ry) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${pos.rx}px, ${pos.ry}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      document.documentElement.classList.remove('visol-custom-cursor');
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[10000] h-[6px] w-[6px] rounded-full opacity-0 transition-opacity duration-200"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] flex h-[34px] w-[34px] items-center justify-center rounded-full border opacity-0 transition-[width,height,background-color,border-color,opacity] duration-200 ease-out"
      >
        <span
          ref={labelRef}
          className="select-none px-1 text-center text-[9px] font-semibold tracking-[0.16em] opacity-0 transition-opacity duration-150"
        />
      </div>
    </>
  );
}
