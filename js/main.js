// Đọc chữ từ content.json và dựng trang. Không dùng thư viện.
(function () {
  'use strict';

  var STORE_KEY = 'lang';
  // Vị trí "trước" (left, top, góc xoay) và "sau" (top), theo brief mục 4.4.
  var BEFORE = [['4%', '9%', -8], ['48%', '22%', 6], ['8%', '48%', 4], ['44%', '68%', -5]];
  var AFTER_TOP = [30, 108, 186, 264];

  // Hình minh họa nét mảnh cho hai thẻ ở phần "Bạn đang ở phía nào?".
  var INK = '#2E2E2C', HONEY = '#E3C77E', CARD = '#FFFEFA', SOFT = '#F2ECDF';
  var S = 'stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  var ART = {
    // Một người ôm đầu, đầu óc rối bời, giấy tờ và tin nhắn bay quanh: đang rối
    stress:
      '<svg viewBox="0 0 140 112" width="140" height="112">' +
        // giấy tờ bay quanh
        '<g transform="rotate(-20 16 92)">' +
          '<rect x="5" y="78" width="22" height="28" rx="2.5" fill="' + CARD + '" ' + S + '/>' +
          '<path d="M9 86h14M9 92h9M9 98h12" fill="none" ' + S + ' opacity=".5"/>' +
        '</g>' +
        '<g transform="rotate(18 124 92)">' +
          '<rect x="113" y="78" width="22" height="28" rx="2.5" fill="' + SOFT + '" ' + S + '/>' +
          '<path d="M113 88h22M113 97h22M124 78v28" fill="none" ' + S + ' opacity=".45"/>' +
          '<rect x="114" y="89" width="9" height="7" fill="' + HONEY + '"/>' +
        '</g>' +
        // thân, áo thun cổ chữ V
        '<path d="M40 112l2-16c2-10 11-15 21-15h14c10 0 19 5 21 15l2 16" fill="' + CARD + '" ' + S + '/>' +
        '<path d="M64 81l6 8 6-8" fill="none" ' + S + '/>' +
        // hai tay: vai, khuỷu chĩa ra ngoài, bàn tay lên đầu (viền đậm, ruột sáng)
        '<path d="M47 88L30 64 51 40M93 88l17-24-21-24" fill="none" stroke="' + INK + '" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M47 88L30 64 51 40M93 88l17-24-21-24" fill="none" stroke="' + CARD + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
        // cổ
        '<path d="M65 66v15h10V66" fill="' + CARD + '" ' + S + '/>' +
        // tai
        '<path d="M56 52c-4-1-5 6-1 7M84 52c4-1 5 6 1 7" fill="' + CARD + '" ' + S + '/>' +
        // đầu
        '<ellipse cx="70" cy="52" rx="14.5" ry="17" fill="' + CARD + '" ' + S + '/>' +
        // mắt nhắm chặt > <, lông mày nhíu, miệng méo
        '<path d="M61 50l4.5 2.5-4.5 2.5M79 50l-4.5 2.5 4.5 2.5" fill="none" ' + S + '/>' +
        '<path d="M60 45.5l5.5 2M80 45.5l-5.5 2" fill="none" ' + S + '/>' +
        '<path d="M63 61.5q1.75-2 3.5 0t3.5 0 3.5 0 3.5 0" fill="none" ' + S + '/>' +
        // tóc rối bung lên thành mớ nét rối
        '<path d="M58 40c-4-8 2-16 10-14s6 12-2 12-8-14 4-18 16 2 14 12-12 8-14 0 8-16 18-12 8 14 0 16M66 30c-8-6-18-2-16 6M84 28c6-6 14 0 10 8" fill="none" ' + S + ' stroke-width="1.5"/>' +
        '<path d="M70 18c-4-6 2-12 8-10s4 10-2 10-6-10 2-14M54 22c-6 0-8-8-2-10s8 6 2 8" fill="none" ' + S + ' stroke-width="1.3" opacity=".75"/>' +
        // bàn tay túm hai bên đầu
        '<path d="M46 36c2-5 9-6 11-1l1 8c0 4-5 6-9 4l-3-3c-2-2-2-5 0-8z" fill="' + CARD + '" ' + S + '/>' +
        '<path d="M94 36c-2-5-9-6-11-1l-1 8c0 4 5 6 9 4l3-3c2-2 2-5 0-8z" fill="' + CARD + '" ' + S + '/>' +
        '<path d="M50 36.5l1 4M53.5 35.5l1 4M90 36.5l-1 4M86.5 35.5l-1 4" fill="none" ' + S + ' stroke-width="1.2"/>' +
        // giọt mồ hôi và vạch căng thẳng
        '<path d="M88 52c-2.5 3.5-2.5 6 0 6s2.5-2.5 0-6z" fill="' + HONEY + '" ' + S + ' stroke-width="1.3"/>' +
        '<path d="M22 58l-6-2M21 66h-7M118 58l6-2M119 66h7" fill="none" ' + S + '/>' +
        // tin nhắn "!" bên trái
        '<path d="M8 6h18a6 6 0 0 1 6 6v5a6 6 0 0 1-6 6h-8l-6 5v-5H8a6 6 0 0 1-6-6v-5a6 6 0 0 1 6-6z" fill="' + HONEY + '" ' + S + '/>' +
        '<path d="M17 10v6" fill="none" ' + S + ' stroke-width="2.2"/><circle cx="17" cy="19.5" r="1.3" fill="' + INK + '"/>' +
        // tin nhắn "?" bên phải
        '<path d="M114 6h18a6 6 0 0 1 6 6v5a6 6 0 0 1-6 6h-6v5l-6-5h-6a6 6 0 0 1-6-6v-5a6 6 0 0 1 6-6z" fill="' + CARD + '" ' + S + '/>' +
        '<path d="M119.5 11.5a3 3 0 1 1 4.2 2.7c-1 .5-1.2 1-1.2 1.8" fill="none" ' + S + ' stroke-width="1.5"/><circle cx="122.5" cy="19" r="1.1" fill="' + INK + '"/>' +
      '</svg>',
    // Bìa kẹp có danh sách đã tick và cây bút: có kế hoạch
    plan:
      '<svg viewBox="0 0 120 96" width="120" height="96">' +
        '<rect x="22" y="12" width="58" height="76" rx="6" fill="' + CARD + '" ' + S + '/>' +
        '<rect x="38" y="6" width="26" height="12" rx="3" fill="' + HONEY + '" ' + S + '/>' +
        '<circle cx="36" cy="36" r="6" fill="' + HONEY + '" ' + S + '/><path d="M33 36l2 2 4-4" fill="none" ' + S + '/>' +
        '<circle cx="36" cy="54" r="6" fill="' + HONEY + '" ' + S + '/><path d="M33 54l2 2 4-4" fill="none" ' + S + '/>' +
        '<circle cx="36" cy="72" r="6" fill="' + CARD + '" ' + S + '/>' +
        '<path d="M48 36h22M48 54h18M48 72h20" fill="none" ' + S + ' opacity=".55"/>' +
        '<g transform="rotate(28 98 54)">' +
          '<rect x="92" y="22" width="12" height="50" rx="2" fill="' + SOFT + '" ' + S + '/>' +
          '<path d="M92 72l6 12 6-12z" fill="' + CARD + '" ' + S + '/>' +
          '<path d="M92 30h12" fill="none" ' + S + '/>' +
        '</g>' +
      '</svg>'
  };

  var data = null;
  var state = { lang: 'vi', pick: null, after: false };

  function $(id) { return document.getElementById(id); }

  function get(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, obj);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function fill(id, items, make) {
    var box = $(id);
    box.replaceChildren.apply(box, items.map(make));
  }

  function T() { return data.languages[state.lang]; }

  // Dấu tick nét mảnh, dùng cho thẻ chọn và danh sách trong ô trả lời.
  function checkIcon() {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('width', '14');
    svg.setAttribute('height', '14');
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M3.5 8.5l3 3 6-7');
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', '2');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(p);
    return svg;
  }

  // ---------- Dựng từng phần ----------

  function renderStatic(t) {
    document.querySelectorAll('[data-t]').forEach(function (n) { n.textContent = get(t, n.dataset.t) || ''; });
    document.querySelectorAll('[data-aria]').forEach(function (n) { n.setAttribute('aria-label', get(t, n.dataset.aria) || ''); });
    document.querySelectorAll('[data-alt]').forEach(function (n) { n.alt = get(t, n.dataset.alt) || ''; });
    document.documentElement.lang = state.lang;
    document.title = t.meta.title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.content = t.meta.description;
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang));
    });
  }

  function renderFork(t) {
    var cards = $('fork-cards');
    cards.setAttribute('aria-label', t.fork.title);
    fill('fork-cards', t.fork.options, function (o) {
      var b = el('button', 'fork-card');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(state.pick === o.id));
      var tick = el('span', 'fork-tick');
      tick.setAttribute('aria-hidden', 'true');
      tick.appendChild(checkIcon());
      var body = el('span', 'fork-card-body');
      body.append(el('span', 'fork-card-title', o.cardTitle), el('span', 'fork-card-text', o.cardText));
      b.append(tick, body);
      if (ART[o.id]) {
        var art = el('span', 'fork-art');
        art.setAttribute('aria-hidden', 'true');
        art.innerHTML = ART[o.id]; // SVG tĩnh viết sẵn bên dưới, không lấy từ nội dung
        b.appendChild(art);
      }
      b.addEventListener('click', function () { state.pick = o.id; renderFork(T()); renderPath(T()); });
      return b;
    });

    var o = pickedOption(t);
    var box = $('fork-answer');
    box.hidden = !o;
    if (!o) return;
    box.dataset.side = t.fork.options.indexOf(o) === 0 ? 'left' : 'right';
    $('answer-title').textContent = o.answerTitle;
    $('answer-text').textContent = o.answerText;
    $('answer-list-title').textContent = o.listTitle;
    fill('answer-list', o.list, function (s) {
      var li = el('li');
      var mark = el('span', 'list-tick');
      mark.setAttribute('aria-hidden', 'true');
      mark.appendChild(checkIcon());
      li.append(mark, el('span', null, s));
      return li;
    });
    $('answer-step').textContent = o.firstStep;
    $('answer-cta').textContent = o.cta;
  }

  function pickedOption(t) {
    return t.fork.options.filter(function (o) { return o.id === state.pick; })[0] || null;
  }

  function renderPath(t) {
    var o = pickedOption(t);
    $('path-box').hidden = !o;
    if (!o) return;
    $('path-intro').textContent = o.pathIntro;
    fill('path-list', o.suggestedPath, function (step) {
      var svc = t.services.items.filter(function (s) { return s.id === step.service; })[0];
      var li = el('li');
      li.append(el('strong', null, svc ? svc.title : step.service), document.createTextNode(': ' + step.why));
      return li;
    });
  }

  function renderBeforeAfter(t) {
    var ba = t.beforeAfter;
    var frame = $('ba-frame');
    var chips = frame.querySelectorAll('.chip');
    if (!chips.length) {
      for (var i = 0; i < 4; i++) {
        var c = el('div', 'chip');
        c.append(el('span', 'chip-num'), el('span', 'chip-label'));
        frame.appendChild(c);
      }
      chips = frame.querySelectorAll('.chip');
    }
    frame.classList.toggle('is-after', state.after);
    chips.forEach(function (c, i) {
      c.querySelector('.chip-num').textContent = state.after ? String(i + 1) : '?';
      c.querySelector('.chip-label').textContent = state.after ? ba.after[i] : ba.before[i];
      c.style.left = state.after ? '50%' : BEFORE[i][0];
      c.style.top = state.after ? AFTER_TOP[i] + 'px' : BEFORE[i][1];
      c.style.transform = state.after
        ? 'translateX(-50%) rotate(0deg)'
        : 'translateX(0px) rotate(' + BEFORE[i][2] + 'deg)';
    });
    var btn = $('ba-toggle');
    btn.textContent = state.after ? ba.showBefore : ba.showAfter;
    btn.setAttribute('aria-pressed', String(state.after));
  }

  function renderHeroFacts(t) {
    fill('hero-facts', t.hero.facts || [], function (f) {
      var row = el('div', 'quick-fact');
      var dd = el('dd');
      if (f.href) {
        var a = el('a', null, f.value);
        a.href = f.href;
        if (/^https?:/.test(f.href)) { a.target = '_blank'; a.rel = 'noopener'; }
        dd.appendChild(a);
      } else {
        dd.textContent = f.value;
      }
      row.append(el('dt', null, f.label), dd);
      return row;
    });
  }

  function renderServices(t) {
    var sv = t.services;
    fill('services', sv.items, function (s) {
      var d = el('div', 'service');
      var dl = el('dl');
      dl.append(
        el('dt', null, sv.whenLabel), el('dd', null, s.when),
        el('dt', null, sv.getLabel), el('dd', null, s.get)
      );
      d.append(el('h3', null, s.title), dl);
      return d;
    });
  }

  function shot(img, size) {
    var box = el('div', 'shot ' + size);
    var empty = function () {
      box.replaceChildren(el('span', 'shot-empty', img.caption));
    };
    if (!img.src) { empty(); return box; }
    var i = el('img');
    i.src = img.src;
    i.alt = img.caption;
    i.loading = 'lazy';
    i.decoding = 'async';
    i.addEventListener('error', empty);
    box.appendChild(i);
    return box;
  }

  function renderProjects(t) {
    fill('projects', t.projects.items, function (p) {
      var a = el('article', 'project');
      // Ảnh chụp màn hình đang tắt; bật lại bằng "showProjectScreenshots": true trong content.json.
      var imgs = data.showProjectScreenshots ? (p.images || []) : [];
      if (imgs.length) a.classList.add('has-shots');
      if (imgs[0]) a.appendChild(shot(imgs[0], 'shot-main'));
      if (imgs.length > 1) {
        var pair = el('div', 'shots-pair');
        imgs.slice(1, 3).forEach(function (im) { pair.appendChild(shot(im, 'shot-small')); });
        a.appendChild(pair);
      }
      var body = el('div', 'project-body');
      body.append(el('h3', null, p.title), el('p', null, p.story), el('p', 'facts', p.facts));
      a.appendChild(body);
      return a;
    });
  }

  function renderStory(t) {
    fill('story-paragraphs', t.story.paragraphs, function (s) { return el('p', null, s); });
    fill('journey', t.story.journey, function (j) {
      var li = el('li');
      var body = el('div', 'journey-body');
      var head = el('p', 'journey-head', j.title + ' ');
      head.appendChild(el('span', 'journey-place', '(' + j.place + ')'));
      body.append(head, el('p', 'journey-text', j.text));
      li.append(el('span', 'journey-year', j.year), body);
      return li;
    });
    fill('process-paragraphs', t.process.paragraphs, function (s) { return el('p', null, s); });
  }

  function renderContact() {
    fill('contact-list', data.contact, function (c) {
      var li = el('li');
      var card = el(c.href ? 'a' : 'div', 'contact-card');
      if (c.href) {
        card.href = c.href;
        if (/^https?:/.test(c.href)) { card.target = '_blank'; card.rel = 'noopener'; }
      }
      card.append(el('span', 'contact-label', c.label), el('span', 'contact-value', c.value));
      li.appendChild(card);
      return li;
    });
  }

  function render() {
    var t = T();
    renderStatic(t);
    renderHeroFacts(t);
    renderFork(t);
    renderPath(t);
    renderBeforeAfter(t);
    renderServices(t);
    renderProjects(t);
    renderStory(t);
    renderContact();
  }

  // ---------- Khởi động ----------

  function setLang(lang) {
    if (!data.languages[lang] || lang === state.lang) return;
    state.lang = lang;
    try { localStorage.setItem(STORE_KEY, lang); } catch (e) { /* chế độ riêng tư */ }
    render();
  }

  function init(json) {
    data = json;
    var saved = null;
    try { saved = localStorage.getItem(STORE_KEY); } catch (e) { /* bỏ qua */ }
    state.lang = data.languages[saved] ? saved : (data.defaultLang || 'vi');
    if (data.portrait) $('portrait').src = data.portrait;

    document.querySelectorAll('.lang button').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.dataset.lang); });
    });
    $('ba-toggle').addEventListener('click', function () {
      state.after = !state.after;
      renderBeforeAfter(T());
    });

    render();
    setupFab();
  }

  // Nút liên hệ nổi: hiện khi đã cuộn qua phần đầu, ẩn khi phần Liên hệ đang trên màn hình.
  function setupFab() {
    var fab = $('fab');
    var q = data.quickContact || {};
    if (q.email) $('fab-mail').href = q.email;
    if (q.zalo) $('fab-zalo').href = q.zalo;
    if (!('IntersectionObserver' in window)) { fab.classList.add('is-visible'); return; }
    var heroVisible = true, contactVisible = false;
    var hero = document.querySelector('.hero');
    var contact = $('lien-he');
    var update = function () { fab.classList.toggle('is-visible', !heroVisible && !contactVisible); };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.target === hero) heroVisible = e.isIntersecting;
        if (e.target === contact) contactVisible = e.isIntersecting;
      });
      update();
    });
    io.observe(hero);
    io.observe(contact);
  }

  fetch('content.json')
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(init)
    .catch(function (err) {
      console.error('Không đọc được content.json:', err);
    });
})();
