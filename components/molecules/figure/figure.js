/**
 * @file
 * Count-up animation for the Figure component's stat number.
 *
 * Progressive enhancement: the number is server-rendered as its final
 * value, so the component is fully usable without JS. When this behavior
 * runs, it counts the number up from 0 once the element
 * scrolls into view, unless the user prefers reduced motion — in which
 * case the final value is left untouched and nothing animates.
 *
 * Also skipped inside the Drupal Canvas editor surface: Canvas re-renders
 * components on every edit, and re-running a rAF loop + IntersectionObserver
 * per instance on each of those re-renders is a real performance drag.
 * Canvas's own live-preview iframe (which mirrors the frontend) and the
 * public frontend itself both still animate normally — only the editor's
 * own canvas is skipped.
 *
 * The number prop is free text (e.g. `48K+`, `$2.9M`, `1,200`), so only its
 * digits count and everything else stays as it is stored: the format is the
 * one of the page, not of the visitor's browser.
 */
((Drupal, once) => {
  const COUNT_UP_DURATION = 1800;
  const NUMBER_PATTERN = /\d+(?:[.,]\d+|\s\d{3})*/;

  const easeOutCubic = (t) => 1 - (1 - t) ** 3;

  // Mirrors lib/currentlyInCanvasEditor.js, duplicated rather than imported:
  // this behavior loads as a classic script (Drupal.behaviors + once), and
  // that helper is only ever used from an ES module (see
  // components/atoms/anchor/anchor.js, which opts into `type: module` via
  // its own libraryOverrides) — module and classic script loading aren't
  // mixed anywhere else in this theme, so this stays a plain script.
  const inCanvasEditor = () =>
    Boolean(
      window.parent &&
      window.parent.drupalSettings &&
      window.parent.drupalSettings.canvas &&
      !window.parent.document.body.querySelector(
        '[class^="_PagePreviewIframe"]',
      ),
    );

  // Writes a count in the format of the number: 5 of `4.8` is `0.5`.
  const writeLike = (number, count) => {
    const decimals = number.match(/[.,](\d{1,2}|\d{4,})$/)?.[1].length ?? 0;
    const digits = [...String(count).padStart(decimals + 1, '0')];
    return [...number].reduceRight((text, sign) => {
      if (!digits.length) {
        return text;
      }
      return (/\d/.test(sign) ? digits.pop() : sign) + text;
    }, '');
  };

  const animateCountUp = (show, target, duration) => {
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min(Math.max(now - start, 0) / duration, 1);
      show(Math.round(easeOutCubic(progress) * target));
      if (progress < 1) {
        window.requestAnimationFrame(tick);
      }
    };

    window.requestAnimationFrame(tick);
  };

  Drupal.behaviors.varthemeBs5RightupFigure = {
    attach(context) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }

      if (inCanvasEditor()) {
        return;
      }

      once(
        'varthemeBs5RightupFigure',
        '[data-count-target]',
        context,
      ).forEach((el) => {
        const text = el.getAttribute('data-count-target') || '';
        const [number] = text.match(NUMBER_PATTERN) || [''];
        const target = Number(number.replace(/\D/g, ''));
        if (!target) {
          return;
        }

        const show = (count) => {
          el.textContent =
            count < target
              ? text.replace(number, writeLike(number, count))
              : text;
        };

        // Until it comes into view the stored number stays, as in print.
        const observer = new IntersectionObserver(
          (entries) => {
            const entry = entries[entries.length - 1];
            if (entry.intersectionRatio >= 0.4) {
              observer.disconnect();
              animateCountUp(show, target, COUNT_UP_DURATION);
            } else {
              show(entry.isIntersecting ? 0 : target);
            }
          },
          { threshold: [0, 0.4] },
        );

        observer.observe(el);
      });
    },
  };
})(Drupal, once);
