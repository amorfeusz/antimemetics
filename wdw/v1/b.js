/* WebDataWeaver beacon v1. Managed by WebDataWeaver; copy verbatim, do not edit. */
(function () {
  try {
    var BASE = '/wdw/v1/';
    var path = location.pathname || '/';
    var slug;
    if (path === '/' || path === '') {
      slug = 'index';
    } else {
      slug = path.replace(/^\/+/, '')
                 .replace(/\.html?$/i, '')
                 .replace(/\/index$/i, '')
                 .replace(/\/+$/, '')
                 .toLowerCase()
                 .replace(/[^a-z0-9_-]+/g, '-') || 'index';
    }
    var sent = {};
    function send(ev) {
      if (sent[ev]) return;
      sent[ev] = 1;
      var url = BASE + slug + '/' + ev + '.txt';
      try {
        if (window.fetch) {
          fetch(url, { cache: 'no-store', keepalive: true, credentials: 'omit' })
            .catch(function () {});
        } else if (navigator.sendBeacon) {
          navigator.sendBeacon(url);
        }
      } catch (e) {}
    }
    window.wdw = send;
    send('load');

    var marks = [25, 50, 75, 100];
    var target = null;
    function room(el) { return el ? el.scrollHeight - el.clientHeight : 0; }
    function pick() {
      var se = document.scrollingElement || document.documentElement;
      if (room(se) > 0) return se;
      if (room(target) > 0) return target;
      var best = null, size = 0, all = document.body ? document.body.getElementsByTagName('*') : [];
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el.scrollHeight > el.clientHeight && el.scrollHeight > size) {
          var oy = window.getComputedStyle(el).overflowY;
          if (oy === 'auto' || oy === 'scroll') { best = el; size = el.scrollHeight; }
        }
      }
      target = best;
      return best || se;
    }
    function depth() {
      try {
        var el = pick();
        var max = room(el);
        if (max <= 0) return;
        var pct = ((el.scrollTop || window.scrollY || 0) / max) * 100;
        for (var i = 0; i < marks.length; i++) {
          if (pct >= marks[i] - 0.5) send('read' + marks[i]);
        }
      } catch (e) {}
    }
    var timer;
    document.addEventListener('scroll', function () {
      clearTimeout(timer);
      timer = setTimeout(depth, 250);
    }, { passive: true, capture: true });

    function hookAudio(a) {
      if (a.__wdw) return;
      a.__wdw = 1;
      a.addEventListener('play', function () { send('audio-play'); });
      a.addEventListener('timeupdate', function () {
        if (a.duration && a.currentTime / a.duration >= 0.5) send('audio-50');
      });
      a.addEventListener('ended', function () { send('audio-end'); });
    }
    function scanAudio() {
      var list = document.querySelectorAll('audio');
      for (var i = 0; i < list.length; i++) hookAudio(list[i]);
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', scanAudio);
    } else {
      scanAudio();
    }
  } catch (e) {}
})();