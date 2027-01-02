/**
 * @file
 * Moves the focus to the first new row after "View More".
 */

((Drupal, once) => {
  let pressed = null;

  Drupal.behaviors.varthemeBs5RightupInfiniteScroll = {
    attach(context) {
      // The pressed button is replaced, and its focus is lost with it.
      const row = pressed?.list.children[pressed.count];
      if (row) {
        pressed = null;
        row.querySelector('a[href]:not([tabindex="-1"])')?.focus();
      }

      once(
        'infinite-scroll-focus',
        '[data-drupal-views-infinite-scroll-pager] a',
        context,
      ).forEach((button) => {
        button.addEventListener('click', () => {
          const list = button
            .closest('.view')
            .querySelector(
              '[data-drupal-views-infinite-scroll-content-wrapper]',
            );
          pressed = list && { list, count: list.children.length };
        });
      });
    },
  };
})(Drupal, once);
