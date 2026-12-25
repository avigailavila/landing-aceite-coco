/* ==========================================================================
   Coco con Ciencia — interacción, i18n, tablas alternativas y gráficas
   Sin dependencias externas salvo Chart.js (vendorizado) y los diccionarios
   window.I18N_ES / window.I18N_EN cargados antes que este archivo.
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'preferred-lang';
  var DEFAULT_LANG = 'es';
  var SUPPORTED_LANGS = ['es', 'en'];
  var CHART_KEYS = ['c1', 'c2', 'c3', 'c4', 'c5'];
  var NAV_SECTION_IDS = ['introduccion', 'tipos', 'calor', 'testa', 'segundo-estudio', 'recomendaciones', 'referencias'];

  var COLORS = {
    verdeOscuro: '#1B5E20',
    verdePalma: '#2E7D32',
    verdeHoja: '#4CAF50',
    marronCascara: '#5D4037',
    marronClaro: '#8D6E63',
    doradoAceite: '#D4AF37',
    doradoClaro: '#E6C15A',
    blancoPulpa: '#FAF7F2',
    texto: '#2E2A26',
    grisSuave: '#5F5A55'
  };

  var OIL_LEGEND_KEYS = {
    AVCC: 'charts.c3.legAvcc',
    AVCHM: 'charts.c3.legAvchm',
    AVCAP: 'charts.c3.legAvcap'
  };

  var OIL_TABLE_KEYS = {
    AVCC: 'estudio.table4.avcc',
    AVCHM: 'estudio.table4.avchm',
    AVCAP: 'estudio.table4.avcap'
  };

  var COMPONENT_KEYS = {
    WK: 'testa.table2.wk',
    CT: 'testa.table2.ct',
    CW: 'testa.table2.cw'
  };

  var dictionaries = {
    es: window.I18N_ES || {},
    en: window.I18N_EN || {}
  };

  var state = {
    lang: DEFAULT_LANG,
    data: null,
    charts: {},
    menuOpen: false
  };

  var header = document.getElementById('site-header');
  var menuToggle = document.getElementById('menu-toggle');
  var langLive = document.getElementById('lang-live');
  var progressBar = document.getElementById('reading-progress-bar');
  var backToTop = document.getElementById('back-to-top');

  /* ------------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------------ */
  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  function translate(key, vars, lang) {
    var targetLang = lang || state.lang;
    var dict = dictionaries[targetLang] || dictionaries[DEFAULT_LANG] || {};
    var base = dictionaries[DEFAULT_LANG] || {};
    var value = hasOwn(dict, key) ? dict[key] : (hasOwn(base, key) ? base[key] : key);
    if (typeof value !== 'string') {
      value = String(value);
    }
    if (vars) {
      value = value.replace(/\{(\w+)\}/g, function (match, name) {
        return hasOwn(vars, name) ? String(vars[name]) : match;
      });
    }
    return value;
  }

  function formatNumber(value, decimals, lang) {
    var code = (lang || state.lang) === 'en' ? 'en-US' : 'es-ES';
    var digits = decimals || 0;
    try {
      return new Intl.NumberFormat(code, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
        useGrouping: false
      }).format(value);
    } catch (error) {
      var plain = Number(value).toFixed(digits);
      return code === 'es-ES' ? plain.replace('.', ',') : plain;
    }
  }

  function formatReduction(value, lang) {
    if (value === null || value === undefined || isNaN(value)) {
      return translate('charts.c4.missing', null, lang);
    }
    return formatNumber(value, Number.isInteger(Number(value)) ? 0 : 2, lang);
  }

  function mergeObjects(target, source) {
    var output = {};
    var key;
    for (key in target) {
      if (hasOwn(target, key)) {
        output[key] = target[key];
      }
    }
    for (key in source) {
      if (!hasOwn(source, key)) {
        continue;
      }
      var next = source[key];
      if (next && typeof next === 'object' && !Array.isArray(next) &&
          output[key] && typeof output[key] === 'object' && !Array.isArray(output[key])) {
        output[key] = mergeObjects(output[key], next);
      } else {
        output[key] = next;
      }
    }
    return output;
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ------------------------------------------------------------------------
     Idioma y persistencia
     ------------------------------------------------------------------------ */
  function readStoredLang() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGS.indexOf(saved) !== -1) {
        return saved;
      }
    } catch (error) {
      /* localStorage bloqueado: se usa el idioma por defecto */
    }
    return DEFAULT_LANG;
  }

  function storeLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (error) {
      /* sin persistencia disponible */
    }
  }

  function applyI18n(lang) {
    document.documentElement.setAttribute('lang', lang);

    $$('[data-i18n]').forEach(function (element) {
      var key = element.getAttribute('data-i18n');
      element.textContent = translate(key, null, lang);
    });

    $$('[data-i18n-aria-label]').forEach(function (element) {
      var key = element.getAttribute('data-i18n-aria-label');
      element.setAttribute('aria-label', translate(key, null, lang));
    });

    $$('[data-i18n-alt]').forEach(function (element) {
      var key = element.getAttribute('data-i18n-alt');
      element.setAttribute('alt', translate(key, null, lang));
    });

    $$('[data-i18n-content]').forEach(function (element) {
      var key = element.getAttribute('data-i18n-content');
      element.setAttribute('content', translate(key, null, lang));
    });

    $$('[data-chart-fallback]').forEach(function (wrapper) {
      var key = wrapper.getAttribute('data-chart-fallback');
      var number = key.replace(/^c/, '');
      wrapper.setAttribute('aria-label', translate('charts.fallback.aria', { n: number }, lang));
    });

    syncMenuAria();
  }

  function updateLangButtons(lang) {
    $$('.lang-btn').forEach(function (button) {
      var active = button.getAttribute('data-lang') === lang;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function announceLanguage(lang) {
    if (!langLive) {
      return;
    }
    langLive.textContent = '';
    window.setTimeout(function () {
      langLive.textContent = translate('ui.langChanged', null, lang);
    }, 40);
  }

  function setLanguage(lang, announce) {
    if (SUPPORTED_LANGS.indexOf(lang) === -1) {
      lang = DEFAULT_LANG;
    }
    var changed = lang !== state.lang;
    state.lang = lang;

    applyI18n(lang);
    updateLangButtons(lang);

    if (changed) {
      storeLang(lang);
    }

    if (state.data) {
      rebuildFallbacks();
      renderCharts();
    }

    updateScrollSpy();

    if (announce && changed) {
      announceLanguage(lang);
    }
  }

  function bindLanguageButtons() {
    $$('.lang-btn').forEach(function (button) {
      button.addEventListener('click', function () {
        setLanguage(button.getAttribute('data-lang'), true);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Menú móvil
     ------------------------------------------------------------------------ */
  function syncMenuAria() {
    if (!menuToggle) {
      return;
    }
    menuToggle.setAttribute('aria-expanded', state.menuOpen ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', translate(state.menuOpen ? 'ui.menuClose' : 'ui.menuOpen'));
  }

  function setMenu(open, returnFocus) {
    state.menuOpen = !!open;
    if (header) {
      header.classList.toggle('nav-open', state.menuOpen);
    }
    document.body.classList.toggle('nav-open', state.menuOpen);
    syncMenuAria();
    if (!state.menuOpen && returnFocus && menuToggle) {
      menuToggle.focus();
    }
  }

  function bindMenu() {
    if (!menuToggle || !header) {
      return;
    }

    menuToggle.addEventListener('click', function (event) {
      event.stopPropagation();
      setMenu(!state.menuOpen);
    });

    document.addEventListener('click', function (event) {
      if (!state.menuOpen) {
        return;
      }
      if (header.contains(event.target)) {
        return;
      }
      setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && state.menuOpen) {
        setMenu(false, true);
      }
    });

    $$('#primary-nav a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (state.menuOpen) {
          setMenu(false);
        }
      });
    });

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      if (!state.menuOpen) {
        return;
      }
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (window.innerWidth > 1080) {
          setMenu(false);
        }
      }, 100);
    });
  }

  /* ------------------------------------------------------------------------
     Progreso de lectura, botón volver arriba y scrollspy
     ------------------------------------------------------------------------ */
  function updateScrollSpy(scrollTop) {
    var links = $$('#primary-nav .nav-link');
    if (!links.length) {
      return;
    }
    var scroll = typeof scrollTop === 'number'
      ? scrollTop
      : (window.pageYOffset || document.documentElement.scrollTop || 0);
    var headerHeight = header ? header.offsetHeight : 72;
    var offset = headerHeight + Math.min(window.innerHeight * 0.28, 180);
    var currentId = '';

    NAV_SECTION_IDS.forEach(function (id) {
      var section = document.getElementById(id);
      if (!section) {
        return;
      }
      var top = section.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop || 0);
      if (top - offset <= scroll) {
        currentId = id;
      }
    });

    links.forEach(function (link) {
      var href = link.getAttribute('href') || '';
      var id = href.charAt(0) === '#' ? href.slice(1) : '';
      var active = id !== '' && id === currentId;
      link.classList.toggle('is-current', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function bindScrollUI() {
    var ticking = false;

    function update() {
      ticking = false;
      var doc = document.documentElement;
      var scrollTop = window.pageYOffset || doc.scrollTop || 0;
      var max = doc.scrollHeight - window.innerHeight;
      var percent = max > 0 ? Math.min(100, Math.max(0, (scrollTop / max) * 100)) : 0;

      if (progressBar) {
        progressBar.style.width = percent.toFixed(2) + '%';
      }
      if (backToTop) {
        backToTop.classList.toggle('is-visible', scrollTop > 560);
      }
      updateScrollSpy(scrollTop);
    }

    function onScroll() {
      if (ticking) {
        return;
      }
      ticking = true;
      if (window.requestAnimationFrame) {
        window.requestAnimationFrame(update);
      } else {
        window.setTimeout(update, 60);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ------------------------------------------------------------------------
     Tablas alternativas de las gráficas (siempre localizadas)
     ------------------------------------------------------------------------ */
  function getReductionValue(prefix, oil) {
    var list = (state.data && state.data.reduccion_fenoles) || [];
    for (var i = 0; i < list.length; i++) {
      var condition = String(list[i].condicion || '');
      if (condition.indexOf(prefix) === 0 && condition.slice(prefix.length).trim() === oil) {
        return list[i].porcentaje;
      }
    }
    return null;
  }

  function buildFallbackSpec(key) {
    var data = state.data;
    if (!data) {
      return null;
    }
    var lang = state.lang;
    var number = Number(key.replace(/^c/, ''));
    var chartTitle = translate('charts.' + key + '.title', null, lang);
    var caption = translate('charts.fallback.caption', { n: number, title: chartTitle }, lang);

    if (key === 'c1') {
      return {
        caption: caption,
        headers: [
          translate('charts.common.oil', null, lang),
          translate('charts.c1.colValue', null, lang)
        ],
        rows: [
          [translate('charts.c1.legCeco', null, lang), formatNumber(data.fenoles_ceco_heco.CECO, 0, lang)],
          [translate('charts.c1.legHeco', null, lang), formatNumber(data.fenoles_ceco_heco.HECO, 0, lang)]
        ],
        note: translate('charts.c1.fallbackNote', null, lang)
      };
    }

    if (key === 'c2') {
      return {
        caption: caption,
        headers: [
          translate('testa.table2.thComponente', null, lang),
          translate('testa.table2.thFenoles', null, lang)
        ],
        rows: [
          [translate('testa.table2.wk', null, lang), formatNumber(data.componentes.WK, 0, lang)],
          [translate('testa.table2.ct', null, lang), formatNumber(data.componentes.CT, 0, lang)],
          [translate('testa.table2.cw', null, lang), formatNumber(data.componentes.CW, 0, lang)]
        ],
        note: translate('charts.c2.fallbackNote', null, lang)
      };
    }

    if (key === 'c3') {
      return {
        caption: caption,
        headers: [
          translate('charts.common.oil', null, lang),
          translate('charts.c3.yTitle', null, lang)
        ],
        rows: data.segundo_estudio.map(function (item) {
          var labelKey = OIL_LEGEND_KEYS[item.aceite] || 'charts.common.oil';
          return [translate(labelKey, null, lang), formatNumber(item.fenoles, 2, lang)];
        }),
        note: translate('charts.c3.fallbackNote', null, lang)
      };
    }

    if (key === 'c4') {
      var oils = ['AVCC', 'AVCHM', 'AVCAP'];
      return {
        caption: caption,
        headers: [
          translate('charts.common.oil', null, lang),
          translate('charts.c4.s1', null, lang),
          translate('charts.c4.s2', null, lang)
        ],
        rows: oils.map(function (oil) {
          var value1 = getReductionValue('80 °C 5 días', oil);
          var value2 = getReductionValue('100/120 °C 24 h', oil);
          return [
            oil,
            formatReduction(value1, lang),
            formatReduction(value2, lang)
          ];
        }),
        note: translate('charts.c4.fallbackNote', null, lang)
      };
    }

    if (key === 'c5') {
      return {
        caption: caption,
        headers: [
          translate('charts.common.group', null, lang),
          translate('charts.c5.colRange', null, lang)
        ],
        rows: data.actividad_divulgativa.map(function (item) {
          return [
            item.grupo,
            formatNumber(item.min, 0, lang) + '–' + formatNumber(item.max, 0, lang)
          ];
        }),
        note: translate('charts.c5.fallbackNote', null, lang)
      };
    }

    return null;
  }

  function buildFallbackTable(spec) {
    var table = document.createElement('table');
    table.className = 'fallback-table';

    var caption = document.createElement('caption');
    caption.textContent = spec.caption;
    table.appendChild(caption);

    var thead = document.createElement('thead');
    var headRow = document.createElement('tr');
    spec.headers.forEach(function (label) {
      var th = document.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = label;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = document.createElement('tbody');
    spec.rows.forEach(function (row) {
      var tr = document.createElement('tr');
      var rowHeader = document.createElement('th');
      rowHeader.setAttribute('scope', 'row');
      rowHeader.textContent = row[0];
      tr.appendChild(rowHeader);
      for (var i = 1; i < row.length; i++) {
        var td = document.createElement('td');
        td.textContent = row[i];
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);

    if (spec.note) {
      var tfoot = document.createElement('tfoot');
      var footRow = document.createElement('tr');
      var footCell = document.createElement('td');
      footCell.setAttribute('colspan', String(spec.headers.length));
      footCell.textContent = spec.note;
      footRow.appendChild(footCell);
      tfoot.appendChild(footRow);
      table.appendChild(tfoot);
    }

    return table;
  }

  function rebuildFallbacks() {
    if (!state.data) {
      return;
    }
    $$('[data-chart-fallback]').forEach(function (wrapper) {
      var key = wrapper.getAttribute('data-chart-fallback');
      var spec = buildFallbackSpec(key);
      if (!spec) {
        return;
      }
      var nextTable = buildFallbackTable(spec);
      var oldTable = wrapper.querySelector('table');
      if (oldTable) {
        wrapper.replaceChild(nextTable, oldTable);
      } else {
        wrapper.appendChild(nextTable);
      }
    });
  }

  function showFallback(key, visible) {
    var wrapper = $('[data-chart-fallback="' + key + '"]');
    var stage = $('[data-chart-stage="' + key + '"]');
    if (wrapper) {
      wrapper.classList.toggle('is-visible', !!visible);
    }
    if (stage) {
      stage.hidden = !!visible;
    }
  }

  function showAllFallbacks() {
    CHART_KEYS.forEach(function (key) {
      showFallback(key, true);
    });
  }

  /* ------------------------------------------------------------------------
     Chart.js
     ------------------------------------------------------------------------ */
  function getChartLib() {
    return typeof window.Chart === 'function' ? window.Chart : null;
  }

  function setupChartDefaults(Chart) {
    Chart.defaults.font.family = "'Manrope', 'Segoe UI', system-ui, -apple-system, sans-serif";
    Chart.defaults.font.size = 12;
    Chart.defaults.font.weight = '600';
    Chart.defaults.color = COLORS.grisSuave;
    Chart.defaults.responsive = true;
    Chart.defaults.maintainAspectRatio = false;
    Chart.defaults.animation = prefersReducedMotion()
      ? false
      : { duration: 550, easing: 'easeOutQuart' };

    Chart.defaults.plugins.legend.display = false;

    Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(27, 58, 28, 0.96)';
    Chart.defaults.plugins.tooltip.titleColor = COLORS.blancoPulpa;
    Chart.defaults.plugins.tooltip.bodyColor = COLORS.blancoPulpa;
    Chart.defaults.plugins.tooltip.footerColor = '#E6C15A';
    Chart.defaults.plugins.tooltip.borderColor = 'rgba(230, 193, 90, 0.55)';
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.plugins.tooltip.cornerRadius = 8;
    Chart.defaults.plugins.tooltip.displayColors = true;
    Chart.defaults.plugins.tooltip.boxWidth = 10;
    Chart.defaults.plugins.tooltip.boxHeight = 10;
    Chart.defaults.plugins.tooltip.titleFont = { size: 12, weight: '700' };
    Chart.defaults.plugins.tooltip.bodyFont = { size: 12, weight: '600' };
    Chart.defaults.plugins.tooltip.caretSize = 6;
  }

  function makeScale(overrides) {
    var base = {
      grid: { color: 'rgba(93, 64, 55, 0.12)', tickColor: 'transparent' },
      border: { color: 'rgba(93, 64, 55, 0.32)' },
      ticks: {
        color: COLORS.grisSuave,
        padding: 6,
        font: { size: 11, weight: '600' }
      },
      title: {
        display: false,
        color: '#4A443E',
        font: { size: 11, weight: '700' },
        padding: { top: 6, bottom: 6 }
      }
    };
    return mergeObjects(base, overrides || {});
  }

  function destroyChart(key) {
    var chart = state.charts[key];
    if (chart && typeof chart.destroy === 'function') {
      try {
        chart.destroy();
      } catch (error) {
        /* la instancia ya no es válida */
      }
    }
    delete state.charts[key];
  }

  function destroyAllCharts() {
    Object.keys(state.charts).forEach(destroyChart);
  }

  function createChart(key, config) {
    var Chart = getChartLib();
    var number = key.replace(/^c/, '');
    var canvas = document.getElementById('chart-' + number);
    if (!Chart || !canvas) {
      destroyChart(key);
      showFallback(key, true);
      return;
    }
    destroyChart(key);
    try {
      var context = canvas.getContext('2d');
      if (!context) {
        throw new Error('Canvas no disponible');
      }
      state.charts[key] = new Chart(context, config);
      showFallback(key, false);
    } catch (error) {
      destroyChart(key);
      showFallback(key, true);
    }
  }

  function renderC1() {
    var lang = state.lang;
    var data = state.data.fenoles_ceco_heco;
    var unit = state.data.meta.unidades.fenoles_mg_kg;

    createChart('c1', {
      type: 'bar',
      data: {
        labels: [
          translate('charts.c1.xCeco', null, lang),
          translate('charts.c1.xHeco', null, lang)
        ],
        datasets: [{
          label: translate('charts.c1.colValue', null, lang),
          data: [data.CECO, data.HECO],
          backgroundColor: [COLORS.marronClaro, COLORS.doradoAceite],
          hoverBackgroundColor: [COLORS.marronCascara, COLORS.doradoClaro],
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 96
        }]
      },
      options: {
        scales: {
          x: makeScale({
            grid: { display: false },
            ticks: {
              color: '#3B3530',
              font: { size: 12, weight: '800' }
            }
          }),
          y: makeScale({
            beginAtZero: true,
            title: {
              display: true,
              text: translate('charts.c1.yTitle', null, lang)
            }
          })
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: function (context) {
                return ' ' + formatNumber(context.parsed.y, 0, lang) + ' ' + unit;
              }
            }
          }
        }
      }
    });
  }

  function renderC2() {
    var lang = state.lang;
    var data = state.data.componentes;
    var unit = state.data.meta.unidades.fenoles_mg_kg;
    var components = ['WK', 'CT', 'CW'];

    createChart('c2', {
      type: 'bar',
      data: {
        labels: components,
        datasets: [{
          label: translate('testa.table2.thFenoles', null, lang),
          data: components.map(function (name) {
            return data[name];
          }),
          backgroundColor: [COLORS.marronClaro, COLORS.marronCascara, COLORS.doradoAceite],
          hoverBackgroundColor: [COLORS.marronCascara, '#4A322C', COLORS.doradoClaro],
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 46
        }]
      },
      options: {
        indexAxis: 'y',
        scales: {
          x: makeScale({
            type: 'logarithmic',
            min: 10,
            max: 10000,
            title: {
              display: true,
              text: translate('charts.c2.xTitle', null, lang)
            },
            ticks: {
              callback: function (value) {
                return formatNumber(value, 0, lang);
              }
            },
            afterBuildTicks: function (axis) {
              axis.ticks = [10, 100, 1000, 10000].map(function (value) {
                return { value: value };
              });
            }
          }),
          y: makeScale({
            grid: { display: false },
            ticks: {
              color: '#3B3530',
              font: { size: 12, weight: '800' }
            }
          })
        },
        plugins: {
          tooltip: {
            callbacks: {
              title: function (items) {
                var name = items[0].label;
                var key = COMPONENT_KEYS[name];
                return key ? translate(key, null, lang) : name;
              },
              label: function (context) {
                return ' ' + formatNumber(context.parsed.x, 0, lang) + ' ' + unit;
              }
            }
          }
        }
      }
    });
  }

  function renderC3() {
    var lang = state.lang;
    var study = state.data.segundo_estudio;
    var unit = state.data.meta.unidades.fenoles_mg_100g;
    var labels = study.map(function (item) {
      return item.aceite;
    });

    createChart('c3', {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: translate('charts.c3.yTitle', null, lang),
          data: study.map(function (item) {
            return item.fenoles;
          }),
          backgroundColor: [COLORS.marronClaro, COLORS.doradoAceite, COLORS.verdeHoja],
          hoverBackgroundColor: [COLORS.marronCascara, COLORS.doradoClaro, COLORS.verdePalma],
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 78
        }]
      },
      options: {
        scales: {
          x: makeScale({
            grid: { display: false },
            ticks: {
              color: '#3B3530',
              font: { size: 12, weight: '800' }
            }
          }),
          y: makeScale({
            beginAtZero: true,
            title: {
              display: true,
              text: translate('charts.c3.yTitle', null, lang)
            }
          })
        },
        plugins: {
          tooltip: {
            callbacks: {
              title: function (items) {
                var oil = labels[items[0].dataIndex];
                var key = OIL_LEGEND_KEYS[oil];
                return key ? translate(key, null, lang) : oil;
              },
              label: function (context) {
                return ' ' + formatNumber(context.parsed.y, 2, lang) + ' ' + unit;
              }
            }
          }
        }
      }
    });
  }

  function renderC4() {
    var lang = state.lang;
    var oils = ['AVCC', 'AVCHM', 'AVCAP'];
    var first = oils.map(function (oil) {
      return getReductionValue('80 °C 5 días', oil);
    });
    var second = oils.map(function (oil) {
      return getReductionValue('100/120 °C 24 h', oil);
    });

    createChart('c4', {
      type: 'bar',
      data: {
        labels: oils,
        datasets: [
          {
            label: translate('charts.c4.s1', null, lang),
            data: first,
            backgroundColor: COLORS.marronClaro,
            hoverBackgroundColor: COLORS.marronCascara,
            borderRadius: 6,
            borderSkipped: false,
            maxBarThickness: 44
          },
          {
            label: translate('charts.c4.s2', null, lang),
            data: second,
            backgroundColor: COLORS.verdeHoja,
            hoverBackgroundColor: COLORS.verdePalma,
            borderRadius: 6,
            borderSkipped: false,
            maxBarThickness: 44
          }
        ]
      },
      options: {
        scales: {
          x: makeScale({
            grid: { display: false },
            ticks: {
              color: '#3B3530',
              font: { size: 12, weight: '800' }
            }
          }),
          y: makeScale({
            beginAtZero: true,
            suggestedMax: 80,
            title: {
              display: true,
              text: translate('charts.c4.yTitle', null, lang)
            },
            ticks: {
              callback: function (value) {
                return formatNumber(value, 0, lang) + ' %';
              }
            }
          })
        },
        plugins: {
          tooltip: {
            filter: function (item) {
              return item.raw !== null && item.raw !== undefined;
            },
            callbacks: {
              title: function (items) {
                var oil = items[0].label;
                var key = OIL_TABLE_KEYS[oil];
                return key ? translate(key, null, lang) : oil;
              },
              label: function (context) {
                return ' ' + context.dataset.label + ': ' +
                  formatNumber(context.parsed.y, 2, lang) + ' %';
              }
            }
          }
        }
      }
    });
  }

  function getFloatingRange(context) {
    var raw = context.raw;
    if (Array.isArray(raw)) {
      return [Number(raw[0]), Number(raw[1])];
    }
    if (raw && typeof raw === 'object' && raw.x !== undefined) {
      if (Array.isArray(raw.x)) {
        return [Number(raw.x[0]), Number(raw.x[1])];
      }
    }
    var parsed = context.parsed || {};
    if (parsed._custom && typeof parsed._custom === 'object') {
      return [Number(parsed._custom.start), Number(parsed._custom.end)];
    }
    var value = Number(parsed.x);
    return [value, value];
  }

  function renderC5() {
    var lang = state.lang;
    var groups = state.data.actividad_divulgativa;
    var labels = groups.map(function (item) {
      return item.grupo;
    });
    var ranges = groups.map(function (item) {
      return [item.min, item.max];
    });

    createChart('c5', {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: translate('charts.c5.series', null, lang),
          data: ranges,
          backgroundColor: [COLORS.verdeHoja, COLORS.doradoAceite, COLORS.marronClaro],
          hoverBackgroundColor: [COLORS.verdePalma, COLORS.doradoClaro, COLORS.marronCascara],
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 42
        }]
      },
      options: {
        indexAxis: 'y',
        scales: {
          x: makeScale({
            min: 0,
            max: 100,
            title: {
              display: true,
              text: translate('charts.c5.xTitle', null, lang)
            },
            ticks: {
              stepSize: 20,
              callback: function (value) {
                return formatNumber(value, 0, lang) + ' %';
              }
            }
          }),
          y: makeScale({
            grid: { display: false },
            ticks: {
              color: '#3B3530',
              font: { size: 12, weight: '800' }
            }
          })
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: function (context) {
                var range = getFloatingRange(context);
                return ' ' + formatNumber(range[0], 0, lang) + '–' +
                  formatNumber(range[1], 0, lang) + ' %';
              }
            }
          }
        }
      }
    });
  }

  function renderCharts() {
    var Chart = getChartLib();
    if (!Chart || !state.data) {
      destroyAllCharts();
      showAllFallbacks();
      return;
    }
    setupChartDefaults(Chart);
    renderC1();
    renderC2();
    renderC3();
    renderC4();
    renderC5();
  }

  /* ------------------------------------------------------------------------
     Carga de datos y arranque
     ------------------------------------------------------------------------ */
  function handleDataFailure() {
    state.data = null;
    destroyAllCharts();
    showAllFallbacks();
  }

  function loadData() {
    if (typeof window.fetch !== 'function') {
      handleDataFailure();
      return;
    }

    var dataPromise = window.fetch('assets/data.json?v=20261225b', { cache: 'no-cache' })
      .then(function (response) {
        if (!response.ok) {
          throw new Error('HTTP ' + response.status);
        }
        return response.json();
      });

    var fontsPromise = (document.fonts && document.fonts.ready)
      ? document.fonts.ready
      : Promise.resolve();

    Promise.all([dataPromise, fontsPromise])
      .then(function (results) {
        var data = results[0];
        if (!data || typeof data !== 'object') {
          throw new Error('Datos no válidos');
        }
        state.data = data;
        rebuildFallbacks();
        renderCharts();
      })
      .catch(function () {
        handleDataFailure();
      });
  }

  function init() {
    state.lang = readStoredLang();
    applyI18n(state.lang);
    updateLangButtons(state.lang);
    bindLanguageButtons();
    bindMenu();
    bindScrollUI();
    loadData();
  }

  init();
})();
