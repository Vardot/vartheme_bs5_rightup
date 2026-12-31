/**
 * @file
 * Read more behavior.
 *
 * Collapses the content to a number of lines and lets the button expand it. The
 * button stands at the end of the last line.
 */
((Drupal, once) => {
  // The lines of the text, with the space that is left at the end of each.
  function getLines(content) {
    const box = content.getBoundingClientRect();
    const rtl = getComputedStyle(content).direction === 'rtl';
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const lines = [];
    while (walker.nextNode()) {
      range.selectNodeContents(walker.currentNode);
      Array.from(range.getClientRects()).forEach((rect) => {
        const middle = (rect.top + rect.bottom) / 2 - box.top;
        const end = rtl ? rect.left - box.left : box.right - rect.right;
        const line = lines.find((item) => Math.abs(item.middle - middle) < 8);
        if (line) {
          line.end = Math.min(line.end, end);
        } else if (rect.width) {
          lines.push({ middle, end });
        }
      });
    }
    return lines.sort((x, y) => x.middle - y.middle);
  }

  Drupal.behaviors.varthemeBs5ReadMore = {
    attach(context) {
      once('vartheme-bs5-read-more', '.read-more', context).forEach((root) => {
        const content = root.querySelector('.read-more__content');
        const toggle = root.querySelector('.read-more__toggle');
        if (!content || !toggle) {
          return;
        }
        const count = parseInt(root.dataset.readMoreLines, 10) || 4;
        const collapse = () => {
          const lines = getLines(content);
          // Short content needs no button.
          const needed = lines.length > count + 1;
          root.classList.toggle('is-collapsible', needed);
          toggle.hidden = !needed;
          if (needed) {
            const last = lines[count - 1];
            const sample = content.querySelector('p, li') || content;
            const half = parseFloat(getComputedStyle(sample).lineHeight) / 2;
            root.style.setProperty(
              '--read-more-height',
              `${Math.round(last.middle + half)}px`,
            );
            // Next to the last word, or over the end of a full line.
            root.style.setProperty(
              '--read-more-end',
              `${Math.max(0, last.end - toggle.offsetWidth)}px`,
            );
          }
        };
        collapse();
        document.fonts.ready.then(collapse);
        window.addEventListener('resize', collapse);

        const setExpanded = (expanded) => {
          root.classList.toggle('is-expanded', expanded);
          toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
          toggle.textContent = expanded
            ? toggle.dataset.lessText
            : toggle.dataset.moreText;
          if (!expanded) {
            collapse();
          }
        };
        toggle.addEventListener('click', () => {
          setExpanded(!root.classList.contains('is-expanded'));
        });
        // Never leave keyboard focus on a link hidden by the collapse.
        content.addEventListener('focusin', () => setExpanded(true));
      });
    },
  };
})(Drupal, once);
