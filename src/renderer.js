'use strict';

(function () {
  const els = {
    hours: document.getElementById('hours'),
    minutes: document.getElementById('minutes'),
    seconds: document.getElementById('seconds'),
  };

  function setSize(size) {
    document.body.dataset.size = size || 'medium';
  }

  function render() {
    const now = new Date();
    const t = window.ClockTime.formatTime(now);
    for (const key of Object.keys(els)) {
      if (els[key].textContent !== t[key]) els[key].textContent = t[key];
    }
    document.title = `${t.hours}:${t.minutes}:${t.seconds}`;
    setTimeout(render, window.ClockTime.msToNextSecond(new Date()));
  }

  setSize(new URLSearchParams(location.search).get('size'));
  if (window.widget) {
    window.widget.onSize(setSize);
    // Fallback for platforms where the window's system menu event does not fire.
    window.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      window.widget.openMenu();
    });
  }

  render();
})();
