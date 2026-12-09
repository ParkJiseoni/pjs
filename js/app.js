(function () {
  'use strict';

  var view = document.getElementById('view');
  var foot = document.getElementById('foot');
  var brand = document.getElementById('brand');
  var site = null;
  var projects = [];
  var filter = '전체';
  var lastCols = 0;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeUrl(u) {
    u = String(u || '').trim();
    return /^(https?:\/\/|mailto:|\/|\.\/|#)/i.test(u) ? u : '#';
  }
  function img(src) {
    src = String(src || '');
    return /^(images\/|https?:\/\/)/.test(src) ? src : '';
  }
  function getJSON(url) {
    return fetch(url + '?v=' + Date.now()).then(function (r) {
      if (!r.ok) throw new Error(url + ' ' + r.status);
      return r.json();
    });
  }

  function cols() {
    var w = window.innerWidth;
    return w < 640 ? 1 : w < 1000 ? 2 : 3;
  }

  function categories() {
    var seen = {};
    var list = ['전체'];
    projects.forEach(function (p) {
      if (p.category && !seen[p.category]) {
        seen[p.category] = 1;
        list.push(p.category);
      }
    });
    return list;
  }

  function ratio(p) {
    var c = p.cover;
    if (c && c.w && c.h) return c.h / c.w;
    return 0.75;
  }

  function cardHTML(p) {
    var c = p.cover || {};
    var src = img(c.src);
    var r = ratio(p);
    var inner = src
      ? '<img src="' + esc(src) + '" alt="' + esc(p.title) + '" loading="lazy"' +
        (c.w && c.h ? ' width="' + c.w + '" height="' + c.h + '"' : '') + '>'
      : '';
    return '<a class="card" href="#/work/' + encodeURIComponent(p.id) + '">' +
      '<div class="ph" style="aspect-ratio:' + (1 / r).toFixed(4) + '">' + inner + '</div>' +
      '<div class="cap"><span>' + esc(p.title) + '</span><span>' + esc(p.year) + '</span></div></a>';
  }

  function gridHTML() {
    var list = projects.filter(function (p) {
      return filter === '전체' || p.category === filter;
    });
    if (!list.length) return '<p class="empty">아직 올라온 작업이 없어요.</p>';
    var n = cols();
    lastCols = n;
    var buckets = [];
    var heights = [];
    for (var i = 0; i < n; i++) { buckets.push([]); heights.push(0); }
    list.forEach(function (p) {
      var k = heights.indexOf(Math.min.apply(null, heights));
      buckets[k].push(cardHTML(p));
      heights[k] += ratio(p) + 0.12;
    });
    return '<div class="grid">' + buckets.map(function (b) {
      return '<div class="col">' + b.join('') + '</div>';
    }).join('') + '</div>';
  }

  var heroFont = 'sans';

  function fitMega() {
    var el = document.querySelector('.mega');
    if (!el) return;
    var avail = el.parentNode.clientWidth;
    el.style.fontSize = '100px';
    var w = el.getBoundingClientRect().width;
    if (!w) return;
    var size = Math.min(Math.floor((100 * avail / w) * 0.99 * 10) / 10, 360);
    el.style.fontSize = size + 'px';
  }

  function renderHome() {
    document.title = site.name || 'Portfolio';
    var cats = categories();
    var photo = site.photo && img(site.photo.src);
    view.innerHTML =
      '<section class="hero">' +
        '<div class="hero-main">' +
          '<div class="hero-type">' +
            '<div class="mega-wrap"><h1 class="mega" data-font="' + heroFont + '">' + esc(site.name) + '</h1></div>' +
            '<label class="hero-font">이름 글꼴 ' +
              '<select><option value="sans">고딕</option><option value="serif">명조</option>' +
                '<option value="hand">손글씨</option></select>' +
            '</label>' +
          '</div>' +
          (photo ? '<img class="hero-photo" src="' + esc(photo) + '" alt="' + esc(site.name) + ' 프로필 사진">' : '') +
        '</div>' +
        '<div class="hero-row">' +
          '<p class="tagline">' + esc(site.tagline) + '</p>' +
          (cats.length > 2
            ? '<div class="filters" role="group" aria-label="분류">' + cats.map(function (c) {
                return '<button type="button" aria-pressed="' + (c === filter) + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
              }).join('') + '</div>'
            : '') +
        '</div>' +
      '</section>' +
      '<div id="gridbox">' + gridHTML() + '</div>';

    fitMega();
    if (document.fonts) document.fonts.ready.then(fitMega);
    var fontSelect = view.querySelector('.hero-font select');
    fontSelect.value = heroFont;
    fontSelect.addEventListener('change', function () {
      heroFont = fontSelect.value;
      view.querySelector('.mega').dataset.font = heroFont;
      fitMega();
      if (document.fonts) document.fonts.ready.then(fitMega);
    });

    var f = view.querySelector('.filters');
    if (f) {
      f.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        filter = b.getAttribute('data-cat');
        Array.prototype.forEach.call(f.children, function (x) {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
        document.getElementById('gridbox').innerHTML = gridHTML();
      });
    }
  }

  function renderWork(id) {
    var idx = -1;
    projects.forEach(function (p, i) { if (p.id === id) idx = i; });
    if (idx < 0) {
      document.title = '작업을 찾을 수 없어요';
      view.innerHTML = '<p class="err">찾는 작업이 없어요. <a href="#/"><u>작업 목록으로 돌아가기</u></a></p>';
      return;
    }
    var p = projects[idx];
    document.title = p.title + ' · ' + (site.name || 'Portfolio');

    var rows = [['분류', p.category], ['연도', p.year], ['클라이언트', p.client], ['역할', p.role]]
      .filter(function (r) { return r[1]; })
      .map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');

    var figs = (p.images || []).map(function (im) {
      var s = img(im.src);
      if (!s) return '';
      return '<figure' + (im.half ? ' class="half"' : '') + '><img src="' + esc(s) + '" alt="' + esc(p.title) + '" loading="lazy"' +
        (im.w && im.h ? ' width="' + im.w + '" height="' + im.h + '"' : '') + '></figure>';
    }).join('');

    var prev = projects[idx - 1];
    var next = projects[idx + 1];

    view.innerHTML =
      '<article class="work">' +
        '<div class="work-head"><h1>' + esc(p.title) + '</h1><dl>' + rows + '</dl></div>' +
        (p.description ? '<p class="work-desc">' + esc(p.description) + '</p>' : '') +
        '<div class="stack">' + figs + '</div>' +
        '<nav class="pager" aria-label="다른 작업">' +
          (prev ? '<a class="pv" href="#/work/' + encodeURIComponent(prev.id) + '"><small>이전 작업</small><b>' + esc(prev.title) + '</b></a>' : '<span></span>') +
          (next ? '<a class="nx" href="#/work/' + encodeURIComponent(next.id) + '"><small>다음 작업</small><b>' + esc(next.title) + '</b></a>' : '') +
        '</nav>' +
      '</article>';
  }

  function renderAbout() {
    document.title = '소개 · ' + (site.name || 'Portfolio');
    var links = (site.links || []).map(function (l) {
      return '<li><a href="' + esc(safeUrl(l.url)) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a></li>';
    }).join('');
    var cv = (site.cv || []).map(function (c) { return '<p>' + esc(c) + '</p>'; }).join('');
    var ph = site.photo && img(site.photo.src);
    var portrait = ph
      ? '<figure class="portrait"><img src="' + esc(ph) + '" alt="' + esc(site.name) + ' 프로필 사진"' +
        (site.photo.w && site.photo.h ? ' width="' + site.photo.w + '" height="' + site.photo.h + '"' : '') + '></figure>'
      : '';
    view.innerHTML =
      '<section class="about">' +
        '<div class="about-text"><p>' + esc(site.about) + '</p></div>' +
        '<div class="about-side">' + portrait +
          (site.email ? '<a class="mail" href="mailto:' + esc(site.email) + '">' + esc(site.email) + '</a>' : '') +
          (links ? '<ul class="links">' + links + '</ul>' : '') +
          (cv ? '<div class="cv">' + cv + '</div>' : '') +
        '</div>' +
      '</section>';
  }

  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/');
    var page = parts[0] === 'work' && parts[1] ? 'work' : parts[0] === 'about' ? 'about' : 'home';
    document.body.setAttribute('data-page', page);
    Array.prototype.forEach.call(document.querySelectorAll('[data-nav]'), function (a) {
      if (a.getAttribute('data-nav') === (page === 'work' ? 'home' : page)) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (page === 'work') renderWork(decodeURIComponent(parts[1]));
    else if (page === 'about') renderAbout();
    else renderHome();
    window.scrollTo(0, 0);
  }

  var timer;
  window.addEventListener('resize', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (document.body.getAttribute('data-page') === 'home') {
        fitMega();
        if (cols() !== lastCols) {
          var box = document.getElementById('gridbox');
          if (box) box.innerHTML = gridHTML();
        }
      }
    }, 120);
  });
  window.addEventListener('hashchange', route);

  Promise.all([getJSON('data/site.json'), getJSON('data/projects.json')])
    .then(function (res) {
      site = res[0] || {};
      projects = Array.isArray(res[1]) ? res[1] : [];
      brand.textContent = site.name || 'Portfolio';
      foot.innerHTML = '<span>© ' + new Date().getFullYear() + ' ' + esc(site.name) + '</span>' +
        (site.email ? '<a href="mailto:' + esc(site.email) + '">' + esc(site.email) + '</a>' : '');
      route();
    })
    .catch(function () {
      view.innerHTML = '<p class="err">작업 데이터를 불러오지 못했어요. 파일을 그냥 더블클릭해서 열었다면 웹 서버가 필요해요. ' +
        '폴더에서 <code>python3 -m http.server</code>를 실행한 뒤 <code>http://localhost:8000</code>으로 열어보세요.</p>';
    });
})();
