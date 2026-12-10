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

  /* ---------- 홈 첫 화면(히어로) ---------- */
  var HEX = /^#[0-9a-fA-F]{6}$/;
  function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }
  function pick(v, list, def) { return list.indexOf(v) >= 0 ? v : def; }

  // 글꼴 목록. 관리자(admin/index.html)의 FONTS와 같아야 해요. 한쪽을 고치면 다른 쪽도 맞춰주세요.
  var SANS = "'Pretendard Variable', Pretendard, -apple-system, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif";
  function hundreds(a, b) { var r = []; for (var i = a; i <= b; i += 100) r.push(i); return r; }
  var FONTS = [
    ['pretendard', 'Pretendard (기본)', 'Pretendard Variable', hundreds(100, 900), 1],
    ['noto-sans-kr', 'Noto Sans KR 고딕', 'Noto Sans KR', hundreds(100, 900), 1],
    ['noto-serif-kr', 'Noto Serif KR 명조', 'Noto Serif KR', hundreds(200, 900), 1],
    ['nanum-myeongjo', '나눔명조', 'Nanum Myeongjo', [400, 700, 800], 0],
    ['gowun-batang', '고운바탕', 'Gowun Batang', [400, 700], 0],
    ['hahmlet', '함렛 (세리프)', 'Hahmlet', hundreds(100, 900), 1],
    ['gothic-a1', 'Gothic A1', 'Gothic A1', hundreds(100, 900), 0],
    ['ibm-plex-sans-kr', 'IBM Plex Sans KR', 'IBM Plex Sans KR', hundreds(100, 700), 0],
    ['black-han-sans', '블랙한산스 (굵은 제목용)', 'Black Han Sans', [400], 0],
    ['do-hyeon', '도현', 'Do Hyeon', [400], 0],
    ['nanum-pen', '나눔손글씨 펜', 'Nanum Pen Script', [400], 0],
    ['east-sea-dokdo', '동해독도', 'East Sea Dokdo', [400], 0],
    ['playfair', 'Playfair Display (영문)', 'Playfair Display', hundreds(400, 900), 1],
    ['dm-serif', 'DM Serif Display (영문)', 'DM Serif Display', [400], 0],
    ['bebas', 'Bebas Neue (영문)', 'Bebas Neue', [400], 0],
    ['space-grotesk', 'Space Grotesk (영문)', 'Space Grotesk', hundreds(300, 700), 1],
    ['inter', 'Inter (영문)', 'Inter', hundreds(100, 900), 1]
  ].map(function (d) {
    return { id: d[0], name: d[1], family: d[2], w: d[3], range: !!d[4],
      stack: d[0] === 'pretendard' ? SANS : "'" + d[2] + "', " + SANS };
  });
  function fontOf(id) {
    for (var i = 0; i < FONTS.length; i++) if (FONTS[i].id === id) return FONTS[i];
    return FONTS[0];
  }
  function snapW(f, w) {
    var best = f.w[0];
    f.w.forEach(function (x) { if (Math.abs(x - w) < Math.abs(best - w)) best = x; });
    return best;
  }
  function googleHref(f) {
    var q = 'family=' + encodeURIComponent(f.family).replace(/%20/g, '+');
    if (f.w.length > 1) q += ':wght@' + (f.range ? f.w[0] + '..' + f.w[f.w.length - 1] : f.w.join(';'));
    return 'https://fonts.googleapis.com/css2?' + q + '&display=swap';
  }

  function normLine(L) {
    L = L || {};
    var f = fontOf(L.font);
    var ls = (L.ls == null || L.ls === '' || isNaN(Number(L.ls))) ? -4.5 : Number(L.ls);
    return {
      text: String(L.text == null ? '' : L.text),
      font: f.id,
      weight: snapW(f, Number(L.weight) || 800),
      size: clamp(Number(L.size) || 100, 30, 300),
      italic: !!L.italic,
      color: HEX.test(L.color || '') ? L.color : '',
      ls: clamp(ls, -10, 30),
      align: pick(L.align, ['left', 'center', 'right'], '')
    };
  }
  function normLines(h, name) {
    var src = Array.isArray(h.lines) && h.lines.length
      ? h.lines
      : String(h.text == null ? '' : h.text).replace(/\s+$/, '').split('\n').map(function (t) { return { text: t }; });
    var out = src.map(normLine);
    if (!out.some(function (L) { return L.text.trim(); })) out = [normLine({ text: name || '' })];
    return out;
  }
  function lineHTML(L) {
    var st = 'font-family:' + fontOf(L.font).stack + ';font-weight:' + L.weight + ';font-size:' + L.size + '%;letter-spacing:' + (L.ls / 100) + 'em';
    if (L.italic) st += ';font-style:italic';
    if (L.color) st += ';color:' + L.color;
    if (L.align) st += ';text-align:' + L.align;
    return '<span class="hl" style="' + st + '">' + (L.text ? esc(L.text) : '&nbsp;') + '</span>';
  }

  function heroConf() {
    var h = site.hero || {};
    var c = {};
    c.image = h.image && img(h.image.src) ? h.image : null;
    c.mode = h.mode === 'image' && c.image ? 'image' : 'text';
    c.lines = normLines(h, site.name);
    c.align = pick(h.align, ['left', 'center', 'right'], 'left');
    c.valign = pick(h.valign, ['top', 'center', 'bottom'], 'top');
    c.size = clamp(Number(h.size) || 70, 20, 100);
    c.lh = clamp(Number(h.lh) || 100, 80, 140);
    c.color = HEX.test(h.color || '') ? h.color : '';
    c.bgImage = h.bgImage && img(h.bgImage.src) ? h.bgImage : null;
    c.bgColor = HEX.test(h.bgColor || '') ? h.bgColor : '#E4E6EA';
    c.bgType = h.bgType === 'color' ? 'color' : (h.bgType === 'image' && c.bgImage ? 'image' : 'none');
    c.dim = clamp(Number(h.dim) || 0, 0, 70);
    c.height = pick(String(h.height), ['40', '60', '80'], 'auto');
    return c;
  }

  function heroHTML(c) {
    var st = ['justify-content:' + { top: 'flex-start', center: 'center', bottom: 'flex-end' }[c.valign]];
    if (c.bgType === 'color') st.push('background-color:' + c.bgColor);
    if (c.height !== 'auto') st.push('min-height:' + c.height + 'vh');
    var body;
    if (c.mode === 'image') {
      body = '<h1 class="hero-logo"><img src="' + esc(c.image.src) + '" alt="' + esc(site.name) + '" style="width:' + c.size + '%"' +
        (c.image.w && c.image.h ? ' width="' + c.image.w + '" height="' + c.image.h + '"' : '') + '></h1>';
    } else {
      body = '<h1 class="hero-text" data-size="' + c.size + '" style="line-height:' + (c.lh / 100) +
        (c.color ? ';color:' + c.color : '') + '">' + c.lines.map(lineHTML).join('') + '</h1>';
    }
    var bg = c.bgType === 'image'
      ? '<img class="hero-bg" src="' + esc(c.bgImage.src) + '" alt="">' +
        (c.dim ? '<div class="hero-dim" style="opacity:' + (c.dim / 100) + '"></div>' : '')
      : '';
    return '<div class="hero-band' + (c.bgType !== 'none' ? ' has-bg' : '') + '" style="' + st.join(';') + '">' + bg +
      '<div class="hero-in" style="text-align:' + c.align + '">' + body + '</div></div>';
  }

  function fitHero() {
    var t = document.querySelector('.hero-text');
    if (!t) return;
    var avail = t.parentNode.clientWidth;
    var pct = +t.getAttribute('data-size') || 70;
    t.style.fontSize = '100px';
    var w = t.getBoundingClientRect().width;
    if (!w || !avail) return;
    t.style.fontSize = Math.min(100 * avail * (pct / 100) / w, 900).toFixed(1) + 'px';
  }

  // 줄에서 쓴 글꼴만 Google Fonts에서 불러오고, 도착하면 크기를 다시 맞춰요.
  var fontLinks = {};
  function loadHeroFonts(c) {
    if (c.mode !== 'text') return;
    var jobs = [];
    c.lines.forEach(function (L) {
      var f = fontOf(L.font);
      if (f.id === 'pretendard') return;
      if (!fontLinks[f.id]) {
        fontLinks[f.id] = new Promise(function (res) {
          var lk = document.createElement('link');
          lk.rel = 'stylesheet';
          lk.href = googleHref(f);
          lk.onload = res;
          lk.onerror = res;
          document.head.appendChild(lk);
        });
      }
      jobs.push(fontLinks[f.id].then(function () {
        return document.fonts.load(L.weight + ' 100px "' + f.family + '"', L.text || ' ');
      }));
    });
    if (jobs.length) Promise.all(jobs).then(fitHero, fitHero);
  }

  function renderHome() {
    document.title = site.name || 'Portfolio';
    var cats = categories();
    view.innerHTML =
      '<section class="hero">' +
        heroHTML(heroConf()) +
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

    fitHero();
    loadHeroFonts(heroConf());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHero);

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
        fitHero();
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
