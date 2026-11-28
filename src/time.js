'use strict';

// Pure formatting helpers, shared by the renderer and the unit tests.
(function (root) {
  const pad = (n) => String(n).padStart(2, '0');

  function formatTime(date) {
    return {
      hours: pad(date.getHours()),
      minutes: pad(date.getMinutes()),
      seconds: pad(date.getSeconds()),
    };
  }

  // Milliseconds until the next whole second, so ticks line up with the clock.
  function msToNextSecond(date) {
    return 1000 - date.getMilliseconds();
  }

  const api = { formatTime, msToNextSecond };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ClockTime = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
