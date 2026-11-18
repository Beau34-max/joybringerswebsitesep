(function () {
  var DISMISS_PREFIX = 'jb_banner_v2_';

  function slugify(title) {
    return title.toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function run() {
    fetch('/data/events.json')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var today = new Date(); today.setHours(0, 0, 0, 0);

        // Keep only future / today events, sort soonest first
        var upcoming = (data.items || [])
          .filter(function (e) { return e.date && new Date(e.date) >= today; })
          .sort(function (a, b) { return new Date(a.date) - new Date(b.date); });

        if (!upcoming.length) return;

        // Prefer a featured upcoming event, otherwise show the soonest
        var ev = upcoming.find(function (e) { return e.featured; }) || upcoming[0];

        var key = DISMISS_PREFIX + ev.date + '_' + slugify(ev.title);
        try { if (localStorage.getItem(key)) return; } catch (e) {}

        inject(ev, key);
      })
      .catch(function () {});
  }

  function inject(ev, dismissKey) {
    var slug = slugify(ev.title);
    var url  = '/events?event=' + slug;
    var d    = new Date(ev.date + 'T00:00:00');
    var dateStr = d.toLocaleDateString('en-GB', {
      weekday: 'short', day: 'numeric', month: 'long', year: 'numeric'
    });

    var bar = document.createElement('div');
    bar.id = 'jb-announcement-bar';
    bar.style.cssText = [
      'background:#1b4d1f',
      'color:#fff',
      'padding:9px 48px 9px 20px',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'gap:14px',
      'flex-wrap:wrap',
      'font-family:"Open Sans",system-ui,sans-serif',
      'font-size:13.5px',
      'line-height:1.4',
      'position:relative',
      'z-index:200',
      'border-bottom:1px solid rgba(255,255,255,.1)',
    ].join(';');

    bar.innerHTML =
      '<span style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
        '<span style="background:#f59e0b;color:#fff;font-size:10px;font-weight:800;' +
              'padding:2px 9px;border-radius:20px;text-transform:uppercase;' +
              'letter-spacing:.07em;white-space:nowrap;flex-shrink:0;">' +
          '&#128197; Upcoming Event' +
        '</span>' +
        '<strong style="color:#fff;">' + esc(ev.title) + '</strong>' +
        '<span style="color:rgba(255,255,255,.65);">&#183;</span>' +
        '<span style="color:rgba(255,255,255,.8);">' + esc(dateStr) + '</span>' +
      '</span>' +
      '<a href="' + esc(url) + '" ' +
         'style="background:#f59e0b;color:#fff;padding:5px 14px;border-radius:6px;' +
                'font-weight:700;font-size:13px;text-decoration:none;white-space:nowrap;' +
                'flex-shrink:0;transition:.15s;" ' +
         'onmouseover="this.style.background=\'#d97706\'" ' +
         'onmouseout="this.style.background=\'#f59e0b\'">' +
        'Find out more &#8594;' +
      '</a>' +
      '<button aria-label="Dismiss announcement" ' +
              'style="position:absolute;right:12px;top:50%;transform:translateY(-50%);' +
                     'background:none;border:none;color:rgba(255,255,255,.55);font-size:20px;' +
                     'cursor:pointer;padding:4px 8px;line-height:1;font-family:inherit;" ' +
              'onmouseover="this.style.color=\'#fff\'" onmouseout="this.style.color=\'rgba(255,255,255,.55)\'" ' +
              'onclick="' +
                'document.getElementById(\'jb-announcement-bar\').remove();' +
                'try{localStorage.setItem(\'' + dismissKey + '\',\'1\');}catch(e){}">' +
        '&times;' +
      '</button>';

    // Insert right after the main navbar so it sits below the sticky nav
    var nav = document.getElementById('ftco-navbar') || document.querySelector('nav');
    if (nav && nav.parentNode) {
      nav.parentNode.insertBefore(bar, nav.nextSibling);
    } else {
      document.body.insertBefore(bar, document.body.firstChild);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
