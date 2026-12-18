// Đọc chữ từ content.json và dựng trang. Không dùng thư viện.
(function () {
  'use strict';

  // Tên khóa đổi mỗi khi đổi ngôn ngữ mặc định, để lựa chọn cũ không chặn mặc định mới (hiện là tiếng Việt).
  var STORE_KEY = 'lang-pref';
  // Vị trí "trước" (left, top, góc xoay) và "sau" (top) của 4 mảnh thẻ trong khung "Trước và sau".
  // Khung "Trước và sau": vị trí (left, top, góc xoay) lúc lộn xộn và top lúc đã xếp.
  var BEFORE = [['0%', '14px', -5], ['42%', '92px', 5], ['4%', '178px', 3], ['38%', '262px', -4]];
  var AFTER_TOP = [8, 92, 176, 260];
  var BA_ICONS = {
    before: ['notebook', 'table', 'chat', 'mail'],
    after: ['receipt', 'settings', 'box', 'chart']
  };

  // Hình minh họa cho hai thẻ ở phần "Bạn đang ở phía nào?".
  var INK = '#2E2E2C', HONEY = '#E3C77E', CARD = '#FFFEFA', SOFT = '#F2ECDF', SAND = '#EFE4CA', RED = '#E5533D', CORAL = '#F0A99B';
  var S = 'stroke="' + INK + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  var ART = {
    // Giấy tờ, bảng tính có ô lệch, đồng hồ và tin nhắn chưa đọc: đang rối
    stress:
      '<svg viewBox="0 0 120 96" width="120" height="96">' +
        '<ellipse cx="62" cy="88" rx="40" ry="4.5" fill="' + SAND + '"/>' +
        '<g transform="rotate(-12 32 42)">' +
          '<rect x="14" y="18" width="36" height="48" rx="3" fill="' + CARD + '" ' + S + '/>' +
          '<path d="M20 30h22M20 37h18M20 44h22M20 51h14" fill="none" ' + S + ' opacity=".55"/>' +
        '</g>' +
        '<g transform="rotate(6 62 52)">' +
          '<rect x="38" y="26" width="50" height="52" rx="3" fill="' + CARD + '" ' + S + '/>' +
          '<path d="M38.8 26.8h48.4v8.4H38.8z" fill="' + HONEY + '"/>' +
          '<path d="M38 35h50M38 46h50M38 57h50M38 68h50M55 35v43M71 35v43" fill="none" ' + S + ' opacity=".55"/>' +
          '<rect x="56" y="47" width="14" height="9" fill="' + CORAL + '"/>' +
        '</g>' +
        '<circle cx="24" cy="72" r="11" fill="' + CARD + '" ' + S + '/>' +
        '<path d="M24 65v7l5 3" fill="none" ' + S + '/>' +
        '<path d="M70 6h22a9 9 0 0 1 0 18H82l-6 5v-5h-6a9 9 0 0 1 0-18z" fill="' + INK + '"/>' +
        '<circle cx="73" cy="15" r="1.8" fill="' + CARD + '"/><circle cx="81" cy="15" r="1.8" fill="' + CARD + '"/><circle cx="89" cy="15" r="1.8" fill="' + CARD + '"/>' +
        '<circle cx="99" cy="6" r="5" fill="' + RED + '" stroke="' + CARD + '" stroke-width="1.5"/>' +
        '<path d="M99 3.5v3" stroke="' + CARD + '" stroke-width="1.5" stroke-linecap="round"/><circle cx="99" cy="8.6" r=".8" fill="' + CARD + '"/>' +
      '</svg>',
    // Bìa kẹp có danh sách đã tick và biểu đồ đi lên: có kế hoạch
    plan:
      '<svg viewBox="0 0 120 96" width="120" height="96">' +
        '<ellipse cx="62" cy="88" rx="40" ry="4.5" fill="' + SAND + '"/>' +
        '<rect x="18" y="14" width="46" height="68" rx="4" fill="' + CARD + '" ' + S + '/>' +
        '<rect x="31" y="9" width="20" height="10" rx="2.5" fill="' + HONEY + '" ' + S + '/>' +
        '<rect x="25" y="29" width="8" height="8" rx="1.5" fill="' + CARD + '" ' + S + '/><path d="M26.5 33l2 2 3.5-4" fill="none" stroke="' + '#8E6A14' + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="25" y="44" width="8" height="8" rx="1.5" fill="' + CARD + '" ' + S + '/><path d="M26.5 48l2 2 3.5-4" fill="none" stroke="' + '#8E6A14' + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="25" y="59" width="8" height="8" rx="1.5" fill="' + CARD + '" ' + S + '/>' +
        '<path d="M39 33h18M39 48h18M39 63h14" fill="none" ' + S + '/>' +
        '<rect x="70" y="36" width="34" height="46" rx="4" fill="' + INK + '"/>' +
        '<rect x="76" y="64" width="5" height="12" rx="1" fill="' + HONEY + '"/>' +
        '<rect x="84.5" y="58" width="5" height="18" rx="1" fill="' + HONEY + '"/>' +
        '<rect x="93" y="50" width="5" height="26" rx="1" fill="' + HONEY + '"/>' +
        '<path d="M76 56l8-7 5 3 9-9" fill="none" stroke="' + HONEY + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M93 43h5v5" fill="none" stroke="' + HONEY + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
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
  var state = { lang: 'vi', pick: null, after: false, sample: null };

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
        state.pick = o.id;
        renderFork(T());
        renderServices(T());
        renderSamples(T());
      });
      return b;
    });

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

  function renderBeforeAfter(t) {
    var ba = t.beforeAfter;
    var frame = $('ba-frame');
    var chips = frame.querySelectorAll('.chip');
    if (!chips.length) {
      for (var i = 0; i < 4; i++) {
        var c = el('div', 'chip');
        var ico = el('span', 'chip-ico');
        var img = el('img');
        img.alt = '';
        img.width = 20;
        img.height = 20;
        ico.appendChild(img);
        var body = el('span', 'chip-body');
        body.append(el('span', 'chip-title'), el('span', 'chip-sub'));
        c.append(ico, body, el('span', 'chip-num', String(i + 1)));
        frame.appendChild(c);
      }
      chips = frame.querySelectorAll('.chip');
    }
    frame.classList.toggle('is-after', state.after);
    frame.setAttribute('aria-label', shown(state.after ? ba.tabAfter : ba.tabBefore));
    chips.forEach(function (c, i) {
      c.querySelector('img').src = 'assets/icons/ba/' + (state.after ? BA_ICONS.after[i] : BA_ICONS.before[i]) + '.svg';
      c.querySelector('.chip-title').textContent = shown(state.after ? ba.after[i] : ba.before[i]);
      c.querySelector('.chip-sub').textContent = shown((ba.afterSub || [])[i]);
      c.style.left = state.after ? '4%' : BEFORE[i][0];
      c.style.top = state.after ? AFTER_TOP[i] + 'px' : BEFORE[i][1];
      c.style.transform = 'rotate(' + (state.after ? 0 : BEFORE[i][2]) + 'deg)';
    });
    document.querySelectorAll('.ba-tab').forEach(function (b) {
      b.setAttribute('aria-pressed', String((b.dataset.ba === 'after') === state.after));
    });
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

  function renderServices(t) {
    var o = pickedOption(t);
    var picked = o ? o.suggestedPath.map(function (s) { return s.service; }) : [];
    fill('service-list', t.services.items, function (s) {
      var row = el('div', 'svc-row');
      if (picked.indexOf(s.id) !== -1) row.classList.add('is-suggested');
      var icon = el('div', 'svc-icon');
      var brand = SERVICE_BRAND_ICON[s.id] && brandImg(SERVICE_BRAND_ICON[s.id], 30);
      if (brand) icon.appendChild(brand);
      else if (SERVICE_LINE_ICONS[s.id]) {
        var li = el('img', 'line-ico');
        li.src = SERVICE_LINE_ICONS[s.id];
        li.alt = '';
        li.width = 28;
        li.height = 28;
        icon.appendChild(li);
      }
      var main = el('div', 'svc-main');
      main.append(el('h3', null, s.title), el('p', 'svc-text', s.summary), el('p', 'svc-fit', s.fit));
      if (s.tools && s.tools.length) {
        var tools = el('ul', 'svc-tools');
        s.tools.forEach(function (k) {
          var b = (data.brandIcons || {})[k];
          if (!b) return;
          var li = el('li', 'tool');
          var img = brandImg(k, 18);
          if (img) li.appendChild(img);
          li.appendChild(el('span', null, b.name));
          tools.appendChild(li);
        });
        main.appendChild(tools);
      }
      var flag = el('div', 'svc-flag');
      if (row.classList.contains('is-suggested')) flag.appendChild(el('span', 'service-badge', t.services.badge));
      row.append(icon, main, flag);
      return row;
    });
  }

  function renderProcess(t) {
    fill('steps', t.process.steps, function (s, i) {
      var li = el('li');
      li.append(el('span', 'step-num', String(i + 1)), el('h3', null, s.title), el('p', null, s.text));
      return li;
    });
  }

  function shot(img, size) {
    var box = el('div', 'shot ' + size);
    var empty = function () { box.replaceChildren(el('span', 'shot-empty', img.caption)); };
    if (!img.src) { empty(); return box; }
    var i = el('img');
    i.src = img.src;
    i.alt = shown(img.caption);
    i.loading = 'lazy';
    i.decoding = 'async';
    i.addEventListener('error', empty);
    box.appendChild(i);
    return box;
  }

  function renderProjects(t) {
    var anyShots = false;
    fill('project-list', t.projects.items, function (p) {
      var a = el('article', 'project');
      // Ảnh chụp màn hình đang tắt; bật lại bằng "showProjectScreenshots": true trong content.json.
      var imgs = data.showProjectScreenshots ? (p.images || []) : [];
      if (imgs.length) { a.classList.add('has-shots'); anyShots = true; }
      if (imgs[0]) a.appendChild(shot(imgs[0], 'shot-main'));
      if (imgs.length > 1) {
        var pair = el('div', 'shots-pair');
        imgs.slice(1, 3).forEach(function (im) { pair.appendChild(shot(im, 'shot-small')); });
        a.appendChild(pair);
      }
      var body = el('div', 'project-body');
      body.append(el('h3', null, p.title), el('p', 'project-story', p.story));
      var meta = (p.meta || []).filter(function (m) { return shown(m.value); });
      if (meta.length) {
        var dl = el('dl', 'project-meta');
        meta.forEach(function (m) {
          var row = el('div');
          row.append(el('dt', null, m.label), el('dd', null, m.value));
          dl.appendChild(row);
        });
        body.appendChild(dl);
      }
      a.appendChild(body);
      return a;
    });
    // Ghi chú về bản demo chỉ hiện khi đang có ảnh dự án.
    document.querySelector('[data-section="projects"] .note').hidden = !anyShots;
  }

  function renderAbout(t) {
    var ab = t.about;
    fill('about-paragraphs', ab.paragraphs, function (s) { return el('p', null, s); });
    fill('about-facts', ab.facts || [], function (f) {
      var row = el('div', 'quick-fact');
      row.append(el('dt', null, f.label), el('dd', null, f.value));
      return row;
    });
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
      b.addEventListener('click', function () { state.sample = x.id; renderSamples(T()); });
      return b;
    });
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
    renderFork(t);
    renderBeforeAfter(t);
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
    // Menu trên điện thoại: mở/đóng, tự đóng khi chọn một mục.
    var menuBtn = $('menu-btn');
    var header = document.querySelector('.site-header');
    var setMenu = function (open) {
      header.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    };
    menuBtn.addEventListener('click', function () { setMenu(!header.classList.contains('menu-open')); });
    document.querySelectorAll('#site-nav a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); }
    });
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) state.after = true;
    document.querySelectorAll('.ba-tab').forEach(function (b) {
      b.addEventListener('click', function () {
        state.after = b.dataset.ba === 'after';
        renderBeforeAfter(T());
      });
    });
    var hashKey = render();
    // Hai tin nhắn mẫu chỉ hiện lần lượt khi khung chat đã vào màn hình.
    var chat = $('chat');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting) { chat.classList.add('is-visible'); obs.disconnect(); }
      }, { threshold: 0.3 }).observe(chat);
    } else {
      chat.classList.add('is-visible');
    }
    // Khung "Trước và sau" tự đổi qua lại liên tục: "Trước" 2,5 giây, "Sau" 4 giây.
    // Chỉ chạy khi khung đang hiện trên màn hình. Bấm tay thì giữ trạng thái đó trọn một nhịp rồi chạy tiếp.
    if (!reduceMotion) {
      var BA_HOLD = { before: 2500, after: 4000 };
      var baTimer = null;
      var baVisible = false;
      var scheduleBa = function () {
        clearTimeout(baTimer);
        if (!baVisible) return;
        baTimer = setTimeout(function () {
          state.after = !state.after;
          renderBeforeAfter(T());
          scheduleBa();
        }, state.after ? BA_HOLD.after : BA_HOLD.before);
      };
      document.querySelectorAll('.ba-tab').forEach(function (b) {
        b.addEventListener('click', scheduleBa);
      });
      var board = document.querySelector('.ba-board');
      if ('IntersectionObserver' in window && board) {
        new IntersectionObserver(function (entries) {
          baVisible = entries[0].isIntersecting;
          if (baVisible) scheduleBa(); else clearTimeout(baTimer);
        }, { threshold: 0.4 }).observe(board);
      } else {
        baVisible = true;
        scheduleBa();
      }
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
