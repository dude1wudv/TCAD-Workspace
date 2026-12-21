import { icon } from './icons.js';
import { getLang } from './i18n.js';

const KEYBOARD_MODALITY_KEYS = new Set([
  'Tab', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
  'Home', 'End', 'Enter', ' ', 'Spacebar', 'Escape', '/'
]);

const INTERACTIVE_SELECTOR = [
  'a', 'button', 'summary', '[role="button"]', '[role="tab"]', '[tabindex]',
  'input', 'textarea', 'select',
  'md-filled-button', 'md-filled-tonal-button', 'md-outlined-button', 'md-text-button',
  'md-icon-button', 'md-fab', 'md-assist-chip', 'md-filter-chip', 'md-switch',
  'md-list-item', 'md-outlined-text-field'
].join(',');

function isEditableElement(el) {
  if (!el || typeof el !== 'object') return false;
  const tag = (el.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'MD-OUTLINED-TEXT-FIELD') {
    return true;
  }
  return Boolean(el.isContentEditable);
}

let focusModalityInitialized = false;

export function isKeyboardModality() {
  return document.documentElement.dataset.inputModality === 'keyboard';
}

export function initFocusModality() {
  document.documentElement.classList.add('js');
  if (focusModalityInitialized) return;
  focusModalityInitialized = true;
  const root = document.documentElement;
  if (!root.dataset.inputModality) root.dataset.inputModality = 'pointer';

  const blurActiveIfNonEditable = () => {
    const active = document.activeElement;
    if (active && active !== document.body && active !== root && !isEditableElement(active)) {
      if (typeof active.blur === 'function') active.blur();
    }
  };

  const markPointer = event => {
    root.dataset.inputModality = 'pointer';
    const target = event?.target instanceof Element ? event.target : null;
    if (!target || !target.closest(INTERACTIVE_SELECTOR)) blurActiveIfNonEditable();
  };

  document.addEventListener('pointerdown', markPointer, true);
  document.addEventListener('mousedown', markPointer, true);
  document.addEventListener('touchstart', markPointer, { capture: true, passive: true });
  document.addEventListener('click', () => {
    if (root.dataset.inputModality === 'pointer') queueMicrotask(blurActiveIfNonEditable);
  }, false);
  document.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (KEYBOARD_MODALITY_KEYS.has(event.key)) root.dataset.inputModality = 'keyboard';
  }, true);
  window.addEventListener('blur', blurActiveIfNonEditable);
}

export function animateCountUp(el, target, { suffix = '', duration = 800 } = {}) {
  if (!el) return;
  const end = Number(target);
  if (!Number.isFinite(end)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = `${end}${suffix}`;
    return;
  }
  const start = Math.max(0, Math.round(end * 0.35));
  const t0 = performance.now();
  const step = now => {
    const p = Math.min(1, (now - t0) / duration);
    const eased = (1 - Math.cos(Math.PI * p)) / 2;
    el.textContent = `${Math.round(start + (end - start) * eased)}${suffix}`;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function getInitialLang(defaultLang = 'en') {
  return getLang(defaultLang);
}

export function getInitialTheme() {
  const docTheme = document.documentElement.dataset.theme;
  if (docTheme === 'dark' || docTheme === 'light') return docTheme;
  return 'dark';
}

export function applyTheme(theme) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = normalized;
  try {
    localStorage.setItem('xjtu-theme', normalized);
    localStorage.setItem('xjtu-status-theme', normalized);
  } catch { /* Keep the current page usable when storage is disabled. */ }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--surface').trim());
  return normalized;
}

const navCopy = {
  zh: {
    brandSub: 'DRAM SEE',
    portal: '主门户',
    research: '研究',
    desk: '研究台',
    game: '翻转档案',
    results: '实证图谱',
    evidence: '科学账本',
    workflow: '研究流程',
    docs: '技术文档',
    status: '服务状态',
    themeToDark: '切换暗色主题',
    themeToLight: '切换亮色主题',
    langSwitch: 'Switch to English',
    langBadge: 'EN',
    menuOpen: '打开导航菜单',
    menuTitle: '导航',
    menuClose: '关闭',
    footerTitle: 'AI辅助下的DRAM存储器单粒子效应评估研究',
    footerDesc: '围绕 Geant4 核非弹性输运、Sentaurus TCAD 混合模式器件响应、R→A→F 物理约束预测网络与 server-codex-v2 自主调度的公开研究门户。',
    footerNav: '站点入口',
    footerBoundary: '公开数据与科学口径',
    footerBoundaryText: '严格区分工程归档、求解完成、科学验收与统计资格；服务器与虚拟机三层磁盘/内存余量互不相加；内部 run_id、路径与封存留出明细保持离线保密。',
    footerCopy: 'tcad.xjtu.shop · 只读公开研究门户',
    footerCopyPortal: 'www.xjtu.shop · 公开研究主门户',
    footerEdition: 'XJTU · DRAM SEE Research'
  },
  en: {
    brandSub: 'DRAM SEE',
    portal: 'Portal',
    research: 'Research',
    desk: 'Research desk',
    game: 'Flip Archive',
    results: 'Figures',
    evidence: 'Ledger',
    workflow: 'Workflow',
    docs: 'Docs',
    status: 'Status',
    themeToDark: 'Switch to dark theme',
    themeToLight: 'Switch to light theme',
    langSwitch: '切换至简体中文',
    langBadge: '中',
    menuOpen: 'Open navigation menu',
    menuTitle: 'Navigation',
    menuClose: 'Close',
    footerTitle: 'AI-Assisted Assessment of Single-Event Effects in DRAM Memories',
    footerDesc: 'Public research portal covering Geant4 inelastic transport, Sentaurus TCAD mixed-mode device response, R→A→F physics-constrained prediction, and server-codex-v2 autonomy.',
    footerNav: 'Navigation',
    footerBoundary: 'Public Redaction & Scientific Frame',
    footerBoundaryText: 'Strictly separates collected, solved, accepted, and statistics-eligible counts; three-layer server/VM storage & memory capacities are never summed; internal run IDs, paths, and sealed holdout details remain private.',
    footerCopy: 'tcad.xjtu.shop · Read-only Public Research Portal',
    footerCopyPortal: 'www.xjtu.shop · Public Research Portal',
    footerEdition: 'XJTU · DRAM SEE Research'
  }
};

export function renderTopbar({ activePage, activeSection = 'overview', lang, theme }) {
  const c = navCopy[lang];
  const isPortal = activePage === 'portal';
  const isDocs = activePage === 'docs';
  const containerClass = isDocs ? 'docs-shell' : 'shell';
  const brandName = isPortal ? 'xjtu.shop' : 'DRAM SEE';

  const links = isPortal
    ? [
        { key: 'research', href: 'https://tcad.xjtu.shop/', label: c.research, active: false, external: false },
        { key: 'desk', href: 'https://tcad.xjtu.shop/desk/', label: c.desk, active: false, external: false },
        { key: 'workflow', href: 'https://tcad.xjtu.shop/workflow/', label: c.workflow, active: false, external: false },
        { key: 'docs', href: 'https://tcad.xjtu.shop/docs/', label: c.docs, active: false, external: false },
        { key: 'game', href: 'https://tcad.xjtu.shop/game/', label: c.game, active: false, external: false },
        { key: 'status', href: 'https://status.xjtu.shop/', label: c.status, active: false, external: false }
      ]
    : [
        { key: 'overview', href: '/', label: c.research, active: activePage === 'home' && activeSection !== 'evidence', external: false },
        { key: 'desk', href: '/desk/', label: c.desk, active: activePage === 'desk', external: false },
        { key: 'workflow', href: '/workflow/', label: c.workflow, active: activePage === 'workflow', external: false },
        { key: 'docs', href: '/docs/', label: c.docs, active: activePage === 'docs', external: false },
        { key: 'game', href: 'https://tcad.xjtu.shop/game/', label: c.game, active: false, external: false },
        { key: 'status', href: 'https://status.xjtu.shop/', label: c.status, active: false, external: true }
      ];

  const themeLabel = theme === 'dark' ? c.themeToLight : c.themeToDark;
  const themeIcon = theme === 'dark' ? 'sun' : 'moon';

  return `
    <header class="topbar">
      <div class="${containerClass} topbar-inner liquid-control">
        <a class="brand" href="/">
          <svg class="lab-mark" viewBox="0 0 34 34" aria-hidden="true">
            <path d="M1 21 17 29 33 21v4L17 33 1 25z" fill="currentColor"/>
            <path d="M1 14 17 22 33 14v4L17 26 1 18z" fill="currentColor" opacity=".62"/>
            <path d="M1 10 17 2 33 10 17 18z" fill="currentColor"/>
            <path d="M11 10h4l2-3 2 6 2-3h3" stroke="var(--on-primary)" stroke-width="1.35" fill="none" stroke-linejoin="round"/>
          </svg>
          <span class="brand-name">${brandName}</span>
        </a>
        <nav class="desktop-nav" aria-label="${escapeHtml(c.menuTitle)}">
          ${links.map(link => `
            <a href="${link.href}" data-nav-key="${link.key}" class="${link.active ? 'is-active' : ''}" ${link.active ? 'aria-current="page"' : ''} ${link.external ? 'target="_blank" rel="noopener"' : ''}>
              ${escapeHtml(link.label)}
              ${link.external ? icon('external') : ''}
            </a>
          `).join('')}
        </nav>
        <div class="topbar-actions">
          <button type="button" class="icon-btn" id="themeButton" aria-label="${escapeHtml(themeLabel)}" title="${escapeHtml(themeLabel)}">
            ${icon(themeIcon)}
          </button>
          <button type="button" class="icon-btn" id="languageButton" aria-label="${escapeHtml(c.langSwitch)}" title="${escapeHtml(c.langSwitch)}">
            <span class="language-icon">${escapeHtml(c.langBadge)}</span>
          </button>
          <button type="button" class="icon-btn menu-trigger" id="mobileMenuButton" aria-haspopup="dialog" aria-controls="mobileNavDialog" aria-label="${escapeHtml(c.menuOpen)}" title="${escapeHtml(c.menuOpen)}">
            ${icon('menu')}
          </button>
        </div>
      </div>
      <div class="reading-progress-bar" id="readingProgress" aria-hidden="true"></div>
    </header>
    <dialog id="mobileNavDialog" class="ed-dialog mobile-nav-dialog" aria-label="${escapeHtml(c.menuTitle)}">
      <div class="ed-dialog-head">
        <span class="ed-dialog-title">${escapeHtml(c.menuTitle)}</span>
        <button type="button" class="icon-btn" id="mobileNavClose" aria-label="${escapeHtml(c.menuClose)}">
          ${icon('close')}
        </button>
      </div>
      <div class="ed-dialog-body">
        <nav class="mobile-nav-list" aria-label="${escapeHtml(c.menuTitle)}">
          ${links.map(link => `
            <a class="mobile-nav-item ${link.active ? 'is-active' : ''}" href="${link.href}" ${link.active ? 'aria-current="page"' : ''} ${link.external ? 'target="_blank" rel="noopener"' : ''} data-mobile-nav-link data-nav-key="${link.key}">
              <span>${escapeHtml(link.label)}</span>
              ${link.external ? icon('external') : ''}
            </a>
          `).join('')}
        </nav>
      </div>
    </dialog>
  `;
}

export function setTopbarActive(key) {
  document.querySelectorAll('.desktop-nav a[data-nav-key], [data-mobile-nav-link]').forEach(el => {
    const active = el.dataset.navKey === key;
    el.classList.toggle('is-active', active);
    if (active) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
}

export function bindTopbar({ onToggleLang, onToggleTheme, onSectionClick }) {
  const themeBtn = document.querySelector('#themeButton');
  const langBtn = document.querySelector('#languageButton');
  const menuBtn = document.querySelector('#mobileMenuButton');
  const dialog = document.querySelector('#mobileNavDialog');
  const closeBtn = document.querySelector('#mobileNavClose');

  const openDialog = () => {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else if (typeof dialog.show === 'function') {
      dialog.show();
    }
  };
  const closeDialog = () => {
    if (dialog?.open) dialog.close();
  };

  themeBtn?.addEventListener('click', () => {
    const restoreFocus = isKeyboardModality();
    onToggleTheme();
    if (restoreFocus) document.querySelector('#themeButton')?.focus({ preventScroll: true });
  });
  langBtn?.addEventListener('click', () => {
    const restoreFocus = isKeyboardModality();
    onToggleLang();
    if (restoreFocus) document.querySelector('#languageButton')?.focus({ preventScroll: true });
  });
  menuBtn?.addEventListener('click', openDialog);
  closeBtn?.addEventListener('click', closeDialog);
  dialog?.addEventListener('click', event => {
    if (event.target === dialog) closeDialog();
  });

  if (onSectionClick) {
    document.querySelectorAll('.desktop-nav a[data-nav-key], [data-mobile-nav-link]').forEach(el => {
      const key = el.dataset.navKey;
      if (['overview', 'results', 'architecture', 'evidence'].includes(key)) {
        el.addEventListener('click', event => {
          event.preventDefault();
          closeDialog();
          onSectionClick(key);
        });
      } else {
        el.addEventListener('click', closeDialog);
      }
    });
  } else {
    dialog?.querySelectorAll('[data-mobile-nav-link]').forEach(item => {
      item.addEventListener('click', closeDialog);
    });
  }
}

let progressListener;
export function bindReadingProgress() {
  progressListener?.abort();
  progressListener = new AbortController();
  const bar = document.querySelector('#readingProgress');
  if (!bar) return;
  const update = () => {
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / max));
    bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };
  window.addEventListener('scroll', update, { passive: true, signal: progressListener.signal });
  update();
}

export function renderFooter({ lang, activePage }) {
  const c = navCopy[lang];
  const isPortal = activePage === 'portal';
  const isDocs = activePage === 'docs';
  const prefix = activePage === 'home' ? '' : '/';
  const containerClass = isDocs ? 'docs-shell' : 'shell';
  const footerLinks = isPortal
    ? `
      <a href="https://www.xjtu.shop/">${escapeHtml(c.portal)}</a>
      <a href="https://tcad.xjtu.shop/">${escapeHtml(c.research)}</a>
      <a href="https://tcad.xjtu.shop/desk/">${escapeHtml(c.desk)}</a>
      <a href="https://tcad.xjtu.shop/workflow/">${escapeHtml(c.workflow)}</a>
      <a href="https://tcad.xjtu.shop/docs/">${escapeHtml(c.docs)}</a>
      <a href="https://tcad.xjtu.shop/game/">${escapeHtml(c.game)}</a>
      <a href="https://status.xjtu.shop/">${escapeHtml(c.status)}</a>
    `
    : `
      <a href="https://www.xjtu.shop/">${escapeHtml(c.portal)}</a>
      <a href="${prefix}#results">${escapeHtml(c.results)}</a>
      <a href="${prefix}#evidence">${escapeHtml(c.evidence)}</a>
      <a href="/desk/">${escapeHtml(c.desk)}</a>
      <a href="/workflow/">${escapeHtml(c.workflow)}</a>
      <a href="/docs/">${escapeHtml(c.docs)}</a>
      <a href="https://tcad.xjtu.shop/game/">${escapeHtml(c.game)}</a>
      <a href="https://status.xjtu.shop/" target="_blank" rel="noopener">${escapeHtml(c.status)} ${icon('external')}</a>
    `;
  return `
    <footer class="site-footer">
      <div class="${containerClass}">
        <div class="footer-grid">
          <div class="footer-brand">
            <div class="brand">
              <span class="brand-name">${escapeHtml(c.footerTitle)}</span>
            </div>
            <p>${escapeHtml(c.footerDesc)}</p>
          </div>
          <div class="footer-col">
            <h3>${escapeHtml(c.footerNav)}</h3>
            ${footerLinks}
          </div>
          <div class="footer-col">
            <h3>${escapeHtml(c.footerBoundary)}</h3>
            <p class="footer-boundary-text">${escapeHtml(c.footerBoundaryText)}</p>
          </div>
        </div>
        <div class="footer-bottom">
          <span>${escapeHtml(isPortal ? c.footerCopyPortal : c.footerCopy)}</span>
          <span>${escapeHtml(c.footerEdition)}</span>
        </div>
      </div>
    </footer>
  `;
}
