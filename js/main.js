// Đọc chữ từ content.json và dựng trang. Không dùng thư viện.
(function () {
  'use strict';

  // Tên khóa đổi mỗi khi đổi ngôn ngữ mặc định, để lựa chọn cũ không chặn mặc định mới (hiện là tiếng Việt).
  var STORE_KEY = 'lang-pref';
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
  var state = { lang: 'vi', pick: null, sample: null, journeyOpen: false, step: 0 };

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
        // Chỉ đổi trạng thái chọn trên thẻ có sẵn (không dựng lại) để chấm chọn chuyển mượt
        $('fork-cards').querySelectorAll('.fork-card').forEach(function (card, i) {
          card.setAttribute('aria-pressed', String(T().fork.options[i].id === state.pick));
        });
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
    renderForkAnswer(t);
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


  function renderStats(t) {
    fill('stats', t.stats || [], function (x) {
      var li = el('li', 'stat');
      var v = el('span', 'stat-value', x.value);
      v.dataset.final = shown(x.value);
      li.append(v, el('span', 'stat-text', x.text));
      return li;
    });
  }

  function renderServices(t) {
    var o = pickedOption(t);
    var picked = o ? o.suggestedPath.map(function (s) { return s.service; }) : [];
    fill('service-list', t.services.items, function (s) {
      var card = el('article', 'svc-card');
      if (picked.indexOf(s.id) !== -1) {
        card.classList.add('is-suggested');
        card.appendChild(el('span', 'service-badge', t.services.badge));
      }
      var icon = el('div', 'svc-icon');
      var brand = SERVICE_BRAND_ICON[s.id] && brandImg(SERVICE_BRAND_ICON[s.id], 30);
      if (brand) icon.appendChild(brand);
      else if (SERVICE_LINE_ICONS[s.id]) {
        var li = el('img', 'line-ico');
        li.src = SERVICE_LINE_ICONS[s.id];
        li.alt = '';
        li.width = 26;
        li.height = 26;
        icon.appendChild(li);
      }
      // 4 dòng cố định (icon, tên, mô tả, "Hợp với" kèm công cụ) để các thẻ cùng hàng thẳng nhau.
      var fit = el('div', 'svc-fit-row');
      fit.appendChild(el('p', 'svc-fit', s.fit));
      var tools = el('ul', 'svc-tools');
      (s.tools || []).forEach(function (k) {
        var b = (data.brandIcons || {})[k];
        if (!b) return;
        var tl = el('li', 'tool');
        var img = brandImg(k, 18);
        if (img) tl.appendChild(img);
        tl.appendChild(el('span', null, b.name));
        tools.appendChild(tl);
      });
      fit.appendChild(tools);
      card.append(icon, el('h3', null, s.title), el('p', 'svc-text', s.summary), fit);
      return card;
    });
  }

  // Làm việc với mình: danh sách bước bên trái, nội dung và hình minh họa của bước đang chọn bên phải.
  // Thanh tiến trình dưới bước đang chọn chạy hết thì tự chuyển sang bước sau (dừng khi rê chuột vào khung).
  var PROCESS_ART = [
    'assets/illustrations/process/survey.svg',
    'assets/illustrations/process/proposal.svg',
    'assets/illustrations/process/requirements.svg',
    'assets/illustrations/process/golive.svg'
  ];
  PROCESS_ART.forEach(function (src) { new Image().src = src; });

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
      fillBar.addEventListener('animationend', function () { goStep((i + 1) % steps.length, false); });
      bar.appendChild(fillBar);
      b.append(num, txt, bar);
      b.addEventListener('click', function () { goStep(i, true); });
      b.addEventListener('keydown', function (e) {
        var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var n = (i + d + steps.length) % steps.length;
        goStep(n, true);
        $('ptab-' + n).focus();
      });
      return b;
    });
    showStep(t, false);
  }

  function showStep(t, animate) {
    var steps = t.process.steps, i = state.step, s = steps[i];
    $('steps').querySelectorAll('.ptab').forEach(function (b, k) {
      b.setAttribute('aria-selected', String(k === i));
      b.tabIndex = k === i ? 0 : -1;
    });
    $('step-panel').setAttribute('aria-labelledby', 'ptab-' + i);
    var apply = function () {
      $('pp-count').textContent = shown(t.process.stepOf || '').replace('{n}', i + 1).replace('{total}', steps.length);
      $('pp-title').textContent = shown(s.title);
      $('pp-text').textContent = shown(s.text);
      $('pp-get').textContent = shown(s.get);
      $('pp-img').src = PROCESS_ART[i] || PROCESS_ART[0];
    };
    if (!animate || !motionOn) { apply(); return; }
    // Đổi bước: nội dung mờ đi rồi hiện lại, hình trượt nhẹ vào
    var body = document.querySelector('.pp-body'), art = document.querySelector('.pp-art');
    var out = { duration: 180, easing: 'ease-in', fill: 'forwards' };
    body.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-6px)' }], out);
    art.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateX(-10px)' }], out).onfinish = function () {
      apply();
      body.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
      art.animate([{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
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
      var head = el('div', 'project-head');
      if (shown(p.tag)) head.appendChild(el('span', 'project-tag', p.tag));
      head.appendChild(el('h3', null, p.title));
      var dl = el('dl', 'project-rows');
      [['need', t.projects.needLabel], ['did', t.projects.didLabel], ['result', t.projects.resultLabel]].forEach(function (r) {
        if (!shown(p[r[0]])) return;
        var row = el('div', 'project-row' + (r[0] === 'result' ? ' is-result' : ''));
        row.append(el('dt', null, r[1]), el('dd', null, p[r[0]]));
        dl.appendChild(row);
      });
      a.append(head, dl);
      return a;
    });
    // Ghi chú về bản demo chỉ hiện khi đang có ảnh dự án.
    document.querySelector('[data-section="projects"] .note').hidden = !anyShots;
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
    syncFlowLabel(false);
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

  // ---------- Dòng chữ trên khay luồng ở đầu trang ----------
  // Mảnh giấy còn rời rạc: câu "Hiện tại". Đã gom vào khay: câu "Sau khi sắp xếp".
  // Máy tắt chuyển động thì khay luôn đầy nên luôn là câu "Sau".
  var flowGathered = true;
  function syncFlowLabel(animate) {
    var node = $('flow-label'), h = T().hero;
    var txt = shown(flowGathered ? h.flowLabel : (h.flowLabelBefore || h.flowLabel));
    node._want = txt;
    if (node.textContent === txt) return;
    if (!animate || !motionOn || !node.animate) { node.textContent = txt; return; }
    node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-in', fill: 'forwards' }).onfinish = function () {
      if (node._want !== txt) return;
      node.textContent = txt;
      node.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
    };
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
  var REVEAL_ONE = '.sec-services .section-head, .sec-fork h2, .sec-fork .sub, .sec-process h2, .sec-process .sub, ' +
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
    setupGather();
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

  // Mấy mảnh giấy rời (sổ tay, Excel, Zalo, email) bay vào ô "chạy thành một luồng", giữ một lúc rồi bay trả về,
  // lặp lại liên tục trong lúc ô đó đang ở trên màn hình. Lướt đi chỗ khác thì dừng và trả về trạng thái rời rạc.
  function setupGather() {
    var flowBox = document.querySelector('.hero-flow');
    var scatter = document.querySelector('.hero-scatter');
    if (!flowBox || !scatter || !Element.prototype.animate) return;
    flowBox.classList.add('is-waiting');
    flowGathered = false;
    syncFlowLabel(false);
    var slots = flowBox.querySelectorAll('.flow li');
    var FLY = 650, GAP = 100, HOLD_TOGETHER = 2600, HOLD_APART = 1600;
    var EASE = 'cubic-bezier(.55,0,.25,1)';
    var token = 0, running = false, visible = false, flyers = [];

    function later(fn, ms) {
      var t = token;
      setTimeout(function () { if (t === token) fn(); }, ms);
    }
    function pairs() {
      // Máy tính: mảnh bên trái vào ô bên trái. Điện thoại: theo thứ tự đọc.
      var absolute = getComputedStyle(scatter).position === 'absolute';
      var order = absolute ? ['c1', 'c3', 'c2', 'c4'] : ['c1', 'c2', 'c3', 'c4'];
      return order.map(function (cls, i) { return { chip: scatter.querySelector('.' + cls), slot: slots[i] }; })
        .filter(function (p) { return p.chip && p.slot; });
    }
    // Tạo bản sao nằm đúng chỗ mảnh giấy, kèm điểm đến là giữa ô tương ứng
    function flyer(p) {
      var sx = window.scrollX, sy = window.scrollY;
      var a = p.chip.getBoundingClientRect(), b = p.slot.getBoundingClientRect();
      var w = p.chip.offsetWidth, h = p.chip.offsetHeight;
      var cx = a.left + a.width / 2 + sx, cy = a.top + a.height / 2 + sy;
      var dx = b.left + b.width / 2 + sx - cx, dy = b.top + b.height / 2 + sy - cy;
      var scale = Math.min(b.height / h, b.width / w) || 1;
      var from = getComputedStyle(p.chip).transform;
      var fly = p.chip.cloneNode(true);
      fly.classList.remove('c1', 'c2', 'c3', 'c4');
      fly.classList.add('chip-flyer');
      fly.style.visibility = 'visible';
      fly.style.left = (cx - w / 2) + 'px';
      fly.style.top = (cy - h / 2) + 'px';
      fly.style.width = w + 'px';
      document.body.appendChild(fly);
      flyers.push(fly);
      return { el: fly, from: from === 'none' ? 'none' : from, end: 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')' };
    }
    function drop(el) {
      el.remove();
      flyers = flyers.filter(function (f) { return f !== el; });
    }

    function gather() {
      var list = pairs();
      list.forEach(function (p, i) {
        later(function () {
          var f = flyer(p), t = token;
          p.chip.style.visibility = 'hidden';
          f.el.animate([
            { transform: f.from, opacity: 1 },
            { transform: f.end, opacity: 1, offset: 0.78 },
            { transform: f.end, opacity: 0 }
          ], { duration: FLY, easing: EASE, fill: 'forwards' }).onfinish = function () { if (t === token) drop(f.el); };
          later(function () { p.slot.classList.add('is-placed'); }, FLY * 0.74);
        }, i * GAP);
      });
      later(function () { flowGathered = true; syncFlowLabel(true); }, (list.length - 1) * GAP + FLY * 0.8);
      later(scatterBack, (list.length - 1) * GAP + FLY + HOLD_TOGETHER);
    }

    function scatterBack() {
      var list = pairs().reverse();
      flowGathered = false;
      syncFlowLabel(true);
      list.forEach(function (p, i) {
        later(function () {
          var f = flyer(p), t = token;
          p.slot.classList.remove('is-placed');
          f.el.animate([
            { transform: f.end, opacity: 0 },
            { transform: f.end, opacity: 1, offset: 0.18 },
            { transform: f.from, opacity: 1 }
          ], { duration: FLY, easing: EASE, fill: 'forwards' }).onfinish = function () {
            if (t !== token) return;
            p.chip.style.visibility = '';
            drop(f.el);
          };
        }, i * GAP);
      });
      later(gather, (list.length - 1) * GAP + FLY + HOLD_APART);
    }

    // Vừa mở trang: chờ chút cho người xem thấy cảnh rối. Lướt tới: chạy gần như ngay.
    var opened = Date.now();
    function firstDelay() { return Math.max(250, 900 - (Date.now() - opened)); }

    function reset() {
      token++;
      flyers.forEach(function (f) { f.remove(); });
      flyers = [];
      scatter.querySelectorAll('.hero-chip').forEach(function (c) { c.style.visibility = ''; });
      slots.forEach(function (s) { s.classList.remove('is-placed'); });
      flowGathered = false;
      syncFlowLabel(false);
    }
    function update() {
      var on = visible && !document.hidden;
      if (on && !running) { running = true; token++; later(gather, firstDelay()); }
      else if (!on && running) { running = false; reset(); }
    }

    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      update();
    }, { threshold: 0.25 }).observe(flowBox.querySelector('.flow'));
    document.addEventListener('visibilitychange', update);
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
