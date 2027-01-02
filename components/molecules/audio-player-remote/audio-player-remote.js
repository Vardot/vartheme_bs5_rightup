/**
 * @file
 * Remote Audio Player behavior.
 *
 * Drives a native <audio> element (hidden — see .audio-player-remote__media
 * in audio-player-remote.scss) with fully custom controls: play/pause
 * toggle, skip back/forward, elapsed/duration time, and a seek bar. The
 * seek bar is a real <input type="range">, re-skinned in CSS with a
 * `--audio-player-remote-progress` custom property kept in sync here so its
 * track paints a "played" vs "remaining" portion (see
 * audio-player-remote.scss).
 *
 * Progressive enhancement: without JS, the plain <audio> element is still
 * present (though visually hidden) and playable via assistive tech/browser
 * defaults; the custom buttons simply do nothing until this attaches.
 */
((Drupal, once) => {
  // Seconds an arrow key moves.
  const KEY_SECONDS = 5;

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) {
      return '00:00';
    }
    const whole = Math.floor(seconds);
    const minutes = Math.floor(whole / 60);
    const remainingSeconds = whole % 60;
    return [minutes, remainingSeconds]
      .map((part) => String(part).padStart(2, '0'))
      .join(':');
  };

  // The same time in words, for screen readers.
  const timeInWords = (time) => {
    const whole = Math.floor(time);
    const minutes = Math.floor(whole / 60);
    const seconds = whole % 60;
    const words = [];
    if (minutes) {
      words.push(Drupal.formatPlural(minutes, '1 minute', '@count minutes'));
    }
    if (seconds || !minutes) {
      words.push(Drupal.formatPlural(seconds, '1 second', '@count seconds'));
    }
    return words.join(' ');
  };

  Drupal.behaviors.varthemeBs5AudioPlayerRemote = {
    attach(context) {
      once('vartheme-bs5-audio-player-remote', '.audio-player-remote', context).forEach(
        (root) => {
          const media = root.querySelector('.audio-player-remote__media');
          const toggleButton = root.querySelector(
            '.audio-player-remote__button--toggle',
          );
          const playIcon = root.querySelector(
            '.audio-player-remote__icon--play',
          );
          const pauseIcon = root.querySelector(
            '.audio-player-remote__icon--pause',
          );
          const skipBackButton = root.querySelector(
            '.audio-player-remote__button--skip-back',
          );
          const skipForwardButton = root.querySelector(
            '.audio-player-remote__button--skip-forward',
          );
          const seek = root.querySelector('.audio-player-remote__seek');
          const currentTimeEl = root.querySelector(
            '.audio-player-remote__time-current',
          );
          const durationEl = root.querySelector(
            '.audio-player-remote__time-duration',
          );
          const skipSeconds = Number(root.dataset.skipSeconds) || 15;

          if (!media || !toggleButton) {
            return;
          }

          // Percent chosen in the bar, kept until the audio can move there.
          let chosen = null;

          const getLength = () =>
            Number.isFinite(media.duration) ? media.duration : 0;

          const updateToggleUi = () => {
            const playing = !media.paused && !media.ended;
            toggleButton.setAttribute(
              'aria-label',
              playing ? Drupal.t('Pause') : Drupal.t('Play'),
            );
            if (playIcon && pauseIcon) {
              playIcon.classList.toggle('d-none', playing);
              pauseIcon.classList.toggle('d-none', !playing);
            }
          };

          const updateTimeUi = (event) => {
            const length = getLength();
            const time =
              chosen === null ? media.currentTime : (chosen / 100) * length;
            if (currentTimeEl) {
              currentTimeEl.textContent = formatTime(time);
            }
            if (durationEl) {
              durationEl.textContent = formatTime(length);
            }
            if (!seek) {
              return;
            }
            if (chosen === null && length) {
              seek.value = String((time / length) * 100);
            }
            seek.style.setProperty(
              '--audio-player-remote-progress',
              `${seek.value}%`,
            );
            // Screen readers read each change of the focused bar: not every second.
            if (
              event?.type === 'timeupdate' &&
              !media.paused &&
              document.activeElement === seek
            ) {
              return;
            }
            seek.setAttribute(
              'aria-valuetext',
              length
                ? Drupal.t('@time of @length', {
                    '@time': timeInWords(time),
                    '@length': timeInWords(length),
                  })
                : timeInWords(time),
            );
          };

          const moveTo = (seconds) => {
            const length = getLength();
            chosen = null;
            media.currentTime = Math.max(
              0,
              length ? Math.min(seconds, length) : seconds,
            );
            updateTimeUi();
          };

          const applyChosen = () => {
            const length = getLength();
            if (chosen !== null && length) {
              moveTo((chosen / 100) * length);
            }
          };

          // With `preload: none` the length is unknown until it is needed.
          const loadLength = () => {
            if (media.preload === 'none') {
              media.preload = 'metadata';
            }
          };

          toggleButton.addEventListener('click', () => {
            if (media.paused || media.ended) {
              media.play();
            } else {
              media.pause();
            }
          });

          if (skipBackButton) {
            skipBackButton.addEventListener('click', () => {
              moveTo(media.currentTime - skipSeconds);
            });
          }

          if (skipForwardButton) {
            skipForwardButton.addEventListener('click', () => {
              moveTo(media.currentTime + skipSeconds);
            });
          }

          if (seek) {
            seek.addEventListener('input', () => {
              chosen = Number(seek.value);
              updateTimeUi();
              // Dragged back to its start, the bar fires no `change`.
              document.addEventListener('pointerup', applyChosen, {
                once: true,
              });
            });
            seek.addEventListener('change', applyChosen);
            seek.addEventListener('keydown', (event) => {
              const isRtl = getComputedStyle(seek).direction === 'rtl';
              const direction = {
                ArrowUp: 1,
                ArrowDown: -1,
                ArrowRight: isRtl ? -1 : 1,
                ArrowLeft: isRtl ? 1 : -1,
              }[event.key];
              if (
                direction &&
                !event.altKey &&
                !event.ctrlKey &&
                !event.metaKey
              ) {
                event.preventDefault();
                moveTo(media.currentTime + direction * KEY_SECONDS);
              }
            });
          }

          root.addEventListener('pointerenter', loadLength, { once: true });
          root.addEventListener('focusin', loadLength, { once: true });
          media.addEventListener('play', updateToggleUi);
          media.addEventListener('pause', updateToggleUi);
          media.addEventListener('ended', updateToggleUi);
          media.addEventListener('loadedmetadata', () => {
            applyChosen();
            updateTimeUi();
          });
          media.addEventListener('timeupdate', updateTimeUi);

          updateToggleUi();
          updateTimeUi();
        },
      );
    },
  };
})(Drupal, once);
