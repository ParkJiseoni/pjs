(function () {
  'use strict';
  var loaded = new Map();
  var fonts = {
    sans: '"Pretendard Variable", "Malgun Gothic", sans-serif',
    serif: '"Gowun Batang", Batang, serif',
    hand: '"Nanum Pen Script", Gungseo, cursive'
  };

  function size(value, fallback, min, max) {
    var number = Number(value);
    return number > 0 ? Math.min(max, Math.max(min, number)) : fallback;
  }

  function applyFont(span, style, asset) {
    span.style.fontWeight = style.font === 'serif' ? '700' : style.font === 'hand' ? '400' : '800';
    if (style.font === 'local' && style.family) {
      span.style.fontFamily = '"' + String(style.family).replace(/["\\\u0000-\u001f]/g, '') + '", ' + fonts.sans;
    } else {
      span.style.fontFamily = fonts[style.font] || fonts.sans;
    }
    if (style.font !== 'file' || !/^images\/hero-font-[a-z0-9-]+\.(woff2?|ttf|otf)$/.test(style.file) || !window.FontFace) return;
    var url = asset(style.file);
    var entry = loaded.get(url);
    if (!entry) {
      var family = 'PortfolioHeroFont' + loaded.size;
      var face = new FontFace(family, 'url(' + JSON.stringify(url) + ')');
      document.fonts.add(face);
      entry = { family: family, ready: face.load().catch(function () {}) };
      loaded.set(url, entry);
    }
    span.style.fontWeight = '400';
    span.style.fontFamily = entry.family + ', ' + fonts.sans;
    return entry.ready;
  }

  function fit(root) {
    if (!root) return;
    var title = root.querySelector('.title-text');
    var bounds = title.parentElement.clientWidth - 4;
    if (bounds < 1) return;
    title.style.fontSize = '100px';
    var width = title.getBoundingClientRect().width;
    if (width) title.style.fontSize = Math.floor(100 * Math.min(bounds / width, 3.6) * Number(root.dataset.scale) / 100) + 'px';
  }

  function render(root, site, asset, preview) {
    var config = site.hero || {};
    root.replaceChildren();
    root.className = 'portfolio-title';
    root.dataset.scale = size(config.scale, 100, 20, 100);
    root.dataset.focus = config.backgroundFocus === 'top' || config.backgroundFocus === 'bottom' ? config.backgroundFocus : 'center';
    var frame = document.createElement('div');
    frame.className = 'title-frame';
    var title = document.createElement(preview ? 'div' : 'h1');
    title.className = 'title-text';
    title.setAttribute('aria-label', site.name || '');
    var pending = Array.from(site.name || '').map(function (letter, i) {
      var style = (config.letters || [])[i] || {};
      var span = document.createElement('span');
      span.textContent = letter;
      span.setAttribute('aria-hidden', 'true');
      span.style.fontSize = size(style.scale, 100, 35, 160) + '%';
      if (/^#[0-9a-f]{6}$/i.test(style.color)) span.style.color = style.color;
      title.append(span);
      return applyFont(span, style, asset);
    });
    frame.append(title);
    root.append(frame);
    var path = config.photo && config.photo.src;
    if (path && /^images\/hero-photo-[a-z0-9-]+\.(jpg|png|webp|gif)$/.test(path)) {
      var image = document.createElement('img');
      image.className = 'title-background';
      image.src = asset(path);
      image.alt = '';
      root.append(image);
    }
    fit(root);
    if (document.fonts) pending.push(document.fonts.ready);
    Promise.all(pending).then(function () { if (root.isConnected) fit(root); });
  }

  window.PortfolioTitle = { render: render, fit: fit };
}());
