import { useEffect, useRef } from 'react';

export function useReveal<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px -40px 0px' }
    );

    const elements = el.querySelectorAll('[data-reveal], [data-line-anim]');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return ref;
}

export function useHeroReveal() {
  useEffect(() => {
    const timer = setTimeout(() => {
      document.querySelectorAll('#hero [data-reveal], #hero [data-line-anim]').forEach((el) => {
        el.classList.add('in');
      });
    }, 100);
    return () => clearTimeout(timer);
  }, []);
}
