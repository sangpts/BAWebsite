// Đọc chữ từ content.json và dựng trang. Không dùng thư viện.
(function () {
  'use strict';

  // Tên khóa đổi mỗi khi đổi ngôn ngữ mặc định, để lựa chọn cũ không chặn mặc định mới (hiện là tiếng Việt).
  var STORE_KEY = 'lang-pref';
  // Hình minh họa cho hai thẻ ở phần "Bạn đang ở phía nào?".
  // Chỉ đen trắng (bóng dưới chân là xám nhạt trung tính)
  var INK = '#1E1F22', CARD = '#FFFFFF', SHADOW = '#ECEDEF';
  var S = 'stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  var ART = {
    // Một người ôm đầu, trên đầu là cuộn dây rối: đang rối
    stress:
      '<svg viewBox="0 0 120 96" width="120" height="96">' +
        '<ellipse cx="60" cy="90" rx="40" ry="4.5" fill="' + SHADOW + '"/>' +
        '<path class="tangle" d="M91.0 24.0 91.3 27.2 90.9 30.3 89.9 33.3 88.3 36.1 86.0 38.5 83.3 40.7 80.1 42.4 76.5 43.7 72.7 44.5 68.8 45.0 64.7 44.9 60.7 44.5 56.9 43.6 53.3 42.4 50.0 40.9 47.0 39.2 44.5 37.2 42.4 35.0 40.7 32.8 39.5 30.5 38.8 28.3 38.4 26.1 38.4 24.0 38.8 22.0 39.5 20.2 40.4 18.6 41.6 17.1 43.0 15.9 44.6 14.9 46.3 14.2 48.1 13.6 50.0 13.3 52.1 13.2 54.2 13.2 56.3 13.5 58.5 13.8 60.6 14.4 62.8 15.0 64.8 15.8 66.8 16.6 68.7 17.5 70.3 18.5 71.8 19.5 73.0 20.5 73.8 21.5 74.4 22.6 74.5 23.6 74.3 24.6 73.6 25.6 72.6 26.5 71.1 27.4 69.3 28.2 67.2 28.9 64.7 29.6 62.0 30.2 59.1 30.7 56.1 31.1 53.1 31.4 50.0 31.5 47.1 31.6 44.2 31.5 41.6 31.2 39.2 30.9 37.1 30.3 35.3 29.6 33.9 28.8 32.8 27.7 32.1 26.6 31.7 25.3 31.7 23.9 32.1 22.3 32.8 20.7 33.9 19.0 35.3 17.3 37.0 15.6 39.0 14.0 41.3 12.4 43.9 11.0 46.7 9.7 49.7 8.7 52.8 7.9 56.1 7.4 59.5 7.2 63.0 7.4 66.4 8.0 69.7 8.9 72.9 10.2 75.9 11.9 78.5 13.9 80.9 16.2 82.8 18.8 84.3 21.6 85.2 24.5 85.7 27.5 85.6 30.5 84.9 33.4 83.7 36.1 82.1 38.7 80.0 40.9 77.5 42.9 74.7 44.4 71.8 45.5 68.7 46.2 65.6 46.5 62.5 46.2 59.6 45.6 56.9 44.5 54.5 43.0 52.5 41.2 50.8 39.1 49.5 36.8 48.6 34.3 48.2 31.7 48.0 29.0 48.3 26.4 48.8 23.8 49.6 21.3 50.5 18.9 51.7 16.7 53.0 14.8 54.3 13.1 55.8 11.6 57.3 10.5 58.9 9.6 60.5 8.9 62.2 8.6 63.9 8.5 65.8 8.7 67.7 9.1 69.8 9.7 72.0 10.4 74.2 11.4 76.5 12.5 78.9 13.7 81.2 14.9 83.4 16.3 85.5 17.7 87.4 19.1 88.9 20.5 90.1 21.9 90.8 23.2 90.9 24.5 90.5 25.7 89.4 26.8 87.7 27.8 85.4 28.8 82.5 29.6 79.0 30.2 75.1 30.8 70.8 31.2 66.2 31.5 61.6 31.6 56.9 31.6 52.4 31.5 48.1 31.2 44.2 30.8 40.8 30.2 38.0 29.5 35.8 28.7 34.3 27.8 33.5 26.8 33.3 25.7 33.7 24.5 34.7 23.3 36.2 22.0 38.0 20.7 40.2 19.3 42.5 18.1 45.0 16.8 47.4 15.7 49.8 14.6 52.0 13.7 54.1 12.9 55.9 12.3 57.6 12.0 59.0 11.9 60.2 12.0 61.3 12.4 62.3 13.1 63.2 14.1 64.0 15.4 64.8 16.9 65.6 18.7 66.5 20.7 67.3 22.8 68.1 25.1 68.8 27.5 69.4 30.0 69.9 32.4 70.1 34.8 70.1 37.0 69.7 39.0 68.9 40.8 67.7 42.2 66.0 43.4 63.9 44.2 61.3 44.6 58.4 44.6 55.0 44.2 51.5 43.4 47.7 42.2 44.0 40.7 40.3 38.9 36.8 36.7 33.7 34.4 31.0 31.9 28.8 29.2 27.3 26.5 26.5 23.8 26.4 21.1 27.1 18.5 28.5 16.1 30.6 13.8 33.3 11.7 36.5 9.9 40.2 8.4 44.1 7.1 48.3 6.1 52.5 5.5 56.7 5.1 60.7 5.0 64.5 5.2 67.9 5.7 71.0 6.4 73.6 7.4 75.8 8.6 77.6 9.9 79.0 11.4 79.9 13.0 80.5 14.7 80.9 16.5 80.9 18.3 80.8 20.2 80.4 22.0 80.0 23.7 79.4 25.4 78.7 27.0 77.9 28.5 77.0 29.9 76.0 31.1 74.8 32.2 73.5 33.1 72.1 33.8 70.4 34.3 68.6 34.6 66.5 34.7 64.4 34.6 62.0 34.3 59.6 33.8 57.1 33.2 54.6 32.4 52.2 31.4 50.0 30.4 48.0 29.2 46.3 27.9 45.0 26.5 44.1 25.1 43.8 23.7 43.9 22.3 44.6 21.0 45.9 19.7 47.6 18.5 49.9 17.4 52.5 16.4 55.5 15.6 58.8 15.0 62.2 14.6 65.7 14.4 69.2 14.4 72.5 14.6 75.7 15.1 78.6 15.8 81.2 16.6 83.3 17.8 85.0 19.1 86.3 20.5 87.1 22.2 87.4 23.9 87.3 25.7 86.7 27.6 85.7 29.5 84.4 31.4 82.7 33.2 80.7 34.9 78.5 36.5 76.0 37.9 73.4 39.0 70.6 40.0 67.8 40.6 64.8 41.0 61.8 41.0 58.8 40.7 55.8 40.2 52.9 39.3 50.1 38.1 47.4 36.6 44.8 34.9 42.5 33.0 40.4 30.9 38.6 28.6 37.2 26.2 36.1 23.8 35.4 21.4 35.1 19.0 35.2 16.7 35.8 14.5 36.8 12.4 38.2 10.5 39.9 8.8 42.0 7.4 44.3 6.2 46.9 5.3 49.7 4.7 52.5 4.3 55.4 4.3 58.2 4.5 60.9 5.0 63.5 5.7 65.9 6.7 68.1 8.0 70.0 9.4 71.6 11.0 72.8 12.8 73.8 14.7 74.5 16.7 74.8 18.7 74.9 20.8 74.6 22.9 74.1 25.0 73.3 27.0 72.3 29.0 71.0 30.8 69.5 32.5 67.7 34.0 65.8 35.3 63.6 36.5 61.3 37.4 58.9 38.0 56.3 38.5 53.6 38.6 50.8 38.5 48.1 38.2 45.4 37.6 42.8 36.8 40.4 35.7 38.3 34.4 36.5 33.0 35.0 31.4 34.1 29.8 33.6 28.0 33.7 26.2 34.3 24.4 35.5 22.6 37.3 20.9 39.6 19.3 42.4 17.8 45.6 16.6 49.1 15.5 53.0 14.7 56.9 14.1 60.9 13.8 64.9 13.8 68.6 14.0 72.2 14.5 75.3 15.3 78.1 16.3 80.4 17.5 82.1 18.9 83.4 20.4 84.1 22.1 84.4 23.8 84.2 25.6 83.6 27.4 82.6 29.2 81.4 30.8 80.0 32.4 78.3 33.9 76.6 35.1 74.9 36.2 73.1 37.1 71.3 37.7 69.5 38.1 67.8 38.3 66.1 38.2 64.3 37.8 62.6 37.2 60.8 36.4 58.9 35.3 57.0 34.0 55.0 32.6 52.9 31.0 50.9 29.2 48.8 27.4 46.8 25.4 44.9 23.4 43.1 21.4 41.7 19.4 40.5 17.5 39.8 15.6 39.6 13.9 39.9 12.2 40.7 10.7 42.1 9.4 44.1 8.3 46.7 7.4 49.8 6.7 53.2 6.2 57.0 6.0 61.0 6.0 65.1 6.3 69.2 6.8 73.1 7.5 76.7 8.5 79.8 9.6 82.4 11.0 84.4 12.5 85.7 14.2 86.3 16.1 86.2 18.0 85.4 20.0" fill="none" stroke="' + INK + '" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M40 90C40 78 49 74 60 74S80 78 80 90z" fill="' + CARD + '" ' + S + '/>' +
        '<path d="M46 82C41 73 43 64 50 59M74 82C79 73 77 64 70 59" fill="none" ' + S + '/>' +
        '<circle cx="60" cy="61" r="10" fill="' + CARD + '" ' + S + '/>' +
        '<circle cx="50" cy="59" r="3.2" fill="' + CARD + '" ' + S + '/><circle cx="70" cy="59" r="3.2" fill="' + CARD + '" ' + S + '/>' +
        '<path d="M55.5 58.5l2 1M64.5 58.5l-2 1" fill="none" ' + S + '/>' +
        '<circle cx="56.8" cy="61.6" r="1.1" fill="' + INK + '"/><circle cx="63.2" cy="61.6" r="1.1" fill="' + INK + '"/>' +
        '<path d="M56 66.5q2-1.6 4 0t4 0" fill="none" ' + S + '/>' +
      '</svg>',
    // Bìa kẹp có danh sách đã tick và biểu đồ đi lên: có kế hoạch
    plan:
      '<svg viewBox="0 0 120 96" width="120" height="96">' +
        '<ellipse cx="62" cy="88" rx="40" ry="4.5" fill="' + SHADOW + '"/>' +
        '<rect x="18" y="14" width="46" height="68" rx="4" fill="' + CARD + '" ' + S + '/>' +
        '<rect x="31" y="9" width="20" height="10" rx="2.5" fill="' + INK + '" ' + S + '/>' +
        '<rect x="25" y="29" width="8" height="8" rx="1.5" fill="' + CARD + '" ' + S + '/><path d="M26.5 33l2 2 3.5-4" fill="none" stroke="' + INK + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="25" y="44" width="8" height="8" rx="1.5" fill="' + CARD + '" ' + S + '/><path d="M26.5 48l2 2 3.5-4" fill="none" stroke="' + INK + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="25" y="59" width="8" height="8" rx="1.5" fill="' + CARD + '" ' + S + '/>' +
        '<path d="M39 33h18M39 48h18M39 63h14" fill="none" ' + S + '/>' +
        '<rect x="70" y="36" width="34" height="46" rx="4" fill="' + INK + '"/>' +
        '<rect x="76" y="64" width="5" height="12" rx="1" fill="' + CARD + '"/>' +
        '<rect x="84.5" y="58" width="5" height="18" rx="1" fill="' + CARD + '"/>' +
        '<rect x="93" y="50" width="5" height="26" rx="1" fill="' + CARD + '"/>' +
        '<path d="M76 56l8-7 5 3 9-9" fill="none" stroke="' + CARD + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M93 43h5v5" fill="none" stroke="' + CARD + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
  };

  // Tên các phần trên đường link (#...) theo từng ngôn ngữ.
  var SECTION_IDS = {
    services: { vi: 'dich-vu', en: 'services' },
    process: { vi: 'cach-lam-viec', en: 'how-i-work' },
    projects: { vi: 'du-an', en: 'projects' },
    about: { vi: 've-minh', en: 'about' },
    contact: { vi: 'lien-he', en: 'contact' }
  };

  var data = null;
  var state = { lang: 'vi', pick: null, sample: null, journeyOpen: false, step: 0, svc: null };

  function $(id) { return document.getElementById(id); }

  function get(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, obj);
  }

  // Quy tắc chung: chữ nằm trong ngoặc vuông [ ] là chỗ chờ điền, không bao giờ hiện ra trang.
  function shown(text) {
    return text == null ? '' : String(text).replace(/\[[^\]]*\]/g, '').replace(/\s{2,}/g, ' ').trim();
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = shown(text);
    return n;
  }

  function fill(id, items, make) {
    var box = $(id);
    box.replaceChildren.apply(box, items.map(make));
  }

  function T() { return data.languages[state.lang]; }

  function pickedOption(t) {
    return t.fork.options.filter(function (o) { return o.id === state.pick; })[0] || null;
  }

  function serviceTitle(t, id) {
    var s = t.services.items.filter(function (x) { return x.id === id; })[0];
    return s ? s.title : id;
  }

  // ---------- Dựng từng phần ----------

  function renderStatic(t) {
    document.querySelectorAll('[data-t]').forEach(function (n) { n.textContent = shown(get(t, n.dataset.t)); });
    document.querySelectorAll('[data-aria]').forEach(function (n) { n.setAttribute('aria-label', shown(get(t, n.dataset.aria))); });
    document.querySelectorAll('[data-alt]').forEach(function (n) { n.alt = shown(get(t, n.dataset.alt)); });
    document.querySelectorAll('[data-placeholder]').forEach(function (n) { n.placeholder = shown(get(t, n.dataset.placeholder)); });
    document.documentElement.lang = state.lang;
    document.title = t.meta.title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.content = t.meta.description;
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang));
    });
  }

  function renderFork(t) {
    $('fork-cards').setAttribute('aria-label', t.fork.title);
    fill('fork-cards', t.fork.options, function (o) {
      var b = el('button', 'fork-card');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(state.pick === o.id));
      var radio = el('span', 'fork-radio');
      radio.setAttribute('aria-hidden', 'true');
      var body = el('span', 'fork-card-body');
      body.append(el('span', 'fork-card-title', o.cardTitle), el('span', 'fork-card-text', o.cardText));
      b.append(radio, body);
      if (ART[o.id]) {
        var art = el('span', 'fork-art');
        art.setAttribute('aria-hidden', 'true');
        art.innerHTML = ART[o.id]; // SVG tĩnh viết sẵn ở trên, không lấy từ nội dung
        b.appendChild(art);
      }
      b.addEventListener('click', function () {
        if (svcNarrow()) {
          // Điện thoại: câu trả lời mở trong bảng nổi
          pickFork(o.id, false);
          openSheet($('fork-sheet'), b);
          return;
        }
        state.pick = o.id;
        syncForkPicked();
        var answer = $('fork-answer');
        var firstOpen = answer.hidden;
        smooth(answer, function () { renderForkAnswer(T()); }, function () {
          // Lần đầu mở mà khung trả lời nằm khuất dưới màn hình thì cuộn nhẹ xuống cho thấy
          var top = answer.getBoundingClientRect().top;
          if (firstOpen && top > window.innerHeight * 0.65) window.scrollBy({ top: top - 120, behavior: 'smooth' });
        });
        renderServices(T());
        renderSamples(T());
      });
      return b;
    });
    fill('fork-switch', t.fork.options, function (o) {
      var b = el('button', 'fork-switch-btn', o.cardTitle);
      b.type = 'button';
      b.dataset.id = o.id;
      b.addEventListener('click', function () { pickFork(o.id, true); });
      return b;
    });
    renderForkAnswer(t);
    forkMode();
  }

  // Chỉ đổi trạng thái chọn trên thẻ và nút gạt có sẵn (không dựng lại) để chấm chọn chuyển mượt
  function syncForkPicked() {
    var opts = T().fork.options;
    $('fork-cards').querySelectorAll('.fork-card').forEach(function (card, i) {
      card.setAttribute('aria-pressed', String(opts[i].id === state.pick));
    });
    $('fork-switch').querySelectorAll('.fork-switch-btn').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.id === state.pick));
    });
  }

  // Chọn một phía (dùng trong bảng nổi trên điện thoại); animate: nội dung đổi có hiệu ứng mờ rồi hiện
  function pickFork(id, animate) {
    if (id === state.pick && animate) return;
    var dir = T().fork.options.map(function (o) { return o.id; });
    var d = dir.indexOf(id) > dir.indexOf(state.pick) ? 1 : -1;
    state.pick = id;
    syncForkPicked();
    var answer = $('fork-answer');
    if (animate && motionOn && answer.animate) {
      answer.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (-14 * d) + 'px)' }], { duration: 150, easing: 'ease-in' }).onfinish = function () {
        renderForkAnswer(T());
        $('fork-sheet-body').scrollTop = 0;
        answer.animate([{ opacity: 0, transform: 'translateX(' + (18 * d) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2, .7, .2, 1)' });
      };
    } else {
      renderForkAnswer(T());
    }
    renderServices(T());
    renderSamples(T());
  }

  // Máy tính: câu trả lời hiện ngay dưới hai thẻ. Điện thoại: dời vào bảng nổi.
  function forkMode() {
    var answer = $('fork-answer');
    if (svcNarrow()) {
      var body = $('fork-sheet-body');
      if (answer.parentNode !== body) body.appendChild(answer);
    } else {
      closeSheet($('fork-sheet'), { instant: true, keepFocus: true });
      var cards = $('fork-cards');
      if (answer.parentNode !== cards.parentNode) cards.after(answer);
    }
    syncForkPicked();
  }

  function renderForkAnswer(t) {
    var o = pickedOption(t);
    $('fork-answer').hidden = !o;
    if (!o) return;
    $('answer-title').textContent = shown(o.answerTitle);
    $('answer-text').textContent = shown(o.answerText);
    $('answer-list-title').textContent = shown(o.listTitle);
    fill('answer-list', o.list, function (s) { return el('li', null, s); });
    fill('path-list', o.suggestedPath, function (step) {
      var li = el('li');
      li.append(el('strong', null, serviceTitle(t, step.service)), document.createTextNode(': ' + shown(step.why)));
      return li;
    });
    $('answer-step').textContent = shown(o.firstStep);
    $('answer-cta').textContent = shown(o.cta);
  }

  // Icon nét (bộ Fluent của Microsoft) cho 3 việc không gắn với sản phẩm cụ thể.
  var SERVICE_LINE_ICONS = {
    website: 'assets/icons/store.svg',
    system: 'assets/icons/system.svg',
    ba: 'assets/icons/requirements.svg'
  };
  // Ô icon lớn: icon hãng chính thống cho 3 việc gắn với sản phẩm Microsoft.
  var SERVICE_BRAND_ICON = { powerplatform: 'power-apps', powerbi: 'power-bi', excel: 'excel' };

  function brandImg(key, size) {
    var b = (data.brandIcons || {})[key];
    if (!b) return null;
    var img = el('img', 'brand-ico');
    img.src = b.src;
    img.alt = '';
    img.width = size;
    img.height = size;
    img.decoding = 'async';
    return img;
  }


  // ---------- Minh họa đầu trang ----------
  // Màn hình phần mềm quản lý (số tổng, biểu đồ, đơn hàng), điện thoại đặt hàng, thông báo duyệt và báo cáo tự cập nhật.
  // Vẽ trên khung cố định 520 x 490 (điện thoại: 400 x 430) rồi thu nhỏ theo chỗ trống, để màn hình nhỏ vẫn giữ đúng bố cục.
  var HERO_BARS = [34, 52, 44, 66, 58, 78, 92];
  var heroLive = { no: 1024, orders: 0, bars: HERO_BARS.slice() };

  function heroOrderRow(no, status, tone) {
    var row = el('div', 'hw-order');
    row.append(el('span', 'hw-no', '#' + no), el('span', 'art-pill ' + tone, status));
    return row;
  }
  // Trạng thái đơn: đang sản xuất (vàng), chờ xuất kho (xanh dương), đã giao (xanh lá)
  var ORDER_TONES = ['is-amber', 'is-blue', 'is-green'];

  function renderHeroArt(t) {
    var a = t.hero.art, box = $('hero-art');
    if (!a || !box) return;
    var stage = el('div', 'ha-stage');

    var win = el('div', 'ha-window');
    var bar = el('div', 'hw-bar');
    bar.append(el('i'), el('i'), el('i'), el('span', 'hw-url', a.url));
    var kpis = el('div', 'hw-kpis');
    a.kpis.forEach(function (k, i) {
      var tile = el('div', 'hw-kpi');
      var top = el('div', 'hw-kpi-top');
      top.append(el('span', null, k[0]), el('em', null, k[2]));
      var v = el('strong', null, k[1]);
      if (i === 1) { v.id = 'hw-orders-count'; heroLive.orders = parseInt(k[1], 10) || 0; }
      tile.append(top, v);
      kpis.appendChild(tile);
    });
    var chart = el('div', 'hw-chart');
    chart.id = 'hw-chart';
    heroLive.bars = HERO_BARS.slice();
    heroLive.bars.forEach(function (h, i) {
      var b = el('span');
      b.style.height = h + '%';
      b.style.setProperty('--i', i);
      chart.appendChild(b);
    });
    var orders = el('div', 'hw-orders');
    var list = el('div', 'hw-list');
    list.id = 'hw-list';
    heroLive.no = 1024;
    a.statuses.forEach(function (st, i) { list.appendChild(heroOrderRow(1024 - i, st, ORDER_TONES[i])); });
    orders.appendChild(list);
    var row = el('div', 'hw-row');
    row.append(chart, orders);
    var body = el('div', 'hw-body');
    body.append(kpis, row);
    win.append(bar, body);

    var phone = el('div', 'ha-phone');
    var ph = el('div', 'hp-hero');
    ph.append(el('span', 'art-bar is-white'), el('span', 'art-bar is-yellow'));
    var tiles = el('div', 'hp-tiles');
    for (var i = 0; i < 4; i++) { var tl = el('span'); tl.append(el('b'), el('i')); tiles.appendChild(tl); }
    phone.append(el('span', 'hp-notch'), ph, tiles, el('span', 'hp-btn', a.orderButton));

    var notice = el('div', 'ha-notice');
    notice.id = 'ha-notice';
    var check = el('span', 'hn-check');
    check.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var nt = el('div');
    nt.append(el('strong', null, a.notice[0]), el('span', null, a.notice[1]));
    notice.append(check, nt);

    var report = el('div', 'ha-report');
    report.append(el('strong', null, a.report[0]), el('span', null, a.report[1]));

    stage.append(el('div', 'ha-backdrop'), win, phone, notice, report);
    box.replaceChildren(stage);
    fitStage(box);
  }

  // Khung minh họa vẽ cố định rồi thu nhỏ theo chỗ trống: hộp ngoài giữ biến --s, con đầu tiên là khung vẽ.
  var stageRO = window.ResizeObserver ? new ResizeObserver(function (en) { en.forEach(function (e) { fitStage(e.target); }); }) : null;
  function fitStage(box) {
    if (!box) return;
    var stage = box.firstElementChild;
    var w = stage && stage.offsetWidth;
    if (w && box.clientWidth) box.style.setProperty('--s', Math.min(1, box.clientWidth / w)); // khung đang ẩn thì đợi lúc hiện
    if (box._watched) return;
    box._watched = true;
    if (stageRO) stageRO.observe(box);
    else window.addEventListener('resize', function () { fitStage(box); });
  }


  // Cho màn hình "sống": cứ vài giây có một đơn mới đẩy lên đầu danh sách, số đơn tăng, biểu đồ nhích theo.
  // Chỉ chạy khi phần đầu trang đang trên màn hình và tab đang mở.
  function setupHeroLive() {
    var box = $('hero-art');
    if (!box || !Element.prototype.animate) return;
    var timer = null, visible = false, tick = 0, ROW = 50;
    function step() {
      var t = T().hero.art, list = $('hw-list');
      if (!t || !list) return;
      tick++;
      heroLive.no++;
      list.insertBefore(heroOrderRow(heroLive.no, t.statuses[0], ORDER_TONES[0]), list.firstChild);
      // Đơn cũ lùi xuống một bậc trạng thái
      Array.prototype.forEach.call(list.children, function (r, i) {
        var pill = r.querySelector('.art-pill');
        var k = Math.min(i, t.statuses.length - 1);
        pill.className = 'art-pill ' + ORDER_TONES[k];
        pill.textContent = shown(t.statuses[k]);
      });
      list.animate([{ transform: 'translateY(-' + ROW + 'px)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2, .7, .2, 1)' })
        .onfinish = function () { while (list.children.length > 3) list.lastChild.remove(); };
      var count = $('hw-orders-count');
      if (count) {
        heroLive.orders++;
        count.textContent = String(heroLive.orders);
        count.animate([{ color: 'var(--gold)', transform: 'scale(1.12)' }, { color: 'var(--ink)', transform: 'none' }], { duration: 600, easing: 'ease-out' });
      }
      // Biểu đồ trượt sang trái, cột mới mọc ở cuối
      heroLive.bars.shift();
      heroLive.bars.push(55 + Math.round(Math.random() * 40));
      var bars = $('hw-chart');
      if (bars) Array.prototype.forEach.call(bars.children, function (b, i) { b.style.height = heroLive.bars[i] + '%'; });
      if (tick % 3 === 0) {
        var n = $('ha-notice');
        if (n) n.animate([{ opacity: 0, transform: 'translateY(-8px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2, .7, .2, 1.2)' });
      }
    }
    function update() {
      var on = visible && !document.hidden;
      if (on && !timer) timer = setInterval(step, 2800);
      else if (!on && timer) { clearInterval(timer); timer = null; }
    }
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; update(); }, { threshold: 0.3 }).observe(box);
    document.addEventListener('visibilitychange', update);
  }

  function renderStats(t) {
    fill('stats', t.stats || [], function (x) {
      var li = el('li', 'stat');
      var v = el('span', 'stat-value', x.value);
      v.dataset.final = shown(x.value);
      li.append(v, el('span', 'stat-text', x.text));
      return li;
    });
  }

  // ---------- Dịch vụ ----------
  // Máy tính: danh sách bên trái, khung chi tiết bên phải (màn hình xem trước, mô tả, nút hỏi).
  // Điện thoại: bấm dịch vụ thì khung chi tiết trượt từ dưới lên thành bảng nổi (vuốt xuống, chạm ra ngoài, Esc hoặc nút X để đóng).
  var svcNarrowMq = window.matchMedia ? window.matchMedia('(max-width: 720px)') : null;
  function svcNarrow() { return !!(svcNarrowMq && svcNarrowMq.matches); }

  function serviceIcon(s, size) {
    var icon = el('span', 'svc-icon');
    icon.setAttribute('aria-hidden', 'true');
    var brand = SERVICE_BRAND_ICON[s.id] && brandImg(SERVICE_BRAND_ICON[s.id], size);
    if (brand) icon.appendChild(brand);
    else if (SERVICE_LINE_ICONS[s.id]) {
      var li = el('img', 'line-ico');
      li.src = SERVICE_LINE_ICONS[s.id];
      li.alt = '';
      li.width = size;
      li.height = size;
      icon.appendChild(li);
    }
    return icon;
  }

  function renderServices(t) {
    var items = t.services.items;
    var o = pickedOption(t);
    var picked = o ? o.suggestedPath.map(function (s) { return s.service; }) : [];
    if (!items.some(function (s) { return s.id === state.svc; })) state.svc = items[0].id;
    var list = $('service-list');
    var panel = $('svc-detail');
    if (panel.parentNode === list) $('svc-layout').appendChild(panel);
    list.replaceChildren();
    items.forEach(function (s) {
      var b = el('button', 'svc-item');
      b.type = 'button';
      b.id = 'svc-' + s.id;
      b.setAttribute('aria-controls', 'svc-detail');
      var text = el('span', 'svc-item-text');
      if (picked.indexOf(s.id) !== -1) {
        b.classList.add('is-suggested');
        text.appendChild(el('span', 'service-badge', t.services.badge));
      }
      text.append(el('span', 'svc-item-title', s.title), el('span', 'svc-item-sum', s.summary));
      b.append(serviceIcon(s, 26), text);
      b.addEventListener('click', function () {
        if (state.svc === s.id && !svcNarrow()) return;
        selectService(s.id, true);
      });
      list.appendChild(b);
    });
    $('svc-ask').textContent = shown(t.services.ask);
    selectService(state.svc, false);
  }

  function fillServiceDetail(t, s) {
    var box = $('svc-preview');
    var make = SERVICE_PREVIEW[s.id];
    box.replaceChildren(make ? make(s.preview || {}) : el('div'));
    fitStage(box);
    $('svc-detail-title').textContent = shown(s.title);
    $('svc-detail-text').textContent = shown(s.summary);
    $('svc-detail-fit').textContent = shown(s.fit);
    fill('svc-detail-tools', s.tools || [], function (k) {
      var b = (data.brandIcons || {})[k];
      var tl = el('li', 'tool');
      var img = brandImg(k, 18);
      if (img) tl.appendChild(img);
      tl.appendChild(el('span', null, b ? b.name : k));
      return tl;
    });
  }

  function selectService(id, byUser) {
    var t = T();
    var s = t.services.items.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    state.svc = id;
    var panel = $('svc-detail');
    var btn = $('svc-' + id);
    var narrow = svcNarrow();
    document.querySelectorAll('.svc-item').forEach(function (b) {
      var on = b === btn && !narrow;
      b.classList.toggle('is-on', on);
      if (narrow) { b.removeAttribute('aria-expanded'); b.setAttribute('aria-haspopup', 'dialog'); }
      else { b.setAttribute('aria-expanded', on ? 'true' : 'false'); b.removeAttribute('aria-haspopup'); }
    });
    var change = function () { fillServiceDetail(t, s); };
    if (narrow) {
      var body = $('svc-sheet-body');
      if (panel.parentNode !== body) body.appendChild(panel);
      panel.hidden = false;
      change();
      if (byUser) openSheet($('svc-sheet'), btn);
      return;
    }
    closeSheet($('svc-sheet'), { instant: true, keepFocus: true });
    if (panel.parentNode !== $('svc-layout')) $('svc-layout').appendChild(panel);
    panel.hidden = false;
    change();
    if (byUser && motionOn && panel.animate) {
      $('svc-preview').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2, .7, .2, 1)' });
      $('svc-detail-body').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    }
  }

  // ---------- Bảng nổi trên điện thoại (dùng chung cho dịch vụ và các bước làm việc) ----------
  function openSheet(sh, opener) {
    if (!sh || !sh.showModal) return;
    sh._opener = opener || null;
    sh._closing = false;
    if (!sh.open) sh.showModal();
    document.documentElement.classList.add('sheet-open');
    sh.querySelector('.sheet-body').scrollTop = 0;
    if (motionOn && sh.animate) {
      sh.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2, .8, .2, 1)' });
      try { sh.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, pseudoElement: '::backdrop' }); } catch (e) { /* trình duyệt cũ */ }
    }
    sh.querySelector('.sheet-close').focus();
  }
  // opts.instant: đóng ngay không hiệu ứng; opts.keepFocus: không đưa focus về chỗ đã bấm (vd. đang chuyển xuống phần liên hệ)
  function closeSheet(sh, opts) {
    opts = opts || {};
    if (!sh || !sh.open || sh._closing) return;
    var done = function () {
      sh._closing = false;
      sh.style.transform = '';
      if (sh.open) sh.close();
      if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('sheet-open');
      if (!opts.keepFocus && sh._opener) sh._opener.focus({ preventScroll: true });
    };
    if (opts.instant || !motionOn || !sh.animate) { done(); return; }
    sh._closing = true;
    var from = sh.style.transform || 'none';
    var a = sh.animate([{ transform: from }, { transform: 'translateY(100%)' }], { duration: 260, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' });
    try { sh.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, pseudoElement: '::backdrop', fill: 'forwards' }); } catch (e) { /* trình duyệt cũ */ }
    a.onfinish = function () { done(); sh.getAnimations().forEach(function (x) { x.cancel(); }); };
  }
  function setupSheet(sh) {
    if (!sh) return;
    sh.querySelector('.sheet-close').addEventListener('click', function () { closeSheet(sh); });
    // Esc: đóng có hiệu ứng thay vì tắt phụt
    sh.addEventListener('cancel', function (e) { e.preventDefault(); closeSheet(sh); });
    // Chạm vào nền mờ bên ngoài bảng
    sh.addEventListener('click', function (e) { if (e.target === sh) closeSheet(sh); });
    // Link sang phần liên hệ trong bảng: đóng ngay để trang cuộn tới đó
    sh.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-goto]')) closeSheet(sh, { instant: true, keepFocus: true });
    });
    // Vuốt thanh kéo xuống để đóng
    var top = sh.querySelector('.sheet-top'), startY = null, dy = 0;
    top.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.sheet-close')) return;
      startY = e.clientY; dy = 0;
      top.setPointerCapture(e.pointerId);
    });
    top.addEventListener('pointermove', function (e) {
      if (startY === null) return;
      dy = Math.max(0, e.clientY - startY);
      sh.style.transform = 'translateY(' + dy + 'px)';
    });
    var end = function () {
      if (startY === null) return;
      startY = null;
      if (dy > 90) { closeSheet(sh); return; }
      if (dy && motionOn && sh.animate) sh.animate([{ transform: sh.style.transform }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
      sh.style.transform = '';
    };
    top.addEventListener('pointerup', end);
    top.addEventListener('pointercancel', end);
  }

  // Phím mũi tên lên / xuống để đi qua danh sách dịch vụ
  function setupServiceKeys() {
    $('service-list').addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var items = Array.prototype.slice.call(document.querySelectorAll('.svc-item'));
      var i = items.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      var next = items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length];
      next.focus();
    });
    if (svcNarrowMq) {
      var onChange = function () {
        selectService(state.svc, false); processMode(); forkMode();
        if (!svcNarrow()) closeSheet($('pj-sheet'), { instant: true, keepFocus: true });
      };
      if (svcNarrowMq.addEventListener) svcNarrowMq.addEventListener('change', onChange);
      else if (svcNarrowMq.addListener) svcNarrowMq.addListener(onChange);
    }
  }

  // ---------- Màn hình xem trước của từng dịch vụ ----------
  // Vẽ bằng HTML trên khung 646 x 438, thu nhỏ theo chỗ trống. Chỉ để minh họa nên ẩn với trình đọc màn hình.
  var CHECK_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var NAV_SVG = [
    '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
    '<path d="M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4"/>',
    '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    '<path d="M3 11l9-7 9 7M5 10v10h14V10"/>',
    '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'
  ];
  function navIcon(i) {
    var s = el('span', 'pv-nav-ico');
    s.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + NAV_SVG[i % NAV_SVG.length] + '</svg>';
    return s;
  }
  function pvStage(id) {
    var s = el('div', 'pv-stage pv-' + id);
    return s;
  }
  function pvWindow(url, cls) {
    var w = el('div', 'pv-win' + (cls ? ' ' + cls : ''));
    var barEl = el('div', 'pv-bar');
    var u = el('span', 'pv-url');
    u.innerHTML = '<svg viewBox="0 0 24 24" width="9" height="9" aria-hidden="true"><path fill="currentColor" d="M7 10V7a5 5 0 0110 0v3h1v11H6V10zm2 0h6V7a3 3 0 00-6 0z"/></svg>';
    u.appendChild(document.createTextNode(shown(url)));
    barEl.append(el('i'), el('i'), el('i'), u);
    var body = el('div', 'pv-body');
    w.append(barEl, body);
    return { win: w, body: body };
  }
  function pvToast(p) {
    var t = el('div', 'pv-toast');
    var c = el('span', 'pv-toast-ico');
    c.innerHTML = CHECK_SVG;
    var tx = el('div');
    tx.append(el('strong', null, p.toast[0]), el('span', null, p.toast[1]));
    t.append(c, tx);
    return t;
  }
  var PV_TONES = ['is-amber', 'is-blue', 'is-green'];
  function pvPill(text, tone) {
    var p = el('span', 'pv-pill ' + tone);
    p.append(el('i'), document.createTextNode(shown(text)));
    return p;
  }

  var SERVICE_PREVIEW = {
    system: function (p) {
      var st = pvStage('system');
      var w = pvWindow(p.url);
      var side = el('div', 'pv-side');
      var logo = el('div', 'pv-logo');
      logo.append(el('span', 'pv-logo-mark', 'ABC'), el('strong', null, p.company));
      side.appendChild(logo);
      p.nav.forEach(function (n, i) {
        var item = el('div', 'pv-nav' + (i === 1 ? ' is-on' : ''));
        item.append(navIcon(i), el('span', null, n));
        if (i === 1) item.appendChild(el('b', 'pv-count', '5'));
        side.appendChild(item);
      });
      var main = el('div', 'pv-main');
      var head = el('div', 'pv-head');
      head.append(el('strong', 'pv-title', p.title), el('span', 'pv-btn', p.create));
      var tabs = el('div', 'pv-tabs');
      p.tabs.forEach(function (tb, i) {
        var x = el('span', i === 0 ? 'is-on' : null);
        x.append(document.createTextNode(shown(tb[0]) + ' '), el('em', null, tb[1]));
        tabs.appendChild(x);
      });
      var table = el('div', 'pv-table');
      p.cols.forEach(function (c) { table.appendChild(el('span', 'pv-th', c)); });
      p.rows.forEach(function (r, i) {
        var prog = el('span', 'pv-td pv-prog-cell');
        var track = el('span', 'pv-prog');
        var fillBar = el('i', r[4] >= 100 ? 'is-done' : '');
        fillBar.style.width = r[4] + '%';
        fillBar.style.setProperty('--d', i * 70 + 'ms');
        track.appendChild(fillBar);
        prog.append(track, el('small', null, r[4] + '%'));
        var stc = el('span', 'pv-td');
        stc.appendChild(pvPill(p.statuses[r[5]], PV_TONES[r[5]]));
        table.append(el('span', 'pv-td pv-strong', r[0]), el('span', 'pv-td', r[1]), el('span', 'pv-td', r[2]), el('span', 'pv-td', r[3]), prog, stc);
      });
      main.append(head, tabs, table);
      w.body.append(side, main);
      st.append(w.win, pvToast(p));
      return st;
    },
    website: function (p) {
      var st = pvStage('website');
      var w = pvWindow(p.url);
      var top = el('div', 'pv-site-top');
      var nav = el('span', 'pv-site-nav');
      p.nav.forEach(function (n) { nav.appendChild(el('span', null, n)); });
      top.append(el('strong', 'pv-site-brand', p.brand), nav, el('span', 'pv-cart', '2'));
      var hero = el('div', 'pv-site-hero');
      var ht = el('div');
      ht.append(el('strong', null, p.heroTitle), el('span', null, p.heroText), el('span', 'pv-site-btn', p.heroButton));
      hero.append(ht, el('span', 'pv-site-deco'));
      var grid = el('div', 'pv-products');
      p.products.forEach(function (pr) {
        var card = el('div', 'pv-product');
        var img = el('span', 'pv-product-img');
        img.appendChild(el('i'));
        card.append(img, el('span', null, pr[0]), el('strong', null, pr[1]));
        grid.appendChild(card);
      });
      w.body.append(top, hero, grid);
      var phone = el('div', 'pv-phone');
      var mHero = el('div', 'pv-site-hero is-mini');
      mHero.appendChild(el('strong', null, p.heroTitle));
      var mGrid = el('div', 'pv-products is-mini');
      p.products.slice(0, 2).forEach(function (pr) {
        var card = el('div', 'pv-product');
        var img = el('span', 'pv-product-img');
        img.appendChild(el('i'));
        card.append(img, el('span', null, pr[0]), el('strong', null, pr[1]));
        mGrid.appendChild(card);
      });
      phone.append(el('span', 'pv-notch'), el('strong', 'pv-site-brand', p.brand), mHero, mGrid, el('span', 'pv-phone-btn', p.heroButton));
      st.append(w.win, phone, pvToast(p));
      return st;
    },
    powerbi: function (p) {
      var st = pvStage('powerbi');
      var w = pvWindow(p.url);
      var head = el('div', 'pv-bi-head');
      var ttl = el('div', 'pv-bi-title');
      var ico = brandImg('power-bi', 18);
      if (ico) ttl.appendChild(ico);
      ttl.appendChild(el('strong', null, p.title));
      var filters = el('div', 'pv-filters');
      p.filters.forEach(function (f) { filters.appendChild(el('span', null, f)); });
      head.append(ttl, filters);
      var kpis = el('div', 'pv-kpis');
      p.kpis.forEach(function (k) {
        var c = el('div', 'pv-kpi');
        var row = el('div');
        row.append(el('span', null, k[0]), el('em', null, k[2]));
        c.append(row, el('strong', null, k[1]));
        kpis.appendChild(c);
      });
      var charts = el('div', 'pv-charts');
      var col = el('div', 'pv-card');
      col.appendChild(el('span', 'pv-card-title', p.chartTitle));
      var bars = el('div', 'pv-cols');
      var H = [42, 48, 45, 55, 52, 60, 58, 66, 63, 72, 78, 92];
      p.months.forEach(function (m, i) {
        var c = el('span', i === 11 ? 'is-on' : '');
        var b = el('i');
        b.style.height = H[i] + '%';
        b.style.setProperty('--d', i * 40 + 'ms');
        c.append(b, el('small', null, m));
        bars.appendChild(c);
      });
      col.appendChild(bars);
      var grp = el('div', 'pv-card');
      grp.appendChild(el('span', 'pv-card-title', p.groupTitle));
      p.groups.forEach(function (g, i) {
        var row = el('div', 'pv-hbar');
        var track = el('span');
        var f = el('i');
        f.style.width = g[2] + '%';
        f.style.setProperty('--d', i * 80 + 'ms');
        track.appendChild(f);
        row.append(el('span', null, g[0]), track, el('strong', null, g[1]));
        grp.appendChild(row);
      });
      charts.append(col, grp);
      w.body.append(head, kpis, charts);
      st.append(w.win, pvToast(p));
      return st;
    },
    powerplatform: function (p) {
      var st = pvStage('powerplatform');
      var phone = el('div', 'pv-phone pv-app');
      var bar = el('div', 'pv-app-bar');
      var ico = brandImg('power-apps', 16);
      if (ico) bar.appendChild(ico);
      bar.appendChild(el('strong', null, p.app));
      var form = el('div', 'pv-form');
      p.fields.forEach(function (f) {
        var fl = el('div', 'pv-field');
        fl.append(el('span', null, f[0]), el('strong', null, f[1]));
        form.appendChild(fl);
      });
      phone.append(el('span', 'pv-notch'), bar, form, el('span', 'pv-phone-btn', p.submit));
      var flow = el('div', 'pv-flow');
      var fh = el('div', 'pv-flow-head');
      var fi = brandImg('power-automate', 16);
      if (fi) fh.appendChild(fi);
      fh.appendChild(el('strong', null, p.flowTitle));
      var steps = el('ol', 'pv-steps');
      p.steps.forEach(function (s, i) {
        var li = el('li', i === p.steps.length - 1 ? 'is-run' : 'is-done');
        li.style.setProperty('--d', i * 160 + 'ms');
        var dot = el('span', 'pv-step-dot');
        if (i < p.steps.length - 1) dot.innerHTML = CHECK_SVG;
        var tx = el('div');
        tx.append(el('strong', null, s[0]), el('span', null, s[1]));
        li.append(dot, tx);
        steps.appendChild(li);
      });
      flow.append(fh, steps);
      st.append(phone, flow, pvToast(p));
      return st;
    },
    excel: function (p) {
      var st = pvStage('excel');
      var win = el('div', 'pv-win pv-xl');
      var title = el('div', 'pv-xl-title');
      var ico = brandImg('excel', 16);
      if (ico) title.appendChild(ico);
      title.appendChild(el('span', null, p.file));
      var ribbon = el('div', 'pv-xl-ribbon');
      p.ribbon.forEach(function (r, i) { ribbon.appendChild(el('span', i === 2 ? 'is-on' : null, r)); });
      var fx = el('div', 'pv-xl-fx');
      fx.append(el('span', 'pv-xl-name', 'F4'), el('em', null, 'fx'), el('span', 'pv-xl-formula', p.formula));
      var grid = el('div', 'pv-xl-grid');
      ['', 'A', 'B', 'C', 'D', 'E', 'F', 'G'].forEach(function (c) { grid.appendChild(el('span', 'pv-xl-h', c)); });
      grid.appendChild(el('span', 'pv-xl-h', '1'));
      p.cols.forEach(function (c) { grid.appendChild(el('span', 'pv-xl-c is-head', c)); });
      p.rows.forEach(function (r, ri) {
        grid.appendChild(el('span', 'pv-xl-h', String(ri + 2)));
        r.forEach(function (v, ci) {
          var cell = el('span', 'pv-xl-c' + (ci >= 2 && ci <= 5 ? ' is-num' : '') + (ri === 2 && ci === 5 ? ' is-on' : ''));
          if (ci === 6) cell.appendChild(el('span', 'pv-xl-tag ' + (v === 'low' ? 'is-low' : 'is-ok'), v === 'low' ? p.low : p.ok));
          else cell.textContent = shown(v);
          grid.appendChild(cell);
        });
      });
      var sheets = el('div', 'pv-xl-sheets');
      p.sheets.forEach(function (s, i) { sheets.appendChild(el('span', i === 0 ? 'is-on' : null, s)); });
      win.append(title, ribbon, fx, grid, sheets);
      st.append(win, pvToast(p));
      return st;
    },
    ba: function (p) {
      var st = pvStage('ba');
      var w = pvWindow(p.url);
      var toc = el('div', 'pv-toc');
      toc.appendChild(el('span', 'pv-toc-title', p.tocTitle));
      p.toc.forEach(function (x, i) { toc.appendChild(el('span', i === 2 ? 'is-on' : null, x)); });
      var main = el('div', 'pv-doc');
      main.appendChild(el('strong', 'pv-doc-h', p.heading));
      var chart = el('div', 'pv-chart');
      var f = p.flow;
      chart.append(
        el('span', 'pv-node n1', f[0]), el('span', 'pv-node n2', f[1]),
        el('span', 'pv-node is-diamond n3', f[2]), el('span', 'pv-node is-yes n4', f[3]), el('span', 'pv-node is-no n5', f[4]),
        el('i', 'pv-arrow a1'), el('i', 'pv-arrow a2'), el('i', 'pv-arrow a3'), el('i', 'pv-arrow is-down a4'),
        el('small', 'pv-lbl l-yes', p.yes), el('small', 'pv-lbl l-no', p.no)
      );
      var story = el('div', 'pv-story');
      var sh = el('div');
      sh.append(el('strong', null, p.storyId), pvPill(p.storyTag, 'is-green'));
      story.append(sh, el('p', null, p.story));
      main.append(chart, story);
      w.body.append(toc, main);
      st.append(w.win, pvToast(p));
      return st;
    }
  };

  // Làm việc với mình: danh sách bước bên trái, nội dung của bước đang chọn bên phải (chỉ chữ, không hình).
  // Thanh tiến trình dưới bước đang chọn chạy hết thì tự chuyển sang bước sau (dừng khi rê chuột vào khung).

  function renderProcess(t) {
    var steps = t.process.steps;
    if (state.step >= steps.length) state.step = 0;
    fill('steps', steps, function (s, i) {
      var b = el('button', 'ptab');
      b.type = 'button';
      b.id = 'ptab-' + i;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', 'step-panel');
      var num = el('span', 'ptab-num', String(i + 1));
      num.setAttribute('aria-hidden', 'true');
      var txt = el('span', 'ptab-text');
      txt.append(el('span', 'ptab-title', s.title));
      if (shown(s.get)) txt.append(el('span', 'ptab-get', shown(t.process.getLabel) + ': ' + shown(s.get)));
      var bar = el('span', 'ptab-bar');
      bar.setAttribute('aria-hidden', 'true');
      var fillBar = el('span', 'ptab-fill');
      fillBar.addEventListener('animationend', function () { if (!svcNarrow()) goStep((i + 1) % steps.length, false); });
      bar.appendChild(fillBar);
      b.append(num, txt, bar);
      b.addEventListener('click', function () {
        if (!svcNarrow()) { goStep(i, true); return; }
        // Điện thoại: mở bảng nổi ở đúng bước vừa bấm
        state.step = i;
        showStep(T(), false);
        openSheet($('step-sheet'), b);
      });
      b.addEventListener('keydown', function (e) {
        if (svcNarrow()) return;
        var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var n = (i + d + steps.length) % steps.length;
        goStep(n, true);
        $('ptab-' + n).focus();
      });
      return b;
    });
    fill('step-dots', steps, function (s, i) {
      var d = el('button', 'sheet-dot');
      d.type = 'button';
      d.setAttribute('aria-label', shown(t.process.stepOf || '').replace('{n}', i + 1).replace('{total}', steps.length));
      d.addEventListener('click', function () { stepTo(i); });
      return d;
    });
    processMode();
  }

  // Máy tính: thẻ chọn bước + khung nội dung bên phải, tự chuyển bước.
  // Điện thoại: danh sách bước; bấm vào thì nội dung mở trong bảng nổi, có nút chuyển bước trước / sau.
  function processMode() {
    var narrow = svcNarrow();
    var tabs = $('steps'), panel = $('step-panel'), box = document.querySelector('.process-box');
    if (narrow) {
      var body = $('step-sheet-body');
      if (panel.parentNode !== body) body.appendChild(panel);
      tabs.removeAttribute('role');
      panel.setAttribute('role', 'group');
    } else {
      closeSheet($('step-sheet'), { instant: true, keepFocus: true });
      if (panel.parentNode !== box) box.appendChild(panel);
      tabs.setAttribute('role', 'tablist');
      panel.setAttribute('role', 'tabpanel');
    }
    tabs.querySelectorAll('.ptab').forEach(function (b) {
      if (narrow) {
        b.removeAttribute('role');
        b.removeAttribute('aria-selected');
        b.removeAttribute('aria-controls');
        b.setAttribute('aria-haspopup', 'dialog');
        b.tabIndex = 0;
      } else {
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-controls', 'step-panel');
        b.removeAttribute('aria-haspopup');
      }
    });
    showStep(T(), false);
  }

  function stepTo(i, dir) {
    var n = T().process.steps.length;
    if (i < 0 || i >= n || i === state.step) return;
    var d = dir || (i > state.step ? 1 : -1);
    state.step = i;
    showStep(T(), true, d);
  }

  function setupStepSheet() {
    $('step-prev').addEventListener('click', function () { stepTo(state.step - 1, -1); });
    $('step-next').addEventListener('click', function () { stepTo(state.step + 1, 1); });
    // Vuốt ngang trên nội dung để chuyển bước
    var panel = $('step-panel'), sx = null, sy = 0;
    panel.addEventListener('pointerdown', function (e) { if (svcNarrow()) { sx = e.clientX; sy = e.clientY; } });
    panel.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) stepTo(state.step + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });
    panel.addEventListener('pointercancel', function () { sx = null; });
  }

  function showStep(t, animate, dir) {
    var steps = t.process.steps, i = state.step, s = steps[i];
    dir = dir || 1;
    if (!svcNarrow()) {
      $('steps').querySelectorAll('.ptab').forEach(function (b, k) {
        b.setAttribute('aria-selected', String(k === i));
        b.tabIndex = k === i ? 0 : -1;
      });
      $('step-panel').setAttribute('aria-labelledby', 'ptab-' + i);
    } else {
      $('step-panel').removeAttribute('aria-labelledby');
    }
    // Nút chuyển bước trong bảng nổi: bước cuối thì thay "Bước tiếp" bằng nút nhận báo giá
    $('step-prev').disabled = i === 0;
    $('step-next').hidden = i === steps.length - 1;
    $('step-cta').hidden = i !== steps.length - 1;
    $('step-dots').querySelectorAll('.sheet-dot').forEach(function (d, k) {
      d.classList.toggle('is-on', k === i);
      if (k === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
    });
    var apply = function () {
      $('pp-count').textContent = shown(t.process.stepOf || '').replace('{n}', i + 1).replace('{total}', steps.length);
      $('pp-title').textContent = shown(s.title);
      $('pp-text').textContent = shown(s.text);
      $('pp-get').textContent = shown(s.get);
    };
    if (!animate || !motionOn) { apply(); return; }
    // Đổi bước: nội dung trượt ra theo hướng đi rồi trượt vào lại
    var body = document.querySelector('.pp-body');
    body.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateX(' + (-10 * dir) + 'px)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }).onfinish = function () {
      apply();
      body.animate([{ opacity: 0, transform: 'translateX(' + (18 * dir) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
    };
  }

  function goStep(i, byUser) {
    var same = i === state.step;
    state.step = i;
    showStep(T(), !same);
    // Bấm lại đúng bước đang chọn thì cho thanh tiến trình chạy lại từ đầu
    if (same || byUser) {
      var f = $('ptab-' + i).querySelector('.ptab-fill');
      f.style.animation = 'none';
      void f.offsetWidth;
      f.style.animation = '';
    }
  }

  // ---------- Dự án đã làm ----------
  // Ảnh minh họa vẽ bằng HTML trên khung 646 x 438 (giống phần dịch vụ), thu nhỏ theo chỗ trống.
  var PJ_TONE = { amber: 'is-amber', blue: 'is-blue', green: 'is-green' };
  function pvTable(v) {
    var table = el('div', 'pv-table');
    table.style.gridTemplateColumns = v.widths;
    v.cols.forEach(function (c) { table.appendChild(el('span', 'pv-th', c)); });
    v.rows.forEach(function (r, i) {
      var tone = PJ_TONE[v.tones[r[5]]];
      var prog = el('span', 'pv-td pv-prog-cell');
      var track = el('span', 'pv-prog');
      var bar = el('i', r[4] >= 100 || tone === 'is-green' ? 'is-done' : '');
      bar.style.width = r[4] + '%';
      bar.style.setProperty('--d', i * 70 + 'ms');
      track.appendChild(bar);
      prog.append(track, el('small', null, r[4] + '%'));
      var stc = el('span', 'pv-td');
      stc.appendChild(pvPill(v.statuses[r[5]], tone));
      table.append(el('span', 'pv-td pv-strong', r[0]), el('span', 'pv-td', r[1]), el('span', 'pv-td', r[2]), el('span', 'pv-td', r[3]), prog, stc);
    });
    return table;
  }
  function pvBoard(v) {
    var board = el('div', 'pv-board');
    var dots = ['', 'is-amber', 'is-green'];
    v.columns.forEach(function (c, ci) {
      var col = el('div', 'pv-col');
      col.style.setProperty('--d', ci * 90 + 'ms');
      var h = el('div', 'pv-col-head');
      h.append(el('i', dots[ci] || ''), el('span', null, c.name), el('em', null, c.count));
      col.appendChild(h);
      c.cards.forEach(function (k) {
        var card = el('div', 'pv-card' + (ci === v.columns.length - 1 ? ' is-done' : ''));
        card.append(el('strong', null, k[0]), el('span', null, k[1]));
        var foot = el('div', 'pv-card-foot');
        foot.appendChild(el('small', null, k[2]));
        if (ci === v.columns.length - 1) {
          var ok = el('b', 'pv-card-ok');
          ok.innerHTML = CHECK_SVG;
          foot.appendChild(ok);
        }
        card.appendChild(foot);
        if (typeof k[3] === 'number') {
          var track = el('span', 'pv-prog');
          var bar = el('i');
          bar.style.width = k[3] + '%';
          track.appendChild(bar);
          card.appendChild(track);
        }
        col.appendChild(card);
      });
      board.appendChild(col);
    });
    return board;
  }
  function pvApp(p, v) {
    var st = pvStage('app');
    var w = pvWindow(v.url);
    var side = el('div', 'pv-side');
    var logo = el('div', 'pv-logo');
    logo.append(el('span', 'pv-logo-mark', 'ABC'), el('strong', null, p.company));
    side.appendChild(logo);
    p.nav.forEach(function (n, i) {
      var item = el('div', 'pv-nav' + (i === v.nav ? ' is-on' : ''));
      item.append(navIcon(i), el('span', null, n));
      if (i === 1) item.appendChild(el('b', 'pv-count', '5'));
      side.appendChild(item);
    });
    var main = el('div', 'pv-main');
    var head = el('div', 'pv-head');
    head.append(el('strong', 'pv-title', v.title), el('span', 'pv-btn', v.button));
    main.appendChild(head);
    if (v.type === 'board') {
      main.appendChild(pvBoard(v));
    } else {
      var tabs = el('div', 'pv-tabs');
      v.filters.forEach(function (f, i) {
        var x = el('span', i === 0 ? 'is-on' : null);
        x.append(document.createTextNode(shown(f[0]) + ' '), el('em', null, f[1]));
        tabs.appendChild(x);
      });
      main.append(tabs, pvTable(v));
    }
    w.body.append(side, main);
    st.append(w.win, pvToast(v));
    return st;
  }

  var SITE_ICONS = [
    '<path d="M7 17L17 7M9 7h8v8"/>',
    '<path d="M5 19L12 5l7 14M8.5 13h7"/>',
    '<circle cx="12" cy="12" r="6"/>'
  ];
  function siteGear() {
    var g = el('span', 'ps-gear');
    g.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-width="14" stroke-dasharray="11 8.9"/><circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" stroke-width="12"/><circle cx="50" cy="50" r="10" fill="currentColor"/></svg>';
    return g;
  }
  function siteBrand(p) {
    var b = el('strong', 'ps-brand');
    b.append(el('i'), document.createTextNode(shown(p.brand)));
    return b;
  }
  function siteHero(p, mini) {
    var hero = el('div', 'ps-hero' + (mini ? ' is-mini' : ''));
    var tx = el('div', 'ps-hero-text');
    tx.append(el('small', null, p.eyebrow), el('strong', null, p.heroTitle), el('span', null, p.heroText));
    hero.append(tx, siteGear());
    return hero;
  }
  function siteStats(p, n) {
    var box = el('div', 'ps-stats');
    p.stats.slice(0, n).forEach(function (s) {
      var c = el('div');
      c.append(el('strong', null, s[0]), el('span', null, s[1]));
      box.appendChild(c);
    });
    return box;
  }
  function siteServices(p) {
    var box = el('div', 'ps-svcs');
    p.services.forEach(function (s, i) {
      var c = el('div', 'ps-svc');
      var ic = el('span', 'ps-ico');
      ic.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + SITE_ICONS[i % SITE_ICONS.length] + '</svg>';
      c.append(ic, el('strong', null, s[0]), el('span', null, s[1]));
      box.appendChild(c);
    });
    return box;
  }
  function pvSite(p) {
    var st = pvStage('site');
    var w = pvWindow(p.url);
    var top = el('div', 'ps-top');
    var nav = el('span', 'ps-nav');
    p.nav.forEach(function (n) { nav.appendChild(el('span', null, n)); });
    top.append(siteBrand(p), nav, el('span', 'ps-cta', p.cta));
    w.body.append(top, siteHero(p), siteStats(p, 3), siteServices(p));
    // Điện thoại: nội dung tự cuộn lên xuống liên tục như đang lướt xem
    var phone = el('div', 'ps-phone');
    var screen = el('div', 'ps-screen');
    var inner = el('div', 'ps-scroll');
    var ptop = el('div', 'ps-top');
    ptop.append(siteBrand(p), el('span', 'ps-cta', p.ctaShort));
    inner.append(ptop, siteHero(p, true), siteStats(p, 2), siteServices(p));
    screen.appendChild(inner);
    phone.append(el('span', 'ps-notch'), screen);
    st.append(w.win, phone);
    return st;
  }

  function pjStage(p) {
    var pv = p.preview;
    if (pv.kind === 'website') return pvSite(pv);
    var i = Math.min(state.pjView[p.id] || 0, pv.views.length - 1);
    return pvApp(pv, pv.views[i]);
  }

  // Phần chữ của một dự án. full = false: chỉ phần đầu (trên điện thoại, phần còn lại mở trong bảng nổi).
  function pjText(t, p, titleId) {
    var P = t.projects;
    var frag = [];
    var kick = el('p', 'pj-kicker');
    kick.appendChild(el('span', 'pj-tag', p.tag));
    if (shown(p.year)) kick.appendChild(el('span', 'pj-year', p.year));
    var h = el('h3', 'pj-title', p.title);
    if (titleId) h.id = titleId;
    frag.push(kick, h, el('p', 'pj-label', P.needLabel), el('p', 'pj-need', p.need));
    var more = el('div', 'pj-more');
    if (p.steps && p.steps.length) {
      var ol = el('ol', 'pj-steps');
      p.steps.forEach(function (s, i) {
        var li = el('li');
        li.append(el('span', 'pj-num', String(i + 1)), el('span', null, s));
        ol.appendChild(li);
      });
      more.append(el('p', 'pj-label', P.stepsLabel), ol);
    }
    if (p.facts && p.facts.length) {
      var facts = el('dl', 'pj-facts');
      p.facts.forEach(function (f) {
        var c = el('div');
        c.append(el('dt', null, f[0]), el('dd', null, f[1]));
        facts.appendChild(c);
      });
      more.append(el('p', 'pj-label', P.resultLabel), facts);
    }
    if (shown(p.team)) more.append(el('p', 'pj-label', P.teamLabel), el('p', 'pj-team', p.team));
    frag.push(more);
    return frag;
  }

  function renderProjects(t) {
    var P = t.projects;
    state.pjView = state.pjView || {};
    fill('project-list', P.items, function (p, idx) {
      var a = el('article', 'pj' + (idx % 2 ? ' is-flip' : ''));
      a.dataset.id = p.id;
      var media = el('div', 'pj-media');
      var views = p.preview.views || [];
      if (views.length > 1) {
        var tabs = el('div', 'pj-tabs');
        tabs.setAttribute('role', 'group');
        tabs.setAttribute('aria-label', shown(P.screensLabel));
        views.forEach(function (v, i) {
          var b = el('button', 'pj-tab', v.tab);
          b.type = 'button';
          b.setAttribute('aria-pressed', String(i === (state.pjView[p.id] || 0)));
          b.addEventListener('click', function () { pjAuto.stopped = true; pjShow(p.id, i); });
          tabs.appendChild(b);
        });
        media.appendChild(tabs);
      }
      var box = el('div', 'pj-shot');
      box.setAttribute('aria-hidden', 'true');
      box.appendChild(pjStage(p));
      media.append(box, el('p', 'pj-caption', p.caption));
      var info = el('div', 'pj-info');
      info.append.apply(info, pjText(t, p));
      var open = el('button', 'btn btn-ghost btn-pill pj-open', P.open);
      open.type = 'button';
      open.setAttribute('aria-haspopup', 'dialog');
      open.addEventListener('click', function () { pjOpen(p.id, open); });
      info.appendChild(open);
      a.append(media, info);
      if (views.length > 1) pjWatch(a);
      return a;
    });
    document.querySelectorAll('.pj-shot').forEach(fitStage);
    // Bảng nổi đang mở lúc đổi ngôn ngữ: dựng lại chữ
    if ($('pj-sheet').open) pjFillSheet(t);
    pjSwitch(t);
  }

  // Đổi màn hình demo của một dự án (bấm nút hoặc tự chạy)
  function pjShow(id, i) {
    var p = T().projects.items.filter(function (x) { return x.id === id; })[0];
    var card = document.querySelector('.pj[data-id="' + id + '"]');
    if (!p || !card || (state.pjView[id] || 0) === i) return;
    state.pjView[id] = i;
    card.querySelectorAll('.pj-tab').forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
    var box = card.querySelector('.pj-shot');
    var swap = function () { box.replaceChildren(pjStage(p)); fitStage(box); };
    var old = box.firstElementChild;
    if (motionOn && old && old.animate) {
      old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-in', fill: 'forwards' }).onfinish = function () {
        swap();
        box.firstElementChild.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 300, easing: 'cubic-bezier(.2, .7, .2, 1)' });
      };
    } else {
      swap();
    }
  }

  // Tự chuyển màn hình demo mỗi 5 giây khi thẻ đang trên màn hình; dừng hẳn khi khách tự bấm, tạm dừng khi rê chuột vào.
  var pjAuto = { stopped: false, timer: null, seen: {}, hover: {} };
  var pjIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
    en.forEach(function (e) { pjAuto.seen[e.target.dataset.id] = e.isIntersecting; });
  }, { threshold: 0.4 }) : null;
  function pjWatch(card) {
    if (!pjIO) return;
    pjIO.observe(card);
    var id = card.dataset.id;
    card.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pjAuto.hover[id] = true; });
    card.addEventListener('pointerleave', function () { pjAuto.hover[id] = false; });
    card.addEventListener('focusin', function () { pjAuto.hover[id] = true; });
    card.addEventListener('focusout', function () { pjAuto.hover[id] = false; });
    if (pjAuto.timer) return;
    pjAuto.timer = setInterval(function () {
      if (!motionOn || pjAuto.stopped || document.hidden) return;
      T().projects.items.forEach(function (p) {
        var n = (p.preview.views || []).length;
        if (n < 2 || !pjAuto.seen[p.id] || pjAuto.hover[p.id]) return;
        pjShow(p.id, ((state.pjView[p.id] || 0) + 1) % n);
      });
    }, 5000);
  }

  // ---------- Bảng nổi chi tiết dự án (điện thoại) ----------
  function pjFillSheet(t) {
    var p = t.projects.items.filter(function (x) { return x.id === state.pjOpen; })[0] || t.projects.items[0];
    var box = el('div', 'pj-sheet-content');
    box.append.apply(box, pjText(t, p, 'pj-sheet-title'));
    var ask = el('a', 'btn btn-solid btn-pill pj-ask', t.projects.ask);
    ask.href = '#' + SECTION_IDS.contact[state.lang];
    ask.dataset.goto = 'contact';
    box.appendChild(ask);
    $('pj-sheet-body').replaceChildren(box);
    pjSwitch(t);
  }
  function pjSwitch(t) {
    var sw = $('pj-switch');
    fill('pj-switch', t.projects.items, function (p) {
      var b = el('button', 'fork-switch-btn', p.short || p.tag);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(p.id === (state.pjOpen || t.projects.items[0].id)));
      b.addEventListener('click', function () { pjPick(p.id); });
      return b;
    });
    return sw;
  }
  function pjOpen(id, opener) {
    state.pjOpen = id;
    pjFillSheet(T());
    openSheet($('pj-sheet'), opener);
  }
  function pjPick(id) {
    if (id === state.pjOpen) return;
    var ids = T().projects.items.map(function (x) { return x.id; });
    var d = ids.indexOf(id) > ids.indexOf(state.pjOpen) ? 1 : -1;
    state.pjOpen = id;
    var body = $('pj-sheet-body');
    var cur = body.firstElementChild;
    if (motionOn && cur && cur.animate) {
      pjSwitch(T());
      cur.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (-14 * d) + 'px)' }], { duration: 150, easing: 'ease-in', fill: 'forwards' }).onfinish = function () {
        pjFillSheet(T());
        body.scrollTop = 0;
        body.firstElementChild.animate([{ opacity: 0, transform: 'translateX(' + (18 * d) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2, .7, .2, 1)' });
      };
    } else {
      pjFillSheet(T());
      body.scrollTop = 0;
    }
  }

  function renderAbout(t) {
    var ab = t.about;
    fill('about-chips', ab.chips || [], function (c) { return el('li', null, c); });
    $('journey-toggle-label').textContent = shown(state.journeyOpen ? ab.journeyClose : ab.journeyOpen);
    $('journey-toggle').setAttribute('aria-expanded', String(state.journeyOpen));
    $('journey-panel').hidden = !state.journeyOpen;
    // Đường thời gian ngang: đi từ cũ tới mới, chấm cuối ("Bây giờ") to và tô màu.
    var dots = ab.journey.slice().reverse();
    fill('journey-dots', dots, function (j, i) {
      var li = el('li', i === dots.length - 1 ? 'is-now' : '');
      li.append(el('span', 'jd-dot'), el('span', 'jd-label', j.dot || j.year));
      return li;
    });
    fill('journey', ab.journey, function (j) {
      var li = el('li');
      var body = el('div');
      body.appendChild(el('p', 'journey-head', j.title));
      if (shown(j.badge)) body.appendChild(el('span', 'journey-badge' + (j.badgeStyle === 'honey' ? ' is-honey' : ''), j.badge));
      body.appendChild(el('p', 'journey-text', j.text));
      li.append(el('span', 'journey-year', j.year), body);
      return li;
    });
  }

  // Phần Liên hệ: hướng dẫn 3 ý, kênh liên hệ và tin nhắn mẫu.
  function renderSamples(t) {
    var cs = t.contactSection;
    var current = state.sample || state.pick || cs.samples[0].id;
    var sample = cs.samples.filter(function (x) { return x.id === current; })[0] || cs.samples[0];
    fill('sample-tabs', cs.samples, function (x) {
      var b = el('button', 'sample-tab', x.tab);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(x.id === sample.id));
      b.addEventListener('click', function () {
        state.sample = x.id;
        $('sample-tabs').querySelectorAll('.sample-tab').forEach(function (tab, i) {
          tab.setAttribute('aria-selected', String(T().contactSection.samples[i].id === x.id));
        });
        smooth($('chat'), function () { renderChat(T()); });
      });
      return b;
    });
    renderChat(t);
  }

  function renderChat(t) {
    var cs = t.contactSection;
    var current = state.sample || state.pick || cs.samples[0].id;
    var sample = cs.samples.filter(function (x) { return x.id === current; })[0] || cs.samples[0];
    var you = el('div', 'msg msg-you');
    var youAv = el('span', 'msg-avatar', shown(cs.youLabel).charAt(0));
    youAv.setAttribute('aria-hidden', 'true');
    var youBub = el('div', 'msg-bubble');
    youBub.append(el('span', 'msg-name', cs.youLabel), el('p', null, sample.you));
    you.append(youAv, youBub);
    var sang = el('div', 'msg msg-sang');
    var sangBub = el('div', 'msg-bubble');
    sangBub.append(el('span', 'msg-name', cs.sangLabel), el('p', null, sample.sang));
    var sangAv = el('img', 'msg-photo');
    sangAv.src = data.portrait || 'images/profile.webp';
    sangAv.alt = '';
    sang.append(sangBub, sangAv);
    $('chat').replaceChildren(you, sang);
  }

  function renderContact(t) {
    var c = data.contact || {};
    var cs = t.contactSection;
    if (c.zalo) {
      $('send-zalo').href = c.zalo.href;
      $('send-zalo-value').textContent = shown(c.zalo.value);
      $('fab-zalo').href = c.zalo.href;
    }
    if (c.phone) {
      $('send-phone').href = c.phone.href;
      $('send-phone-value').textContent = shown(c.phone.value);
      $('fab-phone').href = c.phone.href;
    }
    if (c.email) {
      $('send-email').href = c.email.href + '?subject=' + encodeURIComponent(shown(cs.emailSubject));
      $('send-email-value').textContent = shown(c.email.value);
      $('fab-mail').href = c.email.href;
    }
    fill('tell-steps', cs.steps || [], function (txt, i) {
      var li = el('li');
      li.append(el('span', 'tell-num', String(i + 1)), el('span', null, txt));
      return li;
    });
    renderSamples(t);
  }

  // Đặt id của các phần và link trong trang theo ngôn ngữ, rồi cập nhật đường link trên thanh địa chỉ.
  function renderLinks() {
    var lang = state.lang;
    var oldHash = decodeURIComponent(location.hash.slice(1));
    var hashKey = null;
    Object.keys(SECTION_IDS).forEach(function (k) {
      var ids = SECTION_IDS[k];
      if (oldHash === ids.vi || oldHash === ids.en) hashKey = k;
      var sec = document.querySelector('[data-section="' + k + '"]');
      if (sec) sec.id = ids[lang];
    });
    document.querySelectorAll('[data-goto]').forEach(function (a) {
      var ids = SECTION_IDS[a.dataset.goto];
      if (ids) a.setAttribute('href', '#' + ids[lang]);
    });
    var url = new URL(location.href);
    if (lang === (data.defaultLang || 'vi')) url.searchParams.delete('lang');
    else url.searchParams.set('lang', lang);
    if (hashKey) url.hash = SECTION_IDS[hashKey][lang];
    if (url.href !== location.href) history.replaceState(null, '', url.href);
    return hashKey;
  }

  function render() {
    var t = T();
    renderStatic(t);
    renderHeroArt(t);
    renderFork(t);
    renderStats(t);
    renderServices(t);
    renderProcess(t);
    renderProjects(t);
    renderAbout(t);
    renderContact(t);
    return renderLinks();
  }

  // ---------- Khởi động ----------

  function setLang(lang) {
    if (!data.languages[lang] || lang === state.lang) return;
    state.lang = lang;
    try { localStorage.setItem(STORE_KEY, lang); } catch (e) { /* chế độ riêng tư */ }
    render();
    // Đổi ngôn ngữ: nội dung mờ đi rồi hiện lại cho mềm, không bị giật chữ
    if (motionOn) {
      document.querySelectorAll('main, footer').forEach(function (n) {
        if (n.animate) n.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
      });
    }
  }

  // ---------- Mở / thu nội dung cho mượt ----------
  // Ghi lại khung trước khi đổi, đổi nội dung, rồi cho chiều cao chạy từ cũ sang mới (mở, thu hoặc đổi nội dung).
  var ZERO_BOX = { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', opacity: 0 };
  function boxOf(el) {
    var cs = getComputedStyle(el);
    return { height: el.getBoundingClientRect().height + 'px', paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginTop: cs.marginTop, opacity: 1 };
  }
  function smooth(el, change, done) {
    if (!motionOn || !el.animate) { change(); if (done) done(); return; }
    var from = el.hidden ? ZERO_BOX : boxOf(el);
    // Bấm tiếp khi đang chạy dở: bắt đầu lại từ đúng chỗ đang dở, dọn hiệu ứng cũ ngay lập tức
    var prev = el._anim;
    if (prev) { el._anim = null; prev.cancel(); prev._cleanup(); }
    change();
    var closing = el.hidden;
    if (closing) {
      if (from === ZERO_BOX) return;
      el.hidden = false; // giữ hiện trong lúc thu lại, xong mới ẩn
    }
    var to = closing ? ZERO_BOX : boxOf(el);
    if (from === ZERO_BOX && to === ZERO_BOX) return;
    el.style.overflow = 'hidden';
    var a = el.animate([from, to], { duration: 450, easing: 'cubic-bezier(.4, 0, .2, 1)' });
    a._cleanup = function () {
      el.style.overflow = '';
      if (closing) el.hidden = true;
    };
    el._anim = a;
    a.onfinish = function () {
      if (el._anim !== a) return;
      el._anim = null;
      a._cleanup();
      if (done) done();
    };
  }

  // ---------- Hiệu ứng khi lướt ----------
  var motionOn = false;
  var REVEAL_ONE = '.sec-services .section-head, #svc-detail, .sec-fork h2, .sec-fork .sub, .sec-process h2, .sec-process .sub, ' +
    '.process-box, .sec-projects h2, .sec-projects .sub, .about-card, .journey-toggle, .contact-head, .compose, .samples, .footer-line';
  var REVEAL_GROUP = '#stats, #service-list, #fork-cards, #project-list';

  function setupMotion() {
    // Safari trên iPhone chỉ bật trạng thái :active khi trang có lắng nghe sự kiện chạm
    document.addEventListener('touchstart', function () {}, { passive: true });
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;
    motionOn = true;
    var items = Array.prototype.slice.call(document.querySelectorAll(REVEAL_ONE));
    document.querySelectorAll(REVEAL_GROUP).forEach(function (g) {
      items = items.concat(Array.prototype.slice.call(g.children));
    });
    var io = new IntersectionObserver(function (entries) {
      // Những thứ cùng lọt vào màn hình một lúc thì hiện so le nhau một chút
      var n = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.animationDelay = Math.min(n, 3) * 60 + 'ms';
        e.target.classList.add('is-in');
        io.unobserve(e.target);
        n++;
      });
    }, { rootMargin: '0px 0px 12% 0px' });
    items.forEach(function (it) { it.setAttribute('data-reveal', ''); io.observe(it); });
    document.documentElement.classList.add('motion');
    var pbox = document.querySelector('.process-box');
    if (pbox) {
      pbox.classList.add('is-offscreen');
      new IntersectionObserver(function (en) { pbox.classList.toggle('is-offscreen', !en[0].isIntersecting); }, { threshold: 0.4 }).observe(pbox);
    }
    setupHeroLive();
    setupCountUp();
  }

  // Ba con số ở dải số liệu chạy từ 0 lên khi lướt tới (mỗi lần dải này vào màn hình)
  function setupCountUp() {
    var band = $('stats');
    if (!band || !window.requestAnimationFrame) return;
    var run = 0;
    function play() {
      var my = ++run;
      band.querySelectorAll('.stat-value').forEach(function (v, i) {
        var m = /^(\D*)(\d+)(.*)$/.exec(v.dataset.final || '');
        if (!m) return;
        var target = parseInt(m[2], 10), start = null, delay = i * 150, dur = 1100;
        v.textContent = m[1] + '0' + m[3];
        function frame(ts) {
          if (my !== run) return;
          if (start === null) start = ts + delay;
          var k = Math.min(1, Math.max(0, (ts - start) / dur));
          var eased = 1 - Math.pow(1 - k, 3);
          v.textContent = m[1] + Math.round(target * eased) + m[3];
          if (k < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
    }
    new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) play();
      else run++; // ra khỏi màn hình: dừng, lần sau vào lại thì chạy lại từ đầu
    }, { threshold: 0.5 }).observe(band);
  }

  function init(json) {
    data = json;
    var saved = null;
    try { saved = localStorage.getItem(STORE_KEY); } catch (e) { /* bỏ qua */ }
    // Ngôn ngữ trên đường link (?lang=vi) được ưu tiên, để link gửi đi mở đúng ngôn ngữ.
    var fromUrl = new URL(location.href).searchParams.get('lang');
    state.lang = data.languages[fromUrl] ? fromUrl : data.languages[saved] ? saved : (data.defaultLang || 'vi');
    if (data.portrait) {
      $('portrait').src = data.portrait;
      document.querySelector('.brand-avatar').src = data.portrait;
      document.querySelector('.compose-avatar').src = data.portrait;
    }
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.dataset.lang); });
    });
    $('journey-toggle').addEventListener('click', function () {
      smooth($('journey-panel'), function () {
        state.journeyOpen = !state.journeyOpen;
        renderAbout(T());
      });
    });
    var hashKey = render();
    setupServiceKeys();
    setupSheet($('svc-sheet'));
    setupSheet($('step-sheet'));
    setupSheet($('fork-sheet'));
    setupSheet($('pj-sheet'));
    setupStepSheet();
    setupMotion();
    // Tới phần liên hệ cuối trang (đã có sẵn các ô Zalo / điện thoại / email) thì ẩn nút nổi để không bị trùng
    var channels = document.getElementById('lien-he');
    if (channels && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        $('fab').classList.toggle('is-away', en[0].isIntersecting);
      }).observe(channels);
    }
    // Hai tin nhắn mẫu chỉ hiện lần lượt khi khung chat đã vào màn hình.
    var chat = $('chat');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting) { chat.classList.add('is-visible'); obs.disconnect(); }
      }, { threshold: 0.3 }).observe(chat);
    } else {
      chat.classList.add('is-visible');
    }
    // Trang mở bằng link có #phần: id chỉ có sau khi dựng, nên cuộn tới đó lúc này.
    if (hashKey) {
      var target = document.querySelector('[data-section="' + hashKey + '"]');
      if (target) target.scrollIntoView();
    }
  }

  // Luôn hỏi lại máy chủ để không dùng nhầm nội dung cũ đã lưu trong trình duyệt.
  fetch('content.json', { cache: 'no-cache' })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(init)
    .catch(function (err) {
      console.error('Không đọc được content.json:', err);
    });
})();
