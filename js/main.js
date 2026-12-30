// Đọc chữ từ content.json và dựng trang. Không dùng thư viện.
(function () {
  'use strict';

  // Tên khóa đổi mỗi khi đổi ngôn ngữ mặc định, để lựa chọn cũ không chặn mặc định mới (hiện là tiếng Việt).
  var STORE_KEY = 'lang-pref';
  // Tên các phần trên đường link (#...) theo từng ngôn ngữ.
  var SECTION_IDS = {
    services: { vi: 'dich-vu', en: 'services' },
    process: { vi: 'cach-lam-viec', en: 'how-i-work' },
    projects: { vi: 'du-an', en: 'projects' },
    about: { vi: 've-minh', en: 'about' },
    contact: { vi: 'lien-he', en: 'contact' }
  };

  // ---------- Màn chào lúc mới vào trang ----------
  // Chạy ngay khi tải script, song song với lúc trang tải nội dung. Rời đi khi đã chạy đủ ~1,7 giây và trang đã sẵn sàng
  // (chậm nhất 3,2 giây); bấm chuột hoặc phím bất kỳ thì rời ngay.
  // Hỏi lại máy chủ mỗi lần để không dùng nhầm nội dung cũ đã lưu trong trình duyệt. Gọi ngay từ đầu để màn chào cũng dùng được.
  var contentReq = fetch('content.json', { cache: 'no-cache' }).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  });

  var intro = (function () {
    var box = document.getElementById('intro');
    var root = document.documentElement;
    var waiting = [], open = false, ready = false, minDone = false, leaving = false;
    function after(cb) { if (open) cb(); else waiting.push(cb); }
    function release() { open = true; waiting.splice(0).forEach(function (f) { f(); }); }
    if (!box || !root.classList.contains('has-intro')) {
      if (box) box.remove();
      open = true;
      return { after: after, ready: function () {} };
    }
    // Tên và câu giới thiệu lấy từ content.json (nav.name, intro.tagline), theo ngôn ngữ sẽ mở, cùng thứ tự ưu tiên với trang:
    // ?lang, lựa chọn đã lưu, ngôn ngữ mặc định. Nội dung về chậm thì tạm hiện tên không dấu, chưa có câu giới thiệu.
    var nameEl = document.getElementById('intro-name'), tagEl = document.getElementById('intro-tag');
    var nav = null;
    function pickNav(json) {
      var lang = new URL(location.href).searchParams.get('lang'), saved = null;
      try { saved = localStorage.getItem(STORE_KEY); } catch (e) { /* bỏ qua */ }
      var L = json.languages[lang] || json.languages[saved] || json.languages[json.defaultLang || 'vi'];
      return L && { name: L.nav && L.nav.name, tagline: L.intro && L.intro.tagline };
    }
    // Tên hiện từng chữ cái, từ mờ nhoè sang rõ, lần lượt từ trái sang phải. Mỗi từ gói riêng để không bị ngắt giữa từ.
    function fillName(text) {
      if (nameEl.firstChild) return;
      var k = 0;
      text.split(' ').forEach(function (w, i) {
        if (i) nameEl.append(' ');
        var word = el('span', 'nw');
        Array.from(w).forEach(function (c) {
          var s = document.createElement('span');
          s.className = 'ch';
          s.textContent = c;
          s.style.setProperty('--i', k++);
          word.appendChild(s);
        });
        nameEl.appendChild(word);
      });
    }
    var gotContent = contentReq.then(function (json) {
      nav = pickNav(json);
      if (nav && !leaving) tagEl.textContent = shown(nav.tagline || '');
    }, function () {});
    function maybeLeave() { if (ready && minDone) leave(); }
    function leave() {
      if (leaving) return;
      leaving = true;
      var fly = box.querySelector('.intro-fly');
      var target = document.querySelector('.brand-avatar');
      var a = fly.getBoundingClientRect(), t = target && target.getBoundingClientRect();
      if (t && t.width && t.bottom > 0 && t.top < innerHeight) {
        var dx = t.left + t.width / 2 - (a.left + a.width / 2), dy = t.top + t.height / 2 - (a.top + a.height / 2);
        fly.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + (t.width / a.width) + ')';
        box.classList.add('is-fly');
      }
      box.classList.add('is-leaving');
      setTimeout(release, 120);
      setTimeout(function () { root.classList.remove('has-intro'); box.remove(); }, 900);
    }
    function go() {
      fillName((nav && shown(nav.name || '')) || 'Phung Tan Sang');
      box.classList.add('is-go');
      setTimeout(function () { minDone = true; maybeLeave(); }, 1700);
      setTimeout(leave, 3200);
    }
    // Chờ font và nội dung (tối đa 500ms) để chữ không đổi kiểu hay đổi chữ giữa lúc đang chạy
    var started = false;
    function start() { if (!started) { started = true; requestAnimationFrame(go); } }
    setTimeout(start, 500);
    var fontReady = document.fonts && document.fonts.load ? document.fonts.load('700 30px "Be Vietnam Pro"').catch(function () {}) : null;
    Promise.all([fontReady, gotContent]).then(start, start);
    box.addEventListener('click', leave);
    addEventListener('keydown', function k() { removeEventListener('keydown', k); leave(); });
    return { after: after, ready: function () { ready = true; maybeLeave(); } };
  })();

  var data = null;
  var state = { lang: 'vi', sample: null, journeyOpen: false, step: 0, svc: null };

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

  // ---------- Dựng từng phần ----------

  function renderStatic(t) {
    document.querySelectorAll('[data-t]').forEach(function (n) { n.textContent = shown(get(t, n.dataset.t)); });
    document.querySelectorAll('[data-aria]').forEach(function (n) { n.setAttribute('aria-label', shown(get(t, n.dataset.aria))); });
    syncTheme();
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

  // Icon nét mảnh một màu (bộ Lucide) cho 3 việc không gắn với sản phẩm cụ thể; chỉ logo Microsoft có màu. Màn chào dùng chung.
  var SERVICE_LINE_ICONS = {
    website: 'assets/icons/line/website.svg',
    system: 'assets/icons/line/system.svg',
    ba: 'assets/icons/line/docs.svg'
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
  // Màn hình lệnh sản xuất của một xưởng (mỗi lệnh chạy qua từng công đoạn), điện thoại duyệt đề xuất mua vật tư,
  // thông báo khi một lệnh xong và file báo cáo Excel tự gửi. Toàn chữ thật, không dùng khối màu thay chữ.
  // Vẽ trên khung cố định 520 x 490 (điện thoại: 400 x 430) rồi thu nhỏ theo chỗ trống, để màn hình nhỏ vẫn giữ đúng bố cục.
  var HERO_START = [1, 2, 0, 3]; // công đoạn đang làm của 4 lệnh lúc mới mở
  var heroLive = null;

  function heroCode(a, n) { return a.codePrefix + String(n).padStart(4, '0'); }
  function heroJobRow(a, job, i) {
    var row = el('div', 'hw-job');
    row.style.setProperty('--i', i);
    var meta = el('span', 'hw-meta');
    meta.append(el('span', 'hw-code', job.code), el('span', 'hw-qty', job.qty));
    var info = el('div', 'hw-info');
    info.append(meta, el('strong', 'hw-name', job.name));
    var steps = el('div', 'hw-steps');
    a.stages.forEach(function () { steps.appendChild(el('i')); });
    var prog = el('div', 'hw-prog');
    prog.append(steps, el('span', 'hw-stage'));
    row.append(info, prog);
    heroPaintJob(a, row, job.stage);
    return row;
  }
  // Công đoạn đã qua màu xanh ngọc, công đoạn đang làm màu cam, xong hết thì ghi "Xong, chờ giao"
  function heroPaintJob(a, row, stage) {
    row.querySelectorAll('.hw-steps i').forEach(function (s, k) {
      s.className = k < stage ? 'is-done' : k === stage ? 'is-now' : '';
    });
    var done = stage >= a.stages.length;
    row.querySelector('.hw-stage').textContent = shown(done ? a.done : a.doing[stage]);
    row.classList.toggle('is-done', done);
  }
  function heroRequest(a, k) {
    var r = a.requests[k % a.requests.length];
    var card = el('div', 'hp-req');
    var act = el('div', 'hp-act');
    act.append(el('span', 'hp-no', a.reject), el('span', 'hp-yes', a.approve));
    var ok = el('div', 'hp-ok');
    ok.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    ok.append(el('span', null, a.approved));
    card.append(el('strong', null, r[0]), el('span', 'hp-sub', r[1]), el('span', 'hp-by', r[2]), act, ok);
    return card;
  }

  function renderHeroArt(t) {
    var a = t.hero.art, box = $('hero-art');
    if (!a || !box) return;
    heroLive = {
      jobs: a.orders.map(function (o, i) { return { code: heroCode(a, 412 + i), name: o[0], qty: o[1], stage: HERO_START[i] }; }),
      next: 416, more: 0, req: 0, turn: 0
    };
    var stage = el('div', 'ha-stage');

    var win = el('div', 'ha-window');
    var top = el('div', 'hw-top');
    top.append(el('span', 'hw-logo', 'ABC'), el('strong', null, a.company));
    var head = el('div', 'hw-head');
    head.append(el('strong', null, a.title), el('span', 'hw-count', a.count));
    var list = el('div', 'hw-jobs');
    list.id = 'hw-jobs';
    heroLive.jobs.forEach(function (job, i) { list.appendChild(heroJobRow(a, job, i)); });
    win.append(top, head, list);

    var phone = el('div', 'ha-phone');
    var ptop = el('div', 'hp-top');
    var badge = el('span', 'hp-badge', String(a.requests.length));
    badge.id = 'hp-badge';
    ptop.append(el('strong', null, a.phoneTitle), badge);
    var stack = el('div', 'hp-stack');
    stack.id = 'hp-stack';
    stack.append(heroRequest(a, 0), heroRequest(a, 1));
    phone.append(el('span', 'hp-notch'), ptop, stack);

    var notice = el('div', 'ha-notice');
    notice.id = 'ha-notice';
    var check = el('span', 'hn-check');
    check.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var nt = el('div');
    var title = el('strong', null, a.notice[0].replace('{code}', heroCode(a, 411)));
    title.id = 'hn-title';
    nt.append(title, el('span', null, a.notice[1]));
    notice.append(check, nt);

    var report = el('div', 'ha-report');
    var xl = brandImg('excel', 28);
    var rt = el('div');
    rt.append(el('strong', null, a.report[0]), el('span', null, a.report[1]));
    if (xl) report.appendChild(xl);
    report.appendChild(rt);

    stage.append(win, phone, notice, report);
    box.replaceChildren(stage);
    fitStage(box);
  }

  // Khung minh họa vẽ cố định rồi thu nhỏ theo chỗ trống: hộp ngoài giữ biến --s, con đầu tiên là khung vẽ.
  var stageRO = window.ResizeObserver ? new ResizeObserver(function (en) { en.forEach(function (e) { fitStage(e.target); }); }) : null;
  function fitStage(box) {
    if (!box) return;
    var stage = box.firstElementChild;
    var w = stage && stage.offsetWidth;
    // Khung chi tiết dự án được phóng to hơn khung vẽ, các khung khác chỉ thu nhỏ
    var max = box.classList.contains('pjd-screen') ? 2 : 1;
    if (w && box.clientWidth) box.style.setProperty('--s', Math.min(max, box.clientWidth / w)); // khung đang ẩn thì đợi lúc hiện
    if (box._watched) return;
    box._watched = true;
    if (stageRO) stageRO.observe(box);
    else window.addEventListener('resize', function () { fitStage(box); });
  }


  // Cho màn hình "sống": cứ vài giây một lệnh sản xuất qua công đoạn tiếp theo; lệnh nào xong thì báo lên và lượt sau
  // nhường chỗ cho lệnh mới. Điện thoại thỉnh thoảng bấm Duyệt một đề xuất rồi chuyển sang đề xuất kế tiếp.
  // Chỉ chạy khi phần đầu trang đang trên màn hình và tab đang mở.
  function setupHeroLive() {
    var box = $('hero-art');
    if (!box || !Element.prototype.animate) return;
    var timer = null, visible = false, tick = 0;
    var EASE = 'cubic-bezier(.2, .7, .2, 1)';
    function stepJobs(a) {
      var L = heroLive, list = $('hw-jobs');
      if (!L || !list) return;
      var i = L.turn++ % L.jobs.length, job = L.jobs[i], row = list.children[i];
      if (!row) return;
      if (job.stage >= a.stages.length) {
        // Lệnh đã xong từ lượt trước: thay bằng lệnh mới, bắt đầu từ công đoạn đầu
        var m = a.more[L.more++ % a.more.length];
        job = L.jobs[i] = { code: heroCode(a, L.next++), name: m[0], qty: m[1], stage: 0 };
        var fresh = heroJobRow(a, job, i);
        fresh.classList.add('is-new');
        list.replaceChild(fresh, row);
        fresh.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: EASE });
        return;
      }
      job.stage++;
      heroPaintJob(a, row, job.stage);
      row.querySelector('.hw-stage').animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' });
      if (job.stage >= a.stages.length) {
        var title = $('hn-title'), n = $('ha-notice');
        if (title) title.textContent = shown(a.notice[0].replace('{code}', job.code));
        if (n) n.animate([{ opacity: 0, transform: 'translateY(-8px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2, .7, .2, 1.2)' });
      }
    }
    function stepPhone(a) {
      var stack = $('hp-stack'), badge = $('hp-badge');
      var card = stack && stack.firstElementChild;
      if (!card || card.classList.contains('is-ok')) return;
      var total = a.requests.length;
      card.querySelector('.hp-yes').animate([{ transform: 'none' }, { transform: 'scale(.9)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      setTimeout(function () {
        card.classList.add('is-ok');
        heroLive.req++;
        if (badge) badge.textContent = String(total - (heroLive.req % total) || total);
      }, 260);
      setTimeout(function () {
        if (!card.isConnected) return;
        card.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-36px)' }], { duration: 360, easing: 'ease-in', fill: 'forwards' })
          .onfinish = function () {
            card.remove();
            var peek = heroRequest(a, heroLive.req + 1);
            stack.appendChild(peek);
            peek.animate([{ opacity: 0 }, { opacity: .5 }], { duration: 400, easing: 'ease-out' });
          };
      }, 1400);
    }
    function step() {
      var a = T().hero.art;
      if (!a || !heroLive) return;
      tick++;
      stepJobs(a);
      if (tick % 3 === 2) setTimeout(function () { stepPhone(a); }, 1200);
    }
    function update() {
      var on = visible && !document.hidden;
      if (on && !timer) timer = setInterval(step, 2600);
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
      text.append(el('span', 'svc-item-title', s.title), el('span', 'svc-item-sum', s.summary));
      b.append(serviceIcon(s, 22), text);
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
  // Các phần nhìn thấy được trong bảng nổi: đi xuống qua các khối chỉ bọc một thứ, lấy tối đa 6 phần con
  function sheetParts(sh) {
    var n = sh.querySelector('.sheet-body');
    while (n && n.children.length === 1) n = n.firstElementChild;
    if (!n) return [];
    var parts = Array.prototype.filter.call(n.children, function (c) { return c.offsetHeight > 0; }).slice(0, 6);
    var foot = sh.querySelector('.pj-next');
    if (foot) parts.push(foot);
    return parts;
  }
  function openSheet(sh, opener) {
    if (!sh || !sh.showModal) return;
    sh._opener = opener || null;
    sh._closing = false;
    if (!sh.open) sh.showModal();
    document.documentElement.classList.add('sheet-open');
    sh.querySelector('.sheet-body').scrollTop = 0;
    if (motionOn && sh.animate) {
      // Bảng trượt lên (điện thoại) hoặc nổi lên giữa màn hình (máy tính), chậm dần khi tới nơi
      if (svcNarrow()) sh.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      else sh.animate([{ opacity: 0, transform: 'translateY(18px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      try { sh.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, pseudoElement: '::backdrop' }); } catch (e) { /* trình duyệt cũ */ }
      // Nội dung bên trong trôi lên lần lượt từng phần, theo sau bảng
      sheetParts(sh).forEach(function (n, i) {
        n.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
          { duration: 480, delay: 90 + i * 55, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' });
      });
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
    var a = svcNarrow()
      ? sh.animate([{ transform: from }, { transform: 'translateY(100%)' }], { duration: 260, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' })
      : sh.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(12px) scale(.985)' }], { duration: 200, easing: 'ease-in', fill: 'forwards' });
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
      if (e.target.closest('.sheet-close') || !svcNarrow()) return;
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
        selectService(state.svc, false); processMode();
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
  // Máy tính: danh sách xổ ra bên trái, laptop bên phải hiện màn hình của dự án đang mở, vài giây tự sang dự án kế tiếp.
  // Máy tính bảng, điện thoại: dự án xổ ra tại chỗ, có laptop riêng bên trong.
  // "Xem chi tiết": hộp giữa màn hình trên máy tính, bảng nổi trượt từ dưới lên trên điện thoại.
  // Màn hình demo vẽ bằng HTML trên khung 760 x 475, thu nhỏ theo chỗ trống, chỉ để minh họa nên ẩn với trình đọc màn hình.
  var pjStackMq = window.matchMedia ? window.matchMedia('(max-width: 1000px)') : null;
  function pjStacked() { return !!(pjStackMq && pjStackMq.matches); }
  function pjItem(id) { return T().projects.items.filter(function (x) { return x.id === id; })[0]; }
  function svgIcon(paths, size) {
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }
  var ARROW_SVG = svgIcon('<path d="M5 12h14M13 6l6 6-6 6"/>', 18);

  function scStage(kind) { return el('div', 'sc-stage sc-' + kind); }

  // Phần mềm quản lý: màn hình Tổng quan (chỉ số chính, doanh thu, dự án sắp đến hạn). Tên công ty và số liệu là mô phỏng.
  function scSystem(pv) {
    var st = scStage('system');
    var side = el('div', 'sx-side');
    var logo = el('div', 'sx-logo');
    logo.append(el('span', 'sx-mark', 'A'), el('strong', null, pv.company));
    side.appendChild(logo);
    pv.nav.forEach(function (n, i) {
      var it = el('div', 'sx-nav' + (i === 0 ? ' is-on' : ''));
      it.append(navIcon(i), el('span', null, n));
      side.appendChild(it);
    });
    var main = el('div', 'sx-main');
    var top = el('div', 'sx-top');
    var search = el('span', 'sx-search');
    search.innerHTML = svgIcon('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>', 10);
    search.appendChild(document.createTextNode(shown(pv.search)));
    var me = el('span', 'sx-me');
    me.innerHTML = svgIcon('<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20.5a2 2 0 004 0"/>', 11);
    me.appendChild(el('b', null, 'QT'));
    top.append(search, me);
    var body = el('div', 'sx-body');
    var head = el('div', 'sc-head');
    var ht = el('div');
    ht.append(el('strong', 'sc-title', pv.title), el('small', null, pv.sub));
    head.append(ht, el('span', 'sc-btn is-primary', pv.button));
    var kpis = el('div', 'sx-kpis');
    pv.kpis.forEach(function (k, i) {
      var c = el('div', 'sx-kpi');
      c.append(el('span', null, k[0]), el('strong', null, k[1]), el('small', i < 2 ? 'is-up' : null, k[2]));
      kpis.appendChild(c);
    });
    var row = el('div', 'sx-row');
    var chart = el('div', 'sx-card');
    chart.appendChild(el('strong', 'sx-card-title', pv.chartTitle));
    var cols = el('div', 'sx-cols');
    pv.chart.forEach(function (c, i) {
      var col = el('span', i === pv.chart.length - 1 ? 'is-on' : null);
      var bar = el('i');
      bar.style.height = c[2] + '%';
      bar.style.setProperty('--d', i * 70 + 'ms');
      col.append(el('b', null, c[1]), bar, el('small', null, c[0]));
      cols.appendChild(col);
    });
    chart.appendChild(cols);
    var due = el('div', 'sx-card');
    due.appendChild(el('strong', 'sx-card-title', pv.listTitle));
    var list = el('div', 'sx-due');
    pv.list.forEach(function (r, i) {
      var it = el('div');
      var line = el('div');
      line.append(el('span', null, r[0]), el('small', null, r[1]));
      var track = el('span', 'pv-prog');
      var bar = el('i');
      bar.style.width = r[2] + '%';
      bar.style.setProperty('--d', i * 70 + 'ms');
      track.appendChild(bar);
      var pr = el('div', 'sx-due-bar');
      pr.append(track, el('b', null, r[2] + '%'));
      it.append(line, pr);
      list.appendChild(it);
    });
    due.appendChild(list);
    row.append(chart, due);
    body.append(head, kpis, row);
    main.append(top, body);
    st.append(side, main);
    return st;
  }

  // Website: đầu trang trắng, phần giới thiệu nền xanh đậm có bản vẽ ống gió, 4 sản phẩm. Tên công ty là mô phỏng.
  // Bản vẽ: một đoạn ống gió chữ nhật vẽ theo hình chiếu trục đo, nét tự vẽ ra khi hiện.
  function isoPt(x, y, z) { return (68 + 0.866 * (x - y)).toFixed(1) + ' ' + (66 + 0.5 * (x + y) - z).toFixed(1); }
  function isoPath(pts, close) { return 'M' + pts.map(function (p) { return isoPt(p[0], p[1], p[2]); }).join('L') + (close ? 'Z' : ''); }
  function scDuct(label) {
    var L = 260, W = 70, H = 56, paths = [];
    paths.push(isoPath([[0, 0, H], [L, 0, H], [L, W, H], [0, W, H]], true));
    paths.push(isoPath([[0, W, H], [0, W, 0], [L, W, 0], [L, W, H]]));
    paths.push(isoPath([[L, 0, H], [L, 0, 0], [L, W, 0]]));
    paths.push(isoPath([[L, 7, H - 7], [L, 7, 7], [L, W - 7, 7], [L, W - 7, H - 7]], true));
    [127, 133].forEach(function (x) { paths.push(isoPath([[x, 0, H], [x, W, H], [x, W, 0]])); });
    var dim = isoPath([[0, W + 20, 0], [L, W + 20, 0]]) + isoPath([[0, W + 14, 0], [0, W + 26, 0]]) + isoPath([[L, W + 14, 0], [L, W + 26, 0]]);
    var s = el('span', 'sw-draw');
    s.innerHTML = '<svg viewBox="0 0 300 250" width="100%" height="100%">' +
      '<g class="sw-lines" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round">' +
      paths.map(function (d) { return '<path pathLength="1" d="' + d + '"/>'; }).join('') + '</g>' +
      '<path class="sw-dim" d="' + dim + '" fill="none" stroke="currentColor" stroke-width=".8"/>' +
      '<text class="sw-dim" x="122" y="236" font-size="10" fill="currentColor"></text></svg>';
    s.querySelector('text').textContent = label;
    return s;
  }
  var SW_ICONS = [
    '<path d="M3 9l6-3h12l-6 3zM3 9v8h12V9M15 17l6-3V6"/>',
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1.6"/><path d="M12 10.4C11 7 12 4.5 15 4M13.6 12.8c3.4.9 5.3 2.7 5 5.8M10.4 12.8c-2.4 2.6-5 3.2-7.4 1.4"/>',
    '<path d="M4 20V11a7 7 0 017-7h9M9 20v-9a2 2 0 012-2h9"/>',
    '<path d="M14 6l4 4M4 20l9-9M15 3l6 6-3 3-6-6z"/>'
  ];
  function swBrand(pv) {
    var b = el('strong', 'sw-brand');
    b.append(el('i', null, 'A'), document.createTextNode(shown(pv.brand)));
    return b;
  }
  function swHero(pv) {
    var hero = el('div', 'sw-hero');
    var tx = el('div', 'sw-hero-text');
    tx.append(el('strong', null, pv.heroTitle), el('span', null, pv.heroText), el('b', 'sw-cta is-big', pv.heroButton));
    hero.append(tx, scDuct('2600 × 1200 × 500'));
    return hero;
  }
  function swProducts(pv) {
    var box = el('div', 'sw-svcs');
    pv.products.forEach(function (x, i) {
      var c = el('div', 'sw-svc');
      c.style.setProperty('--d', i * 80 + 'ms');
      var ic = el('span', 'sw-ico');
      ic.innerHTML = svgIcon(SW_ICONS[i % SW_ICONS.length], 14);
      c.append(ic, el('strong', null, x[0]), el('span', null, x[1]));
      box.appendChild(c);
    });
    return box;
  }
  function scSite(pv) {
    var st = scStage('site');
    var top = el('div', 'sw-top');
    var nav = el('span', 'sw-nav');
    pv.nav.forEach(function (n) { nav.appendChild(el('span', null, n)); });
    top.append(swBrand(pv), nav, el('span', 'sw-cta', pv.cta));
    st.append(top, swHero(pv), swProducts(pv));
    return st;
  }

  // Phần mềm kho offline: thanh bên xanh đậm, 3 màn hình (tổng quan, phiếu nhập xuất, hàng hóa)
  var SK_NAV = [
    '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
    '<path d="M12 3l10 18H2zM12 10v4M12 17.5v.5"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    '<path d="M3 5h18v14H3zM3 10h18M9 10v9"/>'
  ];
  var SK_NAV_OF = [0, 1, 2, 3, 3, 3, 3];
  var SK_SETTINGS = '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>';
  var SK_DB = '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>';
  var SK_KPI = [
    '<path d="M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
    '<path d="M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H3zM3 7l13-4v4M16 13h2"/>',
    '<path d="M2 6h20v12H2z"/><circle cx="12" cy="12" r="3"/>',
    '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    '<path d="M12 3l10 18H2zM12 10v4M12 17.5v.5"/>'
  ];
  function skNavIcon(n) {
    var s = el('span', 'sk-ico');
    s.innerHTML = svgIcon(n === 7 ? SK_SETTINGS : n === 8 ? SK_DB : SK_NAV[SK_NAV_OF[n] || 0], 11);
    return s;
  }
  function skTable(cols, widths) {
    var card = el('div', 'sk-card');
    var tb = el('div', 'sk-table');
    tb.style.gridTemplateColumns = widths;
    cols.forEach(function (c) { tb.appendChild(el('span', 'sc-th', c)); });
    card.appendChild(tb);
    return { card: card, table: tb };
  }
  function skOverview(v, body) {
    body.appendChild(el('div', 'sk-ok', v.ok));
    var kp = el('div', 'sk-kpis');
    v.kpis.forEach(function (k, i) {
      var c = el('div', 'sk-kpi');
      var ic = el('span', 'sk-kico is-' + i);
      ic.innerHTML = svgIcon(SK_KPI[i], 10);
      c.append(ic, el('small', null, k[0]), el('strong', null, k[1]));
      if (shown(k[2])) c.appendChild(el('em', null, k[2]));
      kp.appendChild(c);
    });
    var charts = el('div', 'sk-charts');
    var bars = el('div', 'sk-card');
    bars.appendChild(el('strong', 'sk-card-title', v.stockTitle));
    var list = el('div', 'sk-bars');
    v.stock.forEach(function (s, i) {
      var r = el('div', 'sk-bar');
      var lab = el('div');
      lab.append(el('span', null, s[0]), el('b', null, s[1]));
      var tr = el('span', 'sk-track');
      var b = el('i', 'is-' + i);
      b.style.width = Math.max(2, s[2]) + '%';
      b.style.setProperty('--d', i * 70 + 'ms');
      tr.appendChild(b);
      r.append(lab, tr);
      list.appendChild(r);
    });
    bars.appendChild(list);
    var donut = el('div', 'sk-card');
    donut.appendChild(el('strong', 'sk-card-title', v.donutTitle));
    var wrap = el('div', 'sk-donut-wrap');
    var ring = el('div', 'sk-donut');
    var a = v.split[0][3];
    ring.innerHTML = '<svg viewBox="0 0 42 42" width="100%" height="100%"><circle cx="21" cy="21" r="15.915" fill="none" stroke="#1E3A5F" stroke-width="6.5"/>' +
      '<circle class="sk-arc" cx="21" cy="21" r="15.915" fill="none" stroke="#14B8A6" stroke-width="6.5" stroke-dasharray="' + a + ' ' + (100 - a) + '" stroke-dashoffset="25"/></svg>';
    var mid = el('span', 'sk-donut-c');
    mid.append(el('strong', null, v.donutValue), el('small', null, v.donutUnit));
    ring.appendChild(mid);
    var leg = el('div', 'sk-legend');
    v.split.forEach(function (s, i) {
      var r = el('div');
      r.append(el('i', 'is-' + i), el('span', null, s[0]), el('b', null, s[1]), el('small', null, s[2]));
      leg.appendChild(r);
    });
    wrap.append(ring, leg);
    donut.appendChild(wrap);
    charts.append(bars, donut);
    body.append(kp, charts);
  }
  function skMoves(v, body) {
    var t = skTable(v.cols, '64px 62px 48px minmax(0, 1.15fr) minmax(0, 1.5fr) 44px 74px');
    v.rows.forEach(function (r) {
      var k = el('span', 'sc-td');
      k.appendChild(pvPill(v.kinds[r[2]], r[2] ? 'is-blue' : 'is-green'));
      t.table.append(el('span', 'sc-td sc-strong', r[0]), el('span', 'sc-td', r[1]), k, el('span', 'sc-td', r[3]),
        el('span', 'sc-td', r[4]), el('span', 'sc-td sc-num', r[5]), el('span', 'sc-td sc-num', r[6]));
    });
    body.appendChild(t.card);
  }
  function skItems(v, body) {
    var t = skTable(v.cols, '58px minmax(0, 1.6fr) 56px 56px 78px 84px');
    v.rows.forEach(function (r) {
      var s = el('span', 'sc-td');
      s.appendChild(pvPill(v.ok, 'is-green'));
      t.table.append(el('span', 'sc-td sc-strong', r[0]), el('span', 'sc-td', r[1]), el('span', 'sc-td', r[2]),
        el('span', 'sc-td sc-num sc-strong', r[3]), el('span', 'sc-td sc-num', r[4]), s);
    });
    body.appendChild(t.card);
  }
  function scStock(pv, vi) {
    var v = pv.views[Math.min(vi || 0, pv.views.length - 1)];
    var st = scStage('stock');
    var side = el('div', 'sk-side');
    var app = el('div', 'sk-app');
    var mark = el('span', 'sk-mark');
    mark.innerHTML = svgIcon(SK_KPI[0], 12);
    var at = el('div');
    at.append(el('strong', null, pv.app));
    app.append(mark, at);
    var sample = el('div', 'sk-sample');
    sample.append(el('i'), document.createTextNode(shown(pv.sample)));
    side.append(app, sample, el('span', 'sk-save', pv.save));
    var n = 0;
    pv.groups.forEach(function (g) {
      side.appendChild(el('small', 'sk-group', g[0]));
      g[1].forEach(function (name) {
        var it = el('div', 'sk-nav' + (n === v.nav ? ' is-on' : ''));
        it.append(skNavIcon(n), el('span', null, name));
        side.appendChild(it);
        n++;
      });
    });
    var main = el('div', 'sk-main');
    var head = el('div', 'sk-head');
    var ht = el('div');
    ht.append(el('strong', 'sc-title', v.title), el('small', null, v.sub));
    var btns = el('div', 'sk-btns');
    v.buttons.forEach(function (b) { btns.appendChild(el('span', 'sk-btn' + (b[1] ? ' is-primary' : ''), b[0])); });
    head.append(ht, btns);
    var body = el('div', 'sk-body');
    if (v.type === 'moves') skMoves(v, body);
    else if (v.type === 'items') skItems(v, body);
    else skOverview(v, body);
    main.append(head, body);
    st.append(side, main);
    return st;
  }

  function pjScreen(p, vi) {
    var pv = p.preview;
    if (pv.kind === 'website') return scSite(pv);
    if (pv.kind === 'stock') return scStock(pv, vi);
    return scSystem(pv);
  }
  function pjLaptop() {
    var lt = el('div', 'laptop');
    var lid = el('div', 'lt-lid');
    lid.append(el('i', 'lt-cam'), el('div', 'lt-screen'), el('span', 'lt-peek'));
    lt.append(lid, el('div', 'lt-base'));
    return lt;
  }
  // Vẽ màn hình của dự án vào một laptop (hoặc khung màn hình), animate: mờ dần rồi hiện màn hình mới
  function pjPaint(scr, p, vi, animate) {
    var swap = function () { scr.replaceChildren(pjScreen(p, vi)); fitStage(scr); };
    var old = scr.firstElementChild;
    if (animate && motionOn && old && old.animate) {
      old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-in', fill: 'forwards' }).onfinish = function () {
        swap();
        scr.firstElementChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
      };
    } else {
      swap();
    }
  }
  // Website có thêm bản điện thoại: đặt chồng lên góc phải dưới, nội dung tự cuộn lên xuống như đang lướt
  function scPhone(pv) {
    var st = el('div', 'sc-phone');
    var scr = el('div', 'sp-screen');
    var inner = el('div', 'sp-scroll');
    var top = el('div', 'sp-top');
    var menu = el('span', 'sp-menu');
    menu.append(el('i'), el('i'), el('i'));
    top.append(swBrand(pv), menu);
    inner.append(top, swHero(pv), swProducts(pv));
    scr.appendChild(inner);
    st.append(el('span', 'sp-notch'), scr);
    return st;
  }
  function pjPhone(host, p) {
    var old = host.querySelector(':scope > .pj-phone');
    if (old) old.remove();
    if (!p || p.preview.kind !== 'website') return;
    var box = el('div', 'pj-phone');
    box.setAttribute('aria-hidden', 'true');
    box.appendChild(scPhone(p.preview));
    host.appendChild(box);
    fitStage(box);
  }
  function pjScreenIn(host) {
    if (!host.firstElementChild) host.appendChild(pjLaptop());
    // Nhãn "Xem chi tiết" hiện giữa màn hình khi rê chuột lên laptop
    var peek = host.querySelector('.lt-peek');
    peek.textContent = shown(T().projects.open);
    peek.insertAdjacentHTML('beforeend', ARROW_SVG);
    return host.querySelector('.lt-screen');
  }

  function renderProjects(t) {
    var P = t.projects;
    var ids = P.items.map(function (x) { return x.id; });
    if (state.pjActive === undefined || (state.pjActive !== null && ids.indexOf(state.pjActive) < 0)) state.pjActive = ids[0];
    fill('project-list', P.items, function (p) {
      var it = el('div', 'pj-item');
      it.dataset.id = p.id;
      var head = el('button', 'pj-head');
      head.type = 'button';
      head.id = 'pj-h-' + p.id;
      head.setAttribute('aria-controls', 'pj-b-' + p.id);
      var chev = el('span', 'pj-chev');
      chev.innerHTML = svgIcon('<path d="M6 9l6 6 6-6"/>', 20);
      head.append(el('span', 'pj-name', p.title), chev);
      head.addEventListener('click', function () { pjSelect(p.id); });
      var body = el('div', 'pj-body');
      body.id = 'pj-b-' + p.id;
      body.setAttribute('role', 'region');
      body.setAttribute('aria-labelledby', head.id);
      var inner = el('div', 'pj-body-in');
      var kv = el('dl', 'pj-kv');
      (p.facts || []).forEach(function (f) {
        var r = el('div');
        r.append(el('dt', null, f[0]), el('dd', null, f[1]));
        kv.appendChild(r);
      });
      var slot = el('div', 'pj-slot');
      slot.setAttribute('aria-hidden', 'true');
      var more = el('button', 'pj-more');
      more.type = 'button';
      more.setAttribute('aria-haspopup', 'dialog');
      more.appendChild(el('span', null, P.open));
      more.insertAdjacentHTML('beforeend', ARROW_SVG);
      more.addEventListener('click', function () { pjOpen(p.id, more); });
      var meta = el('div', 'pj-meta');
      meta.append(el('p', 'pj-sum', p.summary), kv);
      inner.append(meta, slot, more);
      // Bấm vào mô tả, các dòng thông tin hoặc laptop của dự án đang mở để xem chi tiết (nút "Xem chi tiết" chỉ hiện khi dùng bàn phím)
      inner.addEventListener('click', function (e) {
        if (e.target.closest('.pj-more') || String(window.getSelection && window.getSelection())) return;
        pjOpen(p.id, head);
      });
      body.appendChild(inner);
      it.append(el('i', 'pj-bar'), head, body);
      return it;
    });
    pjSetActive(state.pjActive, false);
    pjEqualize();
    if ($('pj-sheet').open) pjFillSheet();
  }

  function pjSetActive(id, animate) {
    if (!pjStacked() && !id) id = T().projects.items[0].id;
    state.pjActive = id;
    var stacked = pjStacked();
    document.querySelectorAll('.pj-item').forEach(function (it) {
      var on = it.dataset.id === id;
      it.classList.toggle('is-on', on);
      it.querySelector('.pj-head').setAttribute('aria-expanded', String(on));
      if (on && stacked) {
        var slot = it.querySelector('.pj-slot');
        pjPaint(pjScreenIn(slot), pjItem(id), 0, false);
        pjPhone(slot, pjItem(id));
      }
    });
    if (!stacked && id) {
      pjPaint(pjScreenIn($('pj-device')), pjItem(id), 0, animate);
      pjPhone($('pj-device'), pjItem(id));
    }
  }
  // Phần chữ của các dự án cao bằng nhau: tự chuyển dự án không làm cả khối đổi chiều cao, trang bên dưới không bị giật
  function pjEqualize() {
    var metas = document.querySelectorAll('.pj-meta'), h = 0;
    metas.forEach(function (m) { m.style.minHeight = ''; });
    metas.forEach(function (m) { h = Math.max(h, m.offsetHeight); });
    metas.forEach(function (m) { m.style.minHeight = h + 'px'; });
  }
  function pjSelect(id) {
    if (pjStacked()) {
      var next = state.pjActive === id ? null : id;
      pjSetActive(next, false);
      if (next) pjKeepInView(id);
      return;
    }
    if (state.pjActive === id) { pjRestartBar(); return; }
    pjSetActive(id, true);
  }
  // Dự án vừa xổ ra bị đẩy lên khỏi màn hình (do dự án phía trên thu lại): cuộn tới tiêu đề của nó
  function pjKeepInView(id) {
    setTimeout(function () {
      var h = $('pj-h-' + id);
      if (!h) return;
      // Cuộn lên thì thanh menu sẽ hiện lại, nên chừa chỗ cho nó
      var top = h.getBoundingClientRect().top, off = headerHeight() + 16;
      if (top < off) window.scrollTo({ top: window.scrollY + top - off, behavior: motionOn ? 'smooth' : 'auto' });
    }, 420);
  }
  function pjRestartBar() {
    var b = document.querySelector('.pj-item.is-on .pj-bar');
    if (!b) return;
    b.style.animation = 'none';
    void b.offsetWidth;
    b.style.animation = '';
  }

  // Tự chuyển dự án (máy tính và điện thoại): thanh chạy trên đường kẻ của dự án đang mở (CSS lo thời gian), chạy hết thì sang dự án kế.
  // Tạm dừng khi khung ra khỏi màn hình, khi rê chuột lên laptop, khi đang dùng bàn phím trong danh sách hoặc đang mở chi tiết.
  function setupProjects() {
    var layout = $('pj-layout'), device = $('pj-device');
    $('project-list').addEventListener('animationend', function (e) {
      if (e.animationName !== 'pj-fill' || !state.pjActive) return;
      var ids = T().projects.items.map(function (x) { return x.id; });
      pjSetActive(ids[(ids.indexOf(state.pjActive) + 1) % ids.length], true);
    });
    $('project-list').addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var heads = Array.prototype.slice.call(document.querySelectorAll('.pj-head'));
      var i = heads.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      heads[(i + (e.key === 'ArrowDown' ? 1 : heads.length - 1)) % heads.length].focus();
    });
    if ('IntersectionObserver' in window) {
      layout.classList.add('is-offscreen');
      new IntersectionObserver(function (en) { layout.classList.toggle('is-offscreen', !en[0].isIntersecting); }, { threshold: 0.35 }).observe(layout);
    }
    device.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') layout.classList.add('is-paused'); });
    device.addEventListener('pointerleave', function () { layout.classList.remove('is-paused'); });
    // Bấm vào laptop cũng mở chi tiết (nút "Xem chi tiết" vẫn là cách chính, dùng được bằng bàn phím)
    device.addEventListener('click', function () {
      var it = document.querySelector('.pj-item.is-on');
      if (it) pjOpen(it.dataset.id, it.querySelector('.pj-head'));
    });
    $('pj-next').addEventListener('click', pjNext);
    var eqTimer = null;
    window.addEventListener('resize', function () { clearTimeout(eqTimer); eqTimer = setTimeout(pjEqualize, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(pjEqualize);
    if (pjStackMq) {
      var onChange = function () { pjSetActive(state.pjActive, false); pjEqualize(); };
      if (pjStackMq.addEventListener) pjStackMq.addEventListener('change', onChange);
      else if (pjStackMq.addListener) pjStackMq.addListener(onChange);
    }
  }

  // ---------- Chi tiết dự án ----------
  function pjFillSheet() {
    var P = T().projects;
    var p = pjItem(state.pjOpen) || P.items[0];
    $('pj-sheet-title').textContent = shown(p.fullTitle || p.title);
    var box = el('div', 'pjd');
    var views = p.preview.views || [];
    var scr = el('div', 'pjd-screen');
    scr.setAttribute('aria-hidden', 'true');
    if (views.length > 1) {
      var tabs = el('div', 'pjd-tabs');
      tabs.setAttribute('role', 'group');
      tabs.setAttribute('aria-label', shown(p.title));
      views.forEach(function (v, i) {
        var b = el('button', 'pjd-tab', v.tab);
        b.type = 'button';
        b.setAttribute('aria-pressed', String(i === (state.pjView || 0)));
        b.addEventListener('click', function () {
          if ((state.pjView || 0) === i) return;
          state.pjView = i;
          tabs.querySelectorAll('.pjd-tab').forEach(function (x, k) { x.setAttribute('aria-pressed', String(k === i)); });
          pjPaint(scr, p, i, true);
        });
        tabs.appendChild(b);
      });
      box.appendChild(tabs);
    }
    var shot = el('div', 'pjd-shot');
    shot.appendChild(scr);
    box.appendChild(shot);
    var grid = el('div', 'pjd-grid');
    var main = el('div', 'pjd-main');
    var ol = el('ol', 'pjd-steps');
    (p.steps || []).forEach(function (s) { ol.appendChild(el('li', null, s)); });
    main.append(el('h4', null, P.goalLabel), el('p', null, p.goal), el('h4', null, P.needLabel), el('p', null, p.need),
      el('h4', null, P.stepsLabel), ol);
    var facts = el('dl', 'pjd-facts');
    (p.details || []).forEach(function (f) {
      var r = el('div');
      r.append(el('dt', null, f[0]), el('dd', null, f[1]));
      facts.appendChild(r);
    });
    grid.append(main, facts);
    var fit = el('div', 'pjd-fit');
    var fits = el('dl', 'pjd-fits');
    (p.fits || []).forEach(function (f) {
      var r = el('div');
      r.append(el('dt', null, f[0]), el('dd', null, f[1]));
      fits.appendChild(r);
    });
    fit.append(el('h4', null, P.fitLabel), fits);
    box.append(grid, fit);
    $('pj-sheet-body').replaceChildren(box);
    pjPaint(scr, p, state.pjView || 0, false);
    pjPhone(shot, p);
    var items = P.items;
    var nx = items[(items.indexOf(p) + 1) % items.length];
    $('pj-next-label').textContent = shown(P.next);
    $('pj-next-title').textContent = shown(nx.title);
  }
  function pjOpen(id, opener) {
    state.pjOpen = id;
    state.pjView = 0;
    pjFillSheet();
    openSheet($('pj-sheet'), opener);
  }
  function pjNext() {
    var ids = T().projects.items.map(function (x) { return x.id; });
    state.pjOpen = ids[(ids.indexOf(state.pjOpen) + 1) % ids.length];
    state.pjView = 0;
    var body = $('pj-sheet-body');
    var cur = body.firstElementChild;
    var done = function () {
      pjFillSheet();
      body.scrollTop = 0;
      if (motionOn && body.firstElementChild.animate) {
        body.firstElementChild.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2, .7, .2, 1)' });
        $('pj-sheet-title').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
      }
    };
    if (motionOn && cur && cur.animate) {
      cur.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-in', fill: 'forwards' }).onfinish = done;
    } else {
      done();
    }
  }

  function renderAbout(t) {
    var ab = t.about;
    fill('about-chips', ab.chips || [], function (c) {
      var li = el('li');
      li.append(el('span', 'chip-k', c[0]), el('span', 'chip-v', c[1]));
      return li;
    });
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
    var current = state.sample || cs.samples[0].id;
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
    var current = state.sample || cs.samples[0].id;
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
    // Số liệu vừa dựng lại: đang trong màn hình thì đứng sẵn ở số cuối, không lăn lại
    var band = $('stats');
    if (band && motionOn) {
      band.classList.remove('is-counting');
      prepCountUp();
      void band.offsetWidth;
      if (statsSeen) {
        band.classList.add('no-roll');
        band.classList.add('is-counting');
        void band.offsetWidth;
        band.classList.remove('no-roll');
      }
    }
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
  var REVEAL_ONE = '.sec-services .section-head, #svc-detail, .sec-process h2, .sec-process .sub, ' +
    '.process-box, .sec-projects h2, .sec-projects .sub, #pj-device, .about-card, .journey-toggle, .contact-head, .compose, .samples, .footer-line';
  var REVEAL_GROUP = '#service-list, #project-list'; // dải số liệu không trôi lên: số đã có hiệu ứng lăn riêng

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

  // Ba con số ở dải số liệu lăn từ 0 lên như đồng hồ số khi lướt tới (mỗi lần dải này vào màn hình).
  // Cả cột số trượt bằng transform nên chạy êm, không nhảy từng nấc và không làm xô chữ bên cạnh.
  var statsSeen = false, heroIn = false;
  function prepCountUp() {
    var band = $('stats');
    if (!band || !motionOn) return;
    band.querySelectorAll('.stat-value').forEach(function (v, i) {
      var m = /^(\D*)(\d+)(.*)$/.exec(v.dataset.final || '');
      if (!m || v.querySelector('.roll')) return;
      var n = parseInt(m[2], 10);
      if (n > 60) return;
      var strip = el('span', 'roll-strip');
      for (var d = 0; d <= n; d++) strip.appendChild(el('span', null, String(d)));
      strip.style.setProperty('--to', -n * 1.1 + 'em');
      strip.style.setProperty('--d', i * 120 + 'ms');
      var roll = el('span', 'roll');
      roll.appendChild(strip);
      var look = el('span', null);
      look.setAttribute('aria-hidden', 'true');
      look.append(m[1], roll, m[3]);
      v.textContent = '';
      v.append(el('span', 'sr-only', v.dataset.final), look);
    });
  }
  function setupCountUp() {
    var band = $('stats');
    if (!band) return;
    prepCountUp();
    void band.offsetWidth; // để lần thêm lớp đầu tiên có hiệu ứng chạy
    new IntersectionObserver(function (en) {
      statsSeen = en[0].isIntersecting;
      // Ra khỏi màn hình: về 0 ngay (không có hiệu ứng), lần sau vào lại thì lăn lại từ đầu.
      // Lúc mở trang thì chờ phần đầu trang hiện ra đã (xem startHero).
      if (heroIn) band.classList.toggle('is-counting', statsSeen);
    }, { threshold: 0.5 }).observe(band);
  }

  // ---------- Bấm link trong trang: cuộn êm tới phần cần đến ----------
  // Tự cuộn theo đường cong chậm - nhanh - chậm, thời gian theo quãng đường.
  // Cuộn sẵn của trình duyệt trên điện thoại thường vọt một phát rồi khựng lại.
  var glide = null;
  function glideTo(target) {
    var root = document.documentElement;
    // Dừng ngay dưới thanh menu (thanh menu đứng yên suốt lúc cuộn, không vụt lên vụt xuống)
    function dest() {
      var y = target ? target.getBoundingClientRect().top + window.scrollY - headerHeight() : 0;
      return Math.max(0, Math.min(root.scrollHeight - window.innerHeight, y));
    }
    if (glide) glide();
    var from = window.scrollY, dist = dest() - from;
    var hd = document.querySelector('.site-header');
    if (hd) hd.classList.remove('is-hidden');
    root.style.scrollBehavior = 'auto';
    if (!motionOn || Math.abs(dist) < 2) { window.scrollTo(0, from + dist); root.style.scrollBehavior = ''; return; }
    var dur = Math.min(950, Math.max(500, Math.abs(dist) * 0.4)), start = null, raf = 0;
    var stops = ['wheel', 'touchstart', 'keydown'];
    function stop() {
      cancelAnimationFrame(raf);
      root.style.scrollBehavior = '';
      stops.forEach(function (t) { window.removeEventListener(t, stop); });
      glide = null;
    }
    // Người dùng tự cuộn hoặc chạm vào trang thì nhường lại ngay
    stops.forEach(function (t) { window.addEventListener(t, stop, { passive: true }); });
    glide = stop;
    function step(ts) {
      if (start === null) start = ts;
      var k = Math.min(1, (ts - start) / dur);
      var e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      window.scrollTo(0, from + (dest() - from) * e); // tính lại đích mỗi khung, phòng trang đổi chiều cao
      if (k < 1) raf = requestAnimationFrame(step); else stop();
    }
    raf = requestAnimationFrame(step);
  }
  // ---------- Thanh menu: lướt xuống thì ẩn, lướt lên thì hiện; nút lên đầu trang ----------
  function headerHeight() {
    var hd = document.querySelector('.site-header');
    return hd ? hd.offsetHeight : 0;
  }
  function setupHeader() {
    var hd = document.querySelector('.site-header'), up = $('to-top');
    var root = document.documentElement, lastY = window.scrollY, ticking = false;
    function update() {
      ticking = false;
      var y = Math.max(0, window.scrollY), dy = y - lastY;
      if (root.classList.contains('sheet-open')) { lastY = y; return; }
      if (glide) { hd.classList.remove('is-hidden'); lastY = y; } // đang tự cuộn tới một phần: thanh menu đứng yên
      else if (y < headerHeight() + 8) hd.classList.remove('is-hidden');
      else if (dy > 8 && !kbInHeader()) hd.classList.add('is-hidden');
      else if (dy < -8 && !glide) hd.classList.remove('is-hidden');
      // Rung nhẹ vài pixel thì cộng dồn, chưa tính là đổi hướng
      if (Math.abs(dy) > 8 || y < 8) lastY = y;
      hd.classList.toggle('is-stuck', y > 4);
      up.classList.toggle('is-on', y > window.innerHeight * 1.2);
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    function kbInHeader() {
      try { return !!hd.querySelector(':focus-visible'); } catch (err) { return false; }
    }
    // Dùng bàn phím đi vào menu thì menu hiện ra
    hd.addEventListener('focusin', function () { hd.classList.remove('is-hidden'); });
    up.addEventListener('click', function (e) {
      if (location.hash) history.pushState(null, '', location.pathname + location.search);
      glideTo(null);
      if (e.detail === 0) document.querySelector('.brand').focus({ preventScroll: true });
    });
    update();
  }
  function setupGlide() {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var hash = a.getAttribute('href');
      var id = decodeURIComponent(hash.slice(1));
      var target = id === 'top' ? null : document.getElementById(id);
      if (id !== 'top' && !target) return;
      e.preventDefault();
      // Về đầu trang: bỏ luôn phần #… trên đường link cho gọn
      var url = target ? hash : location.pathname + location.search;
      if (location.hash !== (target ? hash : '')) history.pushState(null, '', url);
      glideTo(target);
      // Dùng bàn phím (Enter): chuyển luôn chỗ đang đứng sang phần vừa tới
      if (e.detail === 0 && target) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  }

  // ---------- Mở trang: dựng xong, có font rồi mới hiện, để chữ không nhảy ----------
  function whenFontsReady(cb) {
    var called = false;
    function go() { if (!called) { called = true; cb(); } }
    setTimeout(go, 700); // mạng chậm thì không chờ quá lâu
    if (document.fonts && document.fonts.load) {
      Promise.all(['400', '600', '700'].map(function (w) { return document.fonts.load(w + ' 16px "Be Vietnam Pro"'); }))
        .then(go, go);
    } else go();
  }
  // Phần đầu trang hiện sẵn; màn chào vừa rời đi thì số liệu lăn ngay, không để số 0 đứng chờ
  function startHero() {
    heroIn = true;
    document.documentElement.classList.add('hero-in');
    var band = $('stats');
    if (band) band.classList.toggle('is-counting', statsSeen);
  }
  // Giao diện sáng / tối: mặc định luôn sáng (đặt sẵn trong <head>), tắt đèn thì đổi sang tối và nhớ cho lần sau.
  var THEME_KEY = 'theme-pref';
  var syncTheme = function () {};
  function setupTheme() {
    var btn = $('theme-btn'), root = document.documentElement;
    if (!btn) return;
    // Nhãn nút theo trạng thái đèn: đang tối thì "Bật đèn", đang sáng thì "Tắt đèn"
    function sync() {
      var ui = data && T().ui, label = ui && (root.getAttribute('data-theme') === 'dark' ? ui.lightOn : ui.lightOff);
      if (label) { btn.setAttribute('aria-label', shown(label)); btn.title = shown(label); }
    }
    syncTheme = sync;
    function apply(theme, save) {
      root.setAttribute('data-theme', theme);
      // Thanh địa chỉ trên điện thoại đổi màu theo nền trang
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', theme === 'dark' ? '#131417' : '#FFFFFF');
      sync();
      if (save) { try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* bỏ qua */ } }
    }
    // Đổi giao diện: cả trang chuyển từ từ sang màu mới trong một lượt (ảnh trang cũ mờ dần, trang mới hiện dần).
    // Trình duyệt chưa hỗ trợ thì đổi ngay như bật công tắc, không chuyển màu lẻ tẻ từng phần.
    function reveal(theme) {
      if (!motionOn || !document.startViewTransition) { apply(theme, true); return; }
      root.classList.add('theme-switching');
      var vt = document.startViewTransition(function () { apply(theme, true); });
      var done = function () { root.classList.remove('theme-switching'); };
      vt.finished.then(done, done);
    }
    var busy = false;
    btn.addEventListener('click', function () {
      if (busy) return;
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (!motionOn) { apply(next, true); return; }
      // Giật dây đèn: dây kéo xuống, đúng lúc kéo hết thì đèn bật / tắt
      busy = true;
      btn.classList.remove('is-pull'); void btn.offsetWidth; btn.classList.add('is-pull');
      setTimeout(function () { reveal(next); }, 230);
      setTimeout(function () { busy = false; }, 760);
    });
    btn.addEventListener('animationend', function (e) { if (e.target.classList.contains('lamp-body')) btn.classList.remove('is-pull'); });
    sync();
  }
  function showPage() {
    document.documentElement.classList.remove('is-loading');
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
    setupSheet($('pj-sheet'));
    setupProjects();
    setupStepSheet();
    setupGlide();
    setupHeader();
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
    // Trang còn ẩn nên nhảy thẳng tới, không cuộn.
    if (hashKey) {
      var target = document.querySelector('[data-section="' + hashKey + '"]');
      if (target) {
        document.documentElement.style.scrollBehavior = 'auto';
        target.scrollIntoView();
        document.documentElement.style.scrollBehavior = '';
      }
    }
    setupTheme();
    // Có font rồi mới hiện trang và bắt đầu các hiệu ứng, cùng một khung hình
    whenFontsReady(function () {
      requestAnimationFrame(function () {
        setupMotion();
        showPage();
        intro.ready();
        // Khung hình đầu tiên phải vẽ cả trang nên nặng: đợi vẽ xong, máy rảnh rồi mới cho phần đầu trang chạy hiệu ứng.
        // Có màn chào thì phần đầu trang chạy lúc màn chào bắt đầu rời đi.
        if (motionOn) intro.after(startHero);
      });
    });
  }

  contentReq
    .then(init)
    .catch(function (err) {
      console.error('Không đọc được content.json:', err);
      showPage();
      intro.ready();
    });
})();
