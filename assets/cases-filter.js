// Portfolio filter, live search, URL state (?filter=...&q=...) and analytics for /cases/ (EN, RU, ZH, AR).
// Progressive enhancement: all 146 <article> cards stay intact in raw HTML for SEO, AI crawlers and hash anchors.
(function () {
  var COUNTER_ID = 108284737;
  var FILTER_ORDER = ['all', 'featured', 'verified', 'crm-ai', 'fintech', 'gov', 'edtech', 'retail', 'medical', 'realestate'];
  var FILTER_ALIASES = {
    top: 'featured',
    key: 'featured',
    flagship: 'featured',
    proof: 'verified',
    links: 'verified',
    ai: 'crm-ai',
    crm: 'crm-ai',
    platforms: 'crm-ai',
    bank: 'fintech',
    banking: 'fintech',
    finance: 'fintech',
    culture: 'gov',
    public: 'gov',
    industry: 'gov',
    education: 'edtech',
    ecommerce: 'retail',
    commerce: 'retail',
    health: 'medical',
    healthcare: 'medical',
    clinic: 'medical',
    proptech: 'realestate',
    iot: 'realestate',
    media: 'realestate'
  };

  var FEATURED_IDS = {
    'discover-culture': 1,
    'regulatory-portal': 1,
    'infijoy': 1,
    'citi': 1,
    'aptiv': 1,
    'broker-operations-platforms': 1,
    'sm2': 1,
    'spongecell': 1,
    'edgefocus': 1,
    'edgefocus-crm-mcp': 1,
    'agenthub-developers': 1,
    'white-label-agent-crm': 1,
    'habcluster': 1,
    'protm': 1,
    'forecasting-decision-support': 1,
    'oil-internships': 1
  };

  var DOMAIN_BY_ID = {
    // CRM, AI & Platforms
    'marketing-crm': 'crm-ai',
    'edgefocus': 'crm-ai',
    'edgefocus-focusie-video': 'crm-ai',
    'edgefocus-crm-mcp': 'crm-ai',
    'agenthub-developers': 'crm-ai',
    'eva-conversations': 'crm-ai',
    'eva-voice': 'crm-ai',
    'edgefocus-ios-capture': 'crm-ai',
    'edge-mosaic-tabs': 'crm-ai',
    'mobile-client-card': 'crm-ai',
    'rulebook-process-catalogue': 'crm-ai',
    'white-label-agent-crm': 'crm-ai',
    'partner-intake': 'crm-ai',
    'protm': 'crm-ai',
    'repair-crsa': 'crm-ai',
    'organization-database-software': 'crm-ai',
    'inventory-service-design': 'crm-ai',
    'tm-business-analytics': 'crm-ai',
    'tm-appointment-schedule': 'crm-ai',
    'web-cms': 'crm-ai',
    'sms-prototype': 'crm-ai',
    'tm-media-centre': 'crm-ai',
    'classifieds-search-design': 'crm-ai',
    'xml-excel-converter': 'crm-ai',
    'watson-technology-review': 'crm-ai',
    'ededup': 'crm-ai',
    'gurupoint-property-editor': 'crm-ai',
    'crystall-patcher': 'crm-ai',
    'sudoku-pwa': 'crm-ai',
    'pomodoro-work-timer': 'crm-ai',
    'visualize-goals': 'crm-ai',
    'rapidmq-prototype': 'crm-ai',
    'cosmos-codex': 'crm-ai',

    // Fintech & Banking
    'citi': 'fintech',
    'broker-operations-platforms': 'fintech',
    'forecasting-decision-support': 'fintech',
    'holding-payments-marketplace': 'fintech',
    'secure-deal-system-design': 'fintech',
    'business-finance-assistant': 'fintech',
    'telecom-service-catalogue': 'fintech',

    // Gov, Culture & Industry
    'discover-culture': 'gov',
    'regulatory-portal': 'gov',
    'public-services-backend': 'gov',
    'habcluster': 'gov',
    'oil-internships': 'gov',
    'generator-launch': 'gov',
    'road-safety-programme': 'gov',
    'youth-strategy-reporting': 'gov',
    'youth-social-economic-forum': 'gov',
    'youth-government-portal': 'gov',
    'city-portal-search-plan': 'gov',
    'community-initiatives-website': 'gov',
    'tourism-portal-audit': 'gov',
    'it-bioengineering-conference': 'gov',
    'techno-media-entrepreneur-award': 'gov',
    'shattering-limits': 'gov',
    'coach-events-site': 'gov',
    'media-library-catalog': 'gov',

    // EdTech & Training
    'infijoy': 'edtech',
    'education-live': 'edtech',
    'live-speak': 'edtech',
    'live-toolkit': 'edtech',
    'japanese2worldwide': 'edtech',
    'unity-school-workshop': 'edtech',
    'silverlight-physics-testing': 'edtech',
    'lab-simulators': 'edtech',
    'procurement-training-design': 'edtech',
    'creative-site-review': 'edtech',
    'online-academic-competitions': 'edtech',
    'university-union-loyalty': 'edtech',
    'training-centre-digital-plan': 'edtech',
    'physics-lessons': 'edtech',
    'university-mobile': 'edtech',
    'university-exam-materials': 'edtech',
    'student-program': 'edtech',

    // Retail & E-Commerce
    'food-delivery-web': 'retail',
    'retail-operations-systems': 'retail',
    'repair-store': 'retail',
    'apparel-wholesale-service': 'retail',
    'seafood-trade-portal': 'retail',
    'food-counter-loyalty': 'retail',
    'restaurant-ordering-design': 'retail',
    'freight-intake-design': 'retail',
    'tool-store-responsive': 'retail',
    'retail-wholesale-magento': 'retail',
    'children-products-store-design': 'retail',
    'furniture-catalogue-site': 'retail',
    'furniture-mobile-store': 'retail',
    'health-retail-operating-model': 'retail',
    'dessert-order-landing': 'retail',
    'retail-tasting-campaigns': 'retail',
    'local-coupons': 'retail',

    // Healthcare & Clinics
    'optics-shop-workflow': 'medical',
    'medical-supplier': 'medical',
    'medical-center-website-support': 'medical',
    'medical-portal': 'medical',
    'clinic-brand-and-website': 'medical',
    'healthcare-services-positioning': 'medical',

    // Real Estate, IoT & Media
    'sm2': 'realestate',
    'sm2-property-video': 'realestate',
    'aptiv': 'realestate',
    'spongecell': 'realestate',
    'auto-trade': 'realestate',
    'taxi-dispatch-design': 'realestate',
    'automotive-parts-launch': 'realestate',
    'home-construction': 'realestate',
    'greenhouse-store': 'realestate',
    'property-agency-one': 'realestate',
    'property-agency-two': 'realestate',
    'property-apartment-catalogue': 'realestate',
    'construction-calculator': 'realestate'
  };

  var I18N = {
    en: {
      toolbarLabel: 'Filter and search portfolio cases',
      searchLabel: 'Search portfolio cases',
      searchPlaceholder: 'Search: Citi, CRM, AI, Saudi...',
      clearSearch: 'Clear search',
      reset: 'Show all',
      copyLink: 'Copy filter link',
      copied: 'Link copied',
      featuredBadge: 'Featured',
      discussCta: 'Discuss a similar task',
      showing: function (v, t) { return 'Showing ' + v + ' of ' + t + ' cases'; },
      emptyTitle: 'No cases match this filter',
      emptyBody: 'Reset the filter or describe your task directly — many enterprise systems are covered under NDA and shared on a call.',
      emptyCta: 'Message on Telegram',
      filters: {
        all: 'All',
        featured: 'Featured',
        verified: 'With proof',
        'crm-ai': 'CRM, AI & Platforms',
        fintech: 'Fintech & Banking',
        gov: 'Gov, Culture & Industry',
        edtech: 'EdTech',
        retail: 'Retail & Logistics',
        medical: 'Healthcare',
        realestate: 'PropTech, IoT & Media'
      }
    },
    ru: {
      toolbarLabel: 'Фильтр и поиск по кейсам портфолио',
      searchLabel: 'Поиск по кейсам',
      searchPlaceholder: 'Поиск: Citi, CRM, ИИ, 1С...',
      clearSearch: 'Очистить поиск',
      reset: 'Показать все',
      copyLink: 'Скопировать ссылку на срез',
      copied: 'Ссылка скопирована',
      featuredBadge: 'Ключевой',
      discussCta: 'Обсудить похожую задачу',
      showing: function (v, t) { return 'Показано ' + v + ' из ' + t + ' кейсов'; },
      emptyTitle: 'По этому запросу кейсов не найдено',
      emptyBody: 'Сбросьте фильтр или напишите задачу напрямую — часть корпоративных систем находится под NDA и разбирается на созвоне.',
      emptyCta: 'Написать в Telegram',
      filters: {
        all: 'Все',
        featured: 'Ключевые',
        verified: 'С пруфами',
        'crm-ai': 'CRM, ИИ и платформы',
        fintech: 'Финтех и банки',
        gov: 'Госсектор, культура и пром',
        edtech: 'EdTech',
        retail: 'Ритейл и логистика',
        medical: 'Медицина',
        realestate: 'Недвижимость, IoT и медиа'
      }
    },
    zh: {
      toolbarLabel: '筛选与搜索项目案例',
      searchLabel: '搜索案例',
      searchPlaceholder: '搜索：Citi、CRM、AI...',
      clearSearch: '清除搜索',
      reset: '显示全部',
      copyLink: '复制筛选链接',
      copied: '已复制链接',
      featuredBadge: '重点案例',
      discussCta: '讨论类似项目',
      showing: function (v, t) { return '当前显示 ' + v + ' / ' + t + ' 个案例'; },
      emptyTitle: '没有符合条件的案例',
      emptyBody: '请重置筛选条件，或直接沟通需求——部分企业级项目受 NDA 保护，可在通话中展示。',
      emptyCta: '在 Telegram 联系',
      filters: {
        all: '全部',
        featured: '重点案例',
        verified: '含公开佐证',
        'crm-ai': 'CRM、AI 与平台',
        fintech: '金融与银行',
        gov: '政务、文化与工业',
        edtech: '在线教育',
        retail: '零售与物流',
        medical: '医疗健康',
        realestate: '地产、IoT 与媒体'
      }
    },
    ar: {
      toolbarLabel: 'تصفية والبحث في مشاريع المحفظة',
      searchLabel: 'البحث في المشاريع',
      searchPlaceholder: 'ابحث: Citi، CRM، AI...',
      clearSearch: 'مسح البحث',
      reset: 'عرض الكل',
      copyLink: 'نسخ رابط التصفية',
      copied: 'تم نسخ الرابط',
      featuredBadge: 'مشروع رئيسي',
      discussCta: 'ناقش مشروعاً مماثلاً',
      showing: function (v, t) { return 'عرض ' + v + ' من أصل ' + t + ' مشروعاً'; },
      emptyTitle: 'لا توجد مشاريع مطابقة لهذا التصفية',
      emptyBody: 'أعد ضبط التصفية أو تواصل مباشرة — بعض الأنظمة المؤسسية خاضعة لاتفاقيات NDA وتُعرض خلال مكالمة.',
      emptyCta: 'تواصل عبر Telegram',
      filters: {
        all: 'الكل',
        featured: 'الأبرز',
        verified: 'بأدلة موثقة',
        'crm-ai': 'CRM والذكاء الاصطناعي',
        fintech: 'التقنية المالية والبنوك',
        gov: 'القطاع العام والثقافة',
        edtech: 'التعليم الرقمي',
        retail: 'التجزئة واللوجستيات',
        medical: 'الرعاية الصحية',
        realestate: 'العقارات وIoT والإعلام'
      }
    }
  };

  function getLang() {
    var raw = (document.documentElement.getAttribute('lang') || 'en').toLowerCase();
    if (raw.indexOf('ru') === 0) return 'ru';
    if (raw.indexOf('zh') === 0) return 'zh';
    if (raw.indexOf('ar') === 0) return 'ar';
    return 'en';
  }

  function normalizeFilter(raw) {
    if (!raw) return 'all';
    var key = String(raw).trim().toLowerCase();
    if (FILTER_ALIASES[key]) key = FILTER_ALIASES[key];
    return FILTER_ORDER.indexOf(key) !== -1 ? key : 'all';
  }

  function inferDomainFromArt(card) {
    var img = card.querySelector('img[src*="/assets/cases/"]');
    var src = img ? img.getAttribute('src') || '' : '';
    if (src.indexOf('fintech') !== -1) return 'fintech';
    if (src.indexOf('gov') !== -1 || src.indexOf('culture') !== -1 || src.indexOf('industry') !== -1 || src.indexOf('habcluster') !== -1 || src.indexOf('regulatory-portal') !== -1 || src.indexOf('refinery') !== -1) return 'gov';
    if (src.indexOf('education') !== -1 || src.indexOf('infijoy') !== -1 || src.indexOf('live-innovation') !== -1) return 'edtech';
    if (src.indexOf('retail') !== -1) return 'retail';
    if (src.indexOf('medical') !== -1) return 'medical';
    if (src.indexOf('dev') !== -1) return 'crm-ai';
    return 'realestate';
  }

  function hasProof(card) {
    return Boolean(card.querySelector('.case-links a[href^="http"], .case-links a[href^="/"], .case-evidence'));
  }

  function track(eventName, params) {
    try {
      if (typeof window.ym === 'function') {
        window.ym(COUNTER_ID, 'reachGoal', eventName, params || {});
      }
    } catch (e) {}
    try {
      var payload = { event: eventName };
      if (params) {
        for (var k in params) {
          if (Object.prototype.hasOwnProperty.call(params, k)) payload[k] = params[k];
        }
      }
      (window.dataLayer = window.dataLayer || []).push(payload);
    } catch (e) {}
  }

  function init() {
    var main = document.querySelector('#main');
    if (!main) return;
    var hero = main.querySelector('.cases-hero');
    var sections = Array.prototype.slice.call(main.querySelectorAll('section.section'));
    var cards = Array.prototype.slice.call(main.querySelectorAll('article.case-card'));
    if (!hero || !cards.length) return;

    var lang = getLang();
    var t = I18N[lang] || I18N.en;
    var total = cards.length;

    // Enrich section anchor links in hero with live counts
    var heroLinks = hero.querySelectorAll('.case-links a[href^="#"]');
    for (var h = 0; h < heroLinks.length; h++) {
      var href = heroLinks[h].getAttribute('href');
      var secEl = href ? main.querySelector(href) : null;
      var parentSec = secEl && secEl.closest ? secEl.closest('section.section') : null;
      if (parentSec) {
        var countInSec = parentSec.querySelectorAll('article.case-card').length;
        var span = document.createElement('span');
        span.className = 'case-anchor-count';
        span.textContent = String(countInSec);
        heroLinks[h].appendChild(document.createTextNode(' '));
        heroLinks[h].appendChild(span);
      }
    }

    // Index all cards once
    var counts = {};
    for (var fi = 0; fi < FILTER_ORDER.length; fi++) counts[FILTER_ORDER[fi]] = 0;
    counts.all = total;

    var items = cards.map(function (card) {
      var id = card.id || '';
      var featured = Boolean(FEATURED_IDS[id]);
      var verified = hasProof(card);
      var domain = DOMAIN_BY_ID[id] || inferDomainFromArt(card);
      var text = (card.textContent || '').toLowerCase().replace(/\s+/g, ' ');

      if (featured) {
        counts.featured++;
        card.classList.add('is-featured');
        var kicker = card.querySelector('.case-kicker');
        if (kicker && !kicker.querySelector('.case-featured-badge')) {
          var badge = document.createElement('span');
          badge.className = 'case-featured-badge';
          badge.textContent = t.featuredBadge;
          kicker.insertBefore(badge, kicker.firstChild);
        }
      }
      if (verified) counts.verified++;
      if (counts[domain] !== undefined) counts[domain]++;

      return { el: card, id: id, featured: featured, verified: verified, domain: domain, text: text };
    });

    // Build sleek sticky filter & search toolbar
    var barWrap = document.createElement('div');
    barWrap.className = 'cases-toolbar-wrap';
    barWrap.setAttribute('role', 'region');
    barWrap.setAttribute('aria-label', t.toolbarLabel);

    var barInner = document.createElement('div');
    barInner.className = 'container cases-toolbar';

    var topRow = document.createElement('div');
    topRow.className = 'cases-toolbar-top';

    var chipGroup = document.createElement('div');
    chipGroup.className = 'cases-chips';
    chipGroup.setAttribute('role', 'group');
    chipGroup.setAttribute('aria-label', t.toolbarLabel);

    var buttonsByKey = {};
    for (var i = 0; i < FILTER_ORDER.length; i++) {
      var key = FILTER_ORDER[i];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'case-chip' + (key === 'featured' ? ' is-featured-chip' : '');
      btn.setAttribute('data-filter', key);
      btn.setAttribute('aria-pressed', 'false');
      btn.innerHTML = '<span>' + t.filters[key] + '</span><span class="case-chip-count">' + counts[key] + '</span>';
      chipGroup.appendChild(btn);
      buttonsByKey[key] = btn;
    }

    var searchWrap = document.createElement('div');
    searchWrap.className = 'cases-search-wrap';
    var searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'cases-search';
    searchInput.id = 'cases-search-input';
    searchInput.placeholder = t.searchPlaceholder;
    searchInput.setAttribute('aria-label', t.searchLabel);
    searchInput.autocomplete = 'off';
    searchWrap.appendChild(searchInput);

    topRow.appendChild(chipGroup);
    topRow.appendChild(searchWrap);

    var metaRow = document.createElement('div');
    metaRow.className = 'cases-toolbar-meta';

    var statusEl = document.createElement('p');
    statusEl.className = 'cases-status';
    statusEl.setAttribute('aria-live', 'polite');

    var actionsEl = document.createElement('div');
    actionsEl.className = 'cases-meta-actions';

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'cases-meta-btn is-inactive-control';
    resetBtn.textContent = t.reset;
    resetBtn.setAttribute('aria-hidden', 'true');
    resetBtn.tabIndex = -1;

    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'cases-meta-btn is-inactive-control';
    copyBtn.textContent = t.copyLink;
    copyBtn.setAttribute('aria-hidden', 'true');
    copyBtn.tabIndex = -1;

    var ctaLink = document.createElement('a');
    ctaLink.className = 'cases-meta-cta';
    ctaLink.href = 'https://t.me/TimothyIvaikin';
    ctaLink.target = '_blank';
    ctaLink.rel = 'noopener';
    ctaLink.textContent = t.discussCta + ' →';

    actionsEl.appendChild(resetBtn);
    actionsEl.appendChild(copyBtn);
    actionsEl.appendChild(ctaLink);

    metaRow.appendChild(statusEl);
    metaRow.appendChild(actionsEl);

    barInner.appendChild(topRow);
    barInner.appendChild(metaRow);
    barWrap.appendChild(barInner);
    hero.insertAdjacentElement('afterend', barWrap);

    // Empty state container
    var emptyBox = document.createElement('div');
    emptyBox.className = 'cases-empty';
    emptyBox.hidden = true;
    emptyBox.innerHTML =
      '<h3>' + t.emptyTitle + '</h3>' +
      '<p>' + t.emptyBody + '</p>' +
      '<div class="cta">' +
      '<button type="button" class="btn" data-cases-reset>' + t.reset + '</button>' +
      '<a class="btn primary" href="https://t.me/TimothyIvaikin" target="_blank" rel="noopener">' + t.emptyCta + '</a>' +
      '</div>';
    var contentContainer = sections[0] ? sections[0].parentNode : main;
    if (contentContainer && contentContainer.classList) contentContainer.classList.add('cases-results-shell');
    if (sections[0]) contentContainer.insertBefore(emptyBox, sections[0]);

    var state = { filter: 'all', q: '' };
    var searchTimer = null;

    function setMetaControlVisible(el, visible) {
      el.classList.toggle('is-inactive-control', !visible);
      el.setAttribute('aria-hidden', visible ? 'false' : 'true');
      el.tabIndex = visible ? 0 : -1;
    }

    function toolbarNaturalTop() {
      return Math.round(hero.getBoundingClientRect().bottom + window.scrollY);
    }

    function syncUrl() {
      try {
        var u = new URL(window.location.href);
        if (state.filter && state.filter !== 'all') u.searchParams.set('filter', state.filter);
        else u.searchParams.delete('filter');
        if (state.q) u.searchParams.set('q', state.q);
        else u.searchParams.delete('q');
        window.history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (e) {}
    }

    function apply(opts) {
      opts = opts || {};
      var qNorm = state.q.trim().toLowerCase();
      var tokens = qNorm ? qNorm.split(/\s+/).filter(Boolean) : [];
      var visible = 0;

      for (var k in buttonsByKey) {
        if (!Object.prototype.hasOwnProperty.call(buttonsByKey, k)) continue;
        var active = k === state.filter;
        buttonsByKey[k].setAttribute('aria-pressed', active ? 'true' : 'false');
        buttonsByKey[k].classList.toggle('is-active', active);
      }

      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var matchFilter =
          state.filter === 'all' ||
          (state.filter === 'featured' && it.featured) ||
          (state.filter === 'verified' && it.verified) ||
          it.domain === state.filter;

        var matchQuery = true;
        if (matchFilter && tokens.length) {
          for (var j = 0; j < tokens.length; j++) {
            if (it.text.indexOf(tokens[j]) === -1) {
              matchQuery = false;
              break;
            }
          }
        }

        var show = matchFilter && matchQuery;
        it.el.classList.toggle('case-hidden', !show);
        if (show) visible++;
      }

      for (var s = 0; s < sections.length; s++) {
        var anyVisible = sections[s].querySelector('article.case-card:not(.case-hidden)') !== null;
        sections[s].classList.toggle('section-hidden', !anyVisible);
      }

      var isFiltered = state.filter !== 'all' || Boolean(qNorm);
      statusEl.textContent = t.showing(visible, total);
      setMetaControlVisible(resetBtn, isFiltered);
      setMetaControlVisible(copyBtn, isFiltered);
      emptyBox.hidden = visible > 0;

      if (opts.anchorScroll) {
        var topAnchor = toolbarNaturalTop();
        if (window.scrollY > topAnchor) {
          window.scrollTo(0, topAnchor);
        }
      }

      if (!opts.skipUrl) syncUrl();
      if (opts.trackFilter) {
        track('cases_filter', { filter: state.filter, lang: lang, visible: visible, source: opts.source || 'click' });
      }
      if (opts.trackSearch) {
        track('cases_search', { lang: lang, visible: visible, query_len: qNorm.length });
      }
    }

    function resetAll(source) {
      state.filter = 'all';
      state.q = '';
      searchInput.value = '';
      apply({ trackFilter: Boolean(source), source: source || 'reset' });
    }

    chipGroup.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button[data-filter]') : null;
      if (!btn) return;
      var next = normalizeFilter(btn.getAttribute('data-filter'));
      if (next === state.filter && state.filter !== 'all') next = 'all';
      state.filter = next;
      apply({ trackFilter: true, source: 'click', anchorScroll: true });
    });

    searchInput.addEventListener('input', function () {
      state.q = searchInput.value || '';
      apply();
      if (searchTimer) window.clearTimeout(searchTimer);
      if (state.q.trim().length >= 2) {
        searchTimer = window.setTimeout(function () {
          track('cases_search', { lang: lang, visible: main.querySelectorAll('article.case-card:not(.case-hidden)').length, query_len: state.q.trim().length });
        }, 650);
      }
    });

    resetBtn.addEventListener('click', function () { resetAll('reset'); });
    emptyBox.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('[data-cases-reset]')) resetAll('empty_reset');
    });

    copyBtn.addEventListener('click', function () {
      var url = window.location.href;
      var lockedW = copyBtn.offsetWidth;
      if (lockedW) copyBtn.style.minWidth = lockedW + 'px';
      var done = function () {
        copyBtn.textContent = t.copied;
        window.setTimeout(function () {
          copyBtn.textContent = t.copyLink;
          copyBtn.style.minWidth = '';
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, done);
      } else {
        done();
      }
      track('cases_share_filter', { filter: state.filter, lang: lang });
    });

    // If user clicks a section anchor or arrives with a #hash pointing to a hidden card/section, auto-reset so anchor always lands!
    function ensureHashVisible() {
      var rawHash = (window.location.hash || '').replace(/^#/, '');
      if (!rawHash) return;
      var target = document.getElementById(rawHash);
      if (!target) return;
      var hiddenCard = target.classList.contains('case-hidden');
      var hiddenSection = target.closest && target.closest('.section-hidden');
      if (hiddenCard || hiddenSection) {
        resetAll();
        if (typeof target.scrollIntoView === 'function') target.scrollIntoView();
      }
    }

    hero.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var target = document.getElementById((a.getAttribute('href') || '').slice(1));
      if (target && ((target.closest && target.closest('.section-hidden')) || target.classList.contains('case-hidden'))) {
        resetAll();
      }
    });
    window.addEventListener('hashchange', ensureHashVisible);

    // Hydrate from URL query params (?filter=...&q=...)
    try {
      var params = new URLSearchParams(window.location.search);
      var urlFilter = params.get('filter');
      var urlQ = params.get('q') || '';
      if (urlFilter) state.filter = normalizeFilter(urlFilter);
      if (urlQ) {
        state.q = urlQ.slice(0, 80);
        searchInput.value = state.q;
      }
      apply({ skipUrl: true, trackFilter: state.filter !== 'all', source: 'url' });
      ensureHashVisible();
    } catch (e) {
      apply({ skipUrl: true });
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }

  // Export helpers for unit tests when loaded in VM/CommonJS contexts
  if (typeof window !== 'undefined') {
    window.__edgeCasesFilter = {
      FILTER_ORDER: FILTER_ORDER,
      FEATURED_IDS: FEATURED_IDS,
      DOMAIN_BY_ID: DOMAIN_BY_ID,
      normalizeFilter: normalizeFilter
    };
  }
})();
