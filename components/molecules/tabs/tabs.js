/**
 * @file
 * Auto-wires each Tabs component's Tab Item / Tab Pane pairs by DOM order.
 *
 * Tab Item and Tab Pane are separate SDC components, each authored
 * independently in Drupal Canvas (see tabs/README.md — "Items (and panes)
 * are composed via slots" — so each tab is its own editable component).
 * Nothing server-side keeps them in sync, so a content editor previously had
 * to: (1) give the Tab Item a Pane ID just to opt it into JS-tab mode at
 * all, (2) type that same Pane ID into the paired Tab Pane, and (3) keep
 * both components' Active flag in agreement — three manual, error-prone
 * steps for what is really one authoring decision ("these N items go with
 * these N panes, in order").
 *
 * This behavior removes all three: whenever a Tabs instance has any Tab
 * Panes at all, every plain nav-link is promoted into a real Bootstrap JS
 * tab and paired with the pane at the same position — regardless of
 * whether a Pane ID was ever typed into either component — and each pane's
 * visible/active state is synced to whichever paired tab link is marked
 * active, regardless of the pane's own Active flag. One tab is always open:
 * the first one marked active, or else the first one. Tab links beyond the
 * pane count (more items than panes) are left untouched as plain
 * navigation links, so a trailing plain filter link can still be mixed in.
 * Panes beyond the link count stay open, so their content is not lost.
 * Bootstrap's tab plugin resolves data-bs-target via event delegation at
 * click time (not at load time), so rewriting these attributes on attach,
 * before any click happens, is safe.
 */
((Drupal, once) => {
  let sets = 0;

  // Bootstrap moves forward on ArrowRight, also where the next tab is on the
  // left. Swap the two keys in right-to-left text.
  const swapArrows = (event) => {
    const key = { ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft' }[event.key];
    if (
      key &&
      event.isTrusted &&
      window.getComputedStyle(event.currentTarget).direction === 'rtl'
    ) {
      event.preventDefault();
      event.stopPropagation();
      event.target.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
    }
  };

  Drupal.behaviors.varthemeBs5TabsAutoPaneId = {
    attach(context) {
      once(
        'varthemeBs5TabsAutoPaneId',
        '.tabs[role="tablist"]',
        context,
      ).forEach((tabsEl) => {
        const links = [
          ...tabsEl.querySelectorAll(':scope > .nav-item > a.nav-link'),
        ];

        // tabs.twig always renders the tab-content wrapper right after
        // this list. Walk forward to find it rather than assuming a
        // fixed DOM depth, in case Canvas wraps the Tabs instance for
        // editing.
        let paneWrap = tabsEl.nextElementSibling;
        while (paneWrap && !paneWrap.classList.contains('tab-content')) {
          paneWrap = paneWrap.nextElementSibling;
        }
        if (!paneWrap) {
          return;
        }

        // Only its own panes: a pane can hold another Tabs component.
        const panes = [...paneWrap.querySelectorAll(':scope > .tab-pane')];
        const pairCount = Math.min(links.length, panes.length);

        // A pane without a tab stays open, so its content is not lost.
        panes
          .slice(links.length)
          .forEach((pane) => pane.classList.add('active', 'show'));

        if (!pairCount) {
          return;
        }

        const open = Math.max(
          0,
          links
            .slice(0, pairCount)
            .findIndex((link) => link.classList.contains('active')),
        );
        // Two Tabs can carry the same id, for example after a copy.
        sets += 1;

        for (let i = 0; i < pairCount; i += 1) {
          const link = links[i];
          const pane = panes[i];
          const paneId = `${tabsEl.id}-${sets}-pane-${i}`;
          const tabId = `${paneId}-tab`;
          const isActive = i === open;

          link.id = tabId;
          link.classList.toggle('active', isActive);
          link.setAttribute('href', `#${paneId}`);
          link.setAttribute('data-bs-toggle', 'tab');
          link.setAttribute('data-bs-target', `#${paneId}`);
          link.setAttribute('role', 'tab');
          link.setAttribute('aria-controls', paneId);
          link.setAttribute('aria-selected', isActive ? 'true' : 'false');
          // A tab's list item is presentational inside the tablist.
          link.closest('li')?.setAttribute('role', 'presentation');

          pane.id = paneId;
          pane.setAttribute('role', 'tabpanel');
          pane.setAttribute('aria-labelledby', tabId);
          pane.setAttribute('tabindex', '0');
          pane.classList.toggle('active', isActive);
          pane.classList.toggle('show', isActive);
        }

        tabsEl.addEventListener('keydown', swapArrows, true);

        // Bootstrap only starts the tabs it finds when the page loads.
        const { Tab } = window;
        if (typeof Tab === 'function') {
          Tab.getOrCreateInstance(links[open]);
        }
      });
    },
  };
})(Drupal, once);
