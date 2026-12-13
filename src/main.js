// --- 0. Импорт библиотек ---
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import JSZip from 'jszip';
import { routeMeta, toolSeoHtml, FAQ, BASE } from './seo.js';

// Настройка воркера для pdfjs
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

// Счётчик посещений без cookie (goatcounter.com). Впишите сюда имя своего аккаунта, например 'pdfforge' — и он включится.
const GOATCOUNTER = '';
function initStats() {
  if (!GOATCOUNTER) return;
  const s = document.createElement('script');
  s.async = true;
  s.dataset.goatcounter = `https://${GOATCOUNTER}.goatcounter.com/count`;
  s.dataset.goatcounterSettings = '{"no_onload":true}';
  s.src = 'https://gc.zgo.at/count.js';
  s.onload = () => track(currentPath());
  document.head.appendChild(s);
}
function track(path, event) {
  const gc = window.goatcounter;
  if (gc && gc.count) gc.count(event ? { path: path, title: path, event: true } : { path: path === '/' ? '/' : path + '/' });
}

// Адреса сайта: обычные ссылки вида /pdfforge/tools/merge-pdf/ вместо #
const L = (p = '') => BASE + (p ? p.replace(/\/?$/, '/') : '');
function currentPath() {
  let p = decodeURIComponent(location.pathname);
  if (p === BASE.slice(0, -1)) p = BASE;
  if (p.startsWith(BASE)) p = '/' + p.slice(BASE.length);
  return p.replace(/\/+$/, '') || '/';
}

// --- 1. Данные ---
const toolsData = [
  { id: 'merge-pdf', title: 'Объединить PDF', desc: 'Соберите несколько PDF-документов в один файл в нужном порядке.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-3"/><path d="M12 3v18"/><path d="M8 12h8"/></svg>` },
  { id: 'split-pdf', title: 'Извлечь страницы', desc: 'Выберите нужные страницы и сохраните их в один новый файл.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/></svg>` },
  { id: 'compress-pdf', title: 'Сжать PDF', desc: 'Уменьшите размер документа с контролем качества.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9l4-4 4 4"/><path d="M16 15l-4 4-4-4"/><path d="M12 3v18"/></svg>` },
  { id: 'pdf-to-jpg', title: 'PDF в JPG', desc: 'Преобразуйте страницы PDF в изображения.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>` },
  { id: 'jpg-to-pdf', title: 'JPG в PDF', desc: 'Создайте PDF из изображений.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m8 17 4 4 4-4"/></svg>` },
  { id: 'rotate-pdf', title: 'Повернуть PDF', desc: 'Поверните страницы на 90 градусов.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>` },
  { id: 'number-pages', title: 'Нумерация страниц', desc: 'Добавьте номера страниц: для курсовых, приложений и сборников документов.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>` },
  { id: 'delete-pages', title: 'Удалить страницы', desc: 'Отметьте лишние страницы и уберите их из документа.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>` },
  { id: 'reorder-pages', title: 'Переставить страницы', desc: 'Меняйте порядок страниц перетаскиванием или стрелками.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>` },
  { id: 'watermark-pdf', title: 'Водяной знак', desc: 'Добавьте на страницы надпись: «Копия», «Черновик» или свой текст.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>` },
  { id: 'sign-pdf', title: 'Подпись и печать', desc: 'Поставьте на PDF картинку подписи или печати на нужную страницу.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>` },
  { id: 'extract-text', title: 'Извлечь текст', desc: 'Достаньте текст из PDF и скачайте его файлом .txt.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>` },
  { id: 'split-parts', title: 'Разделить на части', desc: 'Разрежьте PDF по N страниц или по своим диапазонам, результат придёт ZIP-архивом.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>` },
  { id: 'crop-pdf', title: 'Обрезать поля', desc: 'Уберите лишние поля у страниц, например у сканов.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.13 1L6 16a2 2 0 0 0 2 2h15"/><path d="M1 6.13L16 6a2 2 0 0 1 2 2v15"/></svg>` },
  { id: 'ocr-pdf', title: 'Распознать текст', desc: 'Достаньте текст со скана или фото: скопируйте его или скачайте. Можно получить и PDF с поиском (OCR).', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12"/></svg>` },
];

// --- 2. Компоненты страниц ---
const pages = {
  home: () => `
    <div class="page-enter">
      <section class="hero section-with-bg">
        <div class="bg-graphic hero-bg">
          <svg viewBox="0 0 800 800" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <circle class="hero-ripple" cx="400" cy="400" r="180"/>
            <circle class="hero-ripple hero-ripple--2" cx="400" cy="400" r="180"/>
            <circle class="hero-core" cx="400" cy="400" r="180"/>
            <g class="hero-orbit hero-orbit--outer">
              <circle class="hero-ring hero-ring--outer" cx="400" cy="400" r="380"/>
              <circle class="hero-dot" cx="400" cy="20" r="6"/>
              <circle class="hero-dot" cx="400" cy="780" r="4"/>
            </g>
            <g class="hero-orbit hero-orbit--inner">
              <circle class="hero-ring hero-ring--inner" cx="400" cy="400" r="280"/>
              <circle class="hero-dot" cx="120" cy="400" r="5"/>
              <circle class="hero-dot" cx="680" cy="400" r="3"/>
            </g>
          </svg>
        </div>
        <div class="container">
          <h1 class="hero__title">Работайте с PDF <br><span>без лишних усилий</span></h1>
          <p class="section-subtitle">Бесплатные инструменты для объединения, сжатия и конвертации документов. Всё происходит прямо в вашем браузере.</p>
          <a href="${L('tools')}" class="btn">Начать работу</a>
        </div>
      </section>
      
      <section class="section">
        <div class="container">
          <h2 class="section-title">Почему PDFForge?</h2>
          <p class="section-subtitle">Мы создали сервис, которым пользуемся сами. И вот почему он вам понравится.</p>
          <div class="tools-grid" style="grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));">
            <div class="tool-card" style="cursor: default;">
              <span class="tool-card__icon"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg></span>
              <h3 class="tool-card__title">Мгновенная работа</h3>
              <p class="tool-card__desc">Никаких очередей на сервере и долгих загрузок. Мы используем мощь вашего устройства для обработки файлов за доли секунды.</p>
            </div>
            <div class="tool-card" style="cursor: default;">
              <span class="tool-card__icon"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg></span>
              <h3 class="tool-card__title">Полная конфиденциальность</h3>
              <p class="tool-card__desc">Ваши файлы не загружаются в интернет. Мы физически не имеем к ним доступа. Всё происходит в вашем браузере.</p>
            </div>
            <div class="tool-card" style="cursor: default;">
              <span class="tool-card__icon"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></span>
              <h3 class="tool-card__title">Бесплатно навсегда</h3>
              <p class="tool-card__desc">Мы не берем плату за базовые функции, не требуем регистрации и не показываем навязчивую рекламу.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="steps-section">
        <div class="container">
          <h2 class="section-title">Как это работает</h2>
          <p class="section-subtitle">Три простых шага до готового документа.</p>
          <div class="steps-grid">
            <div class="step-item"><div class="step-number">01</div><h3>Выберите инструмент</h3><p>Найдите нужную функцию в нашем каталоге инструментов.</p></div>
            <div class="step-item"><div class="step-number">02</div><h3>Загрузите файл</h3><p>Перетащите документ в окно браузера. Файл останется на вашем устройстве.</p></div>
            <div class="step-item"><div class="step-number">03</div><h3>Скачайте результат</h3><p>Мгновенно получите обработанный файл. Никаких водяных знаков.</p></div>
          </div>
        </div>
      </section>

      <section class="section" style="padding-top: 0;">
        <div class="container">
          <h2 class="section-title">Где это пригодится?</h2>
          <p class="section-subtitle">Наши инструменты решают реальные задачи каждый день.</p>
          <div class="tools-grid" style="grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));">
            <div class="tool-card" style="cursor: default; background: transparent; border: none; padding: 0;">
              <h3 class="tool-card__title" style="color: var(--accent);">Для учебы</h3>
              <p class="tool-card__desc">Студенты часто сканируют конспекты и лекции. Объедините разрозненные страницы в один аккуратный PDF перед отправкой преподавателю.</p>
            </div>
            <div class="tool-card" style="cursor: default; background: transparent; border: none; padding: 0;">
              <h3 class="tool-card__title" style="color: var(--accent);">Для работы</h3>
              <p class="tool-card__desc">Юристы и бухгалтеры работают с договорами. Сожмите тяжелый документ, чтобы он легко отправился по почте, или разделите его на части.</p>
            </div>
            <div class="tool-card" style="cursor: default; background: transparent; border: none; padding: 0;">
              <h3 class="tool-card__title" style="color: var(--accent);">Для быта</h3>
              <p class="tool-card__desc">Нужно распечатать билеты или инструкцию? Конвертируйте страницы в JPG для удобного просмотра на телефоне или подготовьте файл к печати.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="cta-section">
        <h2 class="cta-title">Готовы начать?</h2>
        <a href="${L('tools')}" class="cta-btn">Перейти к инструментам</a>
      </section>
    </div>
  `,
  tools: () => `
    <div class="page-enter section-with-bg">
      <div class="bg-graphic tools-bg" aria-hidden="true">
        <span class="tools-bg__grid"></span>
        <span class="tools-bg__scan"></span>
      </div>
      <div class="container section">
        <h1 class="section-title">Все инструменты</h1>
        <p class="section-subtitle">Выберите нужный инструмент для работы с вашим документом.</p>
        <div class="tools-grid">
          ${toolsData.map(tool => `
            <a href="${L('tools/' + tool.id)}" class="tool-card">
              <span class="tool-card__icon">${tool.icon}</span>
              <h3 class="tool-card__title">${tool.title}</h3>
              <p class="tool-card__desc">${tool.desc}</p>
            </a>
          `).join('')}
        </div>
      </div>
    </div>
  `,
  about: () => `
    <div class="page-enter section-with-bg">
      <div class="bg-graphic about-bg">
        <svg viewBox="0 0 1440 360" preserveAspectRatio="none" aria-hidden="true">
          <g class="wave-bob wave-bob--1"><g class="wave-slide wave-slide--1">
            <path class="wave-fill" d="M0,150 Q180,80 360,150 T720,150 T1080,150 T1440,150 T1800,150 T2160,150 T2520,150 T2880,150 L2880,360 L0,360 Z" fill-opacity="0.07"/>
            <path class="wave-line" d="M0,150 Q180,80 360,150 T720,150 T1080,150 T1440,150 T1800,150 T2160,150 T2520,150 T2880,150" stroke-opacity="0.75"/>
          </g></g>
          <g class="wave-bob wave-bob--2"><g class="wave-slide wave-slide--2">
            <path class="wave-fill" d="M0,200 Q120,150 240,200 T480,200 T720,200 T960,200 T1200,200 T1440,200 T1680,200 T1920,200 T2160,200 T2400,200 T2640,200 T2880,200 L2880,360 L0,360 Z" fill-opacity="0.06"/>
            <path class="wave-line" d="M0,200 Q120,150 240,200 T480,200 T720,200 T960,200 T1200,200 T1440,200 T1680,200 T1920,200 T2160,200 T2400,200 T2640,200 T2880,200" stroke-opacity="0.55"/>
          </g></g>
          <g class="wave-bob wave-bob--3"><g class="wave-slide wave-slide--3">
            <path class="wave-fill" d="M0,250 Q90,216 180,250 T360,250 T540,250 T720,250 T900,250 T1080,250 T1260,250 T1440,250 T1620,250 T1800,250 T1980,250 T2160,250 T2340,250 T2520,250 T2700,250 T2880,250 L2880,360 L0,360 Z" fill-opacity="0.05"/>
            <path class="wave-line" d="M0,250 Q90,216 180,250 T360,250 T540,250 T720,250 T900,250 T1080,250 T1260,250 T1440,250 T1620,250 T1800,250 T1980,250 T2160,250 T2340,250 T2520,250 T2700,250 T2880,250" stroke-opacity="0.4"/>
          </g></g>
        </svg>
      </div>
      <div class="container section">
        <h1 class="section-title">О сервисе</h1>
        <div class="about-intro">
          <p>PDFForge — это независимый опенсорсный проект, созданный энтузиастами. Мы устали от сайтов, которые заставляют регистрироваться, показывают рекламу и загружают конфиденциальные файлы на неизвестные серверы.</p>
          <p>Наш подход отличается: мы используем современные веб-технологии, чтобы все операции происходили локально в вашем браузере.</p>
        </div>
        <div class="principles-grid">
          <div class="principle-card"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg><h3>Безопасность</h3><p>Файлы не передаются по сети. Всё обрабатывается локально в вашем браузере.</p></div>
          <div class="principle-card"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg><h3>Скорость</h3><p>Обработка происходит мгновенно, без ожидания загрузки на сервер.</p></div>
          <div class="principle-card"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"></path><path d="M2 17l10 5 10-5"></path><path d="M2 12l10 5 10-5"></path></svg><h3>Доступность</h3><p>Работает на любом устройстве с современным браузером.</p></div>
        </div>
        <div class="stats-grid">
          <div class="stat-item"><h4>0%</h4><p>Данных уходит на сервер</p></div>
          <div class="stat-item"><h4>100%</h4><p>Бесплатно и без лимитов</p></div>
          <div class="stat-item"><h4>24/7</h4><p>Доступность сервиса</p></div>
        </div>
        <div class="tech-stack">
          <h3>Технологии под капотом</h3>
          <p style="color: var(--text-muted); margin-bottom: 30px;">Мы используем только современные и безопасные инструменты.</p>
          <div class="tech-tags"><span class="tech-tag">Vanilla JS</span><span class="tech-tag">Vite</span><span class="tech-tag">pdf-lib</span><span class="tech-tag">Canvas API</span><span class="tech-tag">pdf.js</span></div>
        </div>
      </div>
    </div>
  `,
  faq: () => `
    <div class="page-enter section-with-bg">
      <div class="bg-graphic faq-bg">
        <svg viewBox="0 0 1000 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g transform="translate(500 500) scale(0.8)">
            <circle class="faq-ripple" r="300"/>
            <circle class="faq-ripple faq-ripple--2" r="300"/>
            <g class="faq-turn faq-plus"><rect x="-30" y="-260" width="60" height="520" rx="30"/><rect x="-260" y="-30" width="520" height="60" rx="30"/></g>
          </g>
          <g transform="translate(160 210) scale(0.28)"><g class="faq-float faq-float--1"><g class="faq-spin faq-plus"><rect x="-30" y="-260" width="60" height="520" rx="30"/><rect x="-260" y="-30" width="520" height="60" rx="30"/></g></g></g>
          <g transform="translate(850 790) scale(0.36)"><g class="faq-float faq-float--2"><g class="faq-spin faq-spin--rev faq-plus"><rect x="-30" y="-260" width="60" height="520" rx="30"/><rect x="-260" y="-30" width="520" height="60" rx="30"/></g></g></g>
        </svg>
      </div>
      <div class="container section">
        <h1 class="section-title">Частые вопросы</h1>
        <p class="section-subtitle">Всё, что вы хотели знать о нашем сервисе.</p>
        <div class="faq-wrapper">
          ${FAQ.map(([q, a]) => `<div class="faq-item"><div class="faq-header">${q} <span class="faq-icon">+</span></div><div class="faq-body"><p>${a}</p></div></div>`).join('')}
        </div>
      </div>
    </div>
  `
};

const quickToolsHtml = () => `<section class="section quick-tools"><div class="container"><h2 class="section-title">Выберите инструмент</h2><div class="tools-grid">${toolsData.map(t => `<a href="${L('tools/' + t.id)}" class="tool-card"><span class="tool-card__icon">${t.icon}</span><h3 class="tool-card__title">${t.title}</h3><p class="tool-card__desc">${t.desc}</p></a>`).join('')}</div></div></section>`;
const _home = pages.home;
pages.home = () => _home().replace('<section class="section">', quickToolsHtml() + '<section class="section">');

// --- 3. Роутер ---
const appContent = document.getElementById('app-content');
let selectedPages = [];
let pageTotal = 0;
let pageOrder = [];
let pendingFile = null; // файл, переданный из результата одного инструмента в другой
const NEXT_TOOLS = ['number-pages', 'compress-pdf', 'watermark-pdf', 'sign-pdf', 'merge-pdf'];

function navigate() {
  if (location.hash.startsWith('#/')) { // старые ссылки вида #/tools
    history.replaceState(null, '', L(location.hash.slice(2).replace(/^tool\//, 'tools/')));
  }
  const path = currentPath();
  document.body.classList.remove('menu-open');
  appContent.innerHTML = '';
  selectedPages = []; pageTotal = 0; pageOrder = [];
  
  if (path === '/') appContent.innerHTML = pages.home();
  else if (path === '/tools') appContent.innerHTML = pages.tools();
  else if (path === '/about') appContent.innerHTML = pages.about();
  else if (path === '/faq') { appContent.innerHTML = pages.faq(); setupFaqLogic(); }
  else if (path.startsWith('/tools/')) {
    const toolId = path.split('/')[2];
    const tool = toolsData.find(t => t.id === toolId);
    if (tool) {
      const rule = TOOL_RULES[toolId];

      let splitPreviewHtml = '';
      if (PAGE_MODES[toolId]) {
        splitPreviewHtml = `
          <div class="pages-preview-container" id="pages-preview">
            <div class="pages-preview-header">
              <div class="pages-preview-title" id="preview-title">Загрузка...</div>
              <div class="pages-preview-actions">
                <button class="btn-text" id="select-all">Выбрать все</button>
                <button class="btn-text" id="deselect-all">Снять все</button>
              </div>
            </div>
            <div class="pages-preview-grid" id="pages-grid"></div>
          </div>
        `;
      }

      appContent.innerHTML = `
        <div class="page-enter tool-page">
          <span class="tool-page__icon">${tool.icon}</span>
          <h1 class="tool-page__title">${tool.title}</h1>
          <p class="tool-page__desc">${tool.desc}</p>
          
          <div class="upload-area" onclick="document.getElementById('file-upload').click()">
            <p class="upload-area__text">${rule.hint}</p>
            <input type="file" id="file-upload" ${rule.multi ? 'multiple' : ''} accept="${rule.accept}" />
          </div>
          
          <div class="file-list" id="file-list"></div>
          ${toolOptionsHtml(toolId)}
          ${splitPreviewHtml}
          
          <div class="extract-btn-container">
            <button class="btn" id="action-btn" disabled>${rule.action}</button>
          </div>
        </div>
      `;
      appContent.insertAdjacentHTML('beforeend', toolSeoHtml(toolId, L));
      setupToolLogic(toolId);
    } else {
      appContent.innerHTML = `<div class="page-enter container section" style="text-align: center;"><h1>Инструмент не найден</h1></div>`;
    }
  } else {
    appContent.innerHTML = `<div class="page-enter container section" style="text-align: center;"><h1>404 — Страница не найдена</h1></div>`;
  }
  updateNavLinks(path);
  applySeo(path);
  track(path);
  pendingFile = null;
  window.scrollTo(0, 0);
}

function updateNavLinks(path) {
  document.querySelectorAll('.nav__link').forEach((link) => {
    let lp = new URL(link.href, location.origin).pathname;
    if (lp.startsWith(BASE)) lp = '/' + lp.slice(BASE.length);
    lp = lp.replace(/\/+$/, '') || '/';
    link.classList.toggle('active', lp === path || (lp === '/tools' && path.startsWith('/tools/')));
  });
}

function onLinkClick(e) {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a || a.target || a.hasAttribute('download') || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || !u.pathname.startsWith(BASE) || /\.[a-z0-9]+$/i.test(u.pathname)) return;
  e.preventDefault();
  if (u.pathname !== location.pathname) history.pushState(null, '', u.pathname);
  navigate();
}

// Заголовок, описание и микроразметка для каждой страницы
function applySeo(path) {
  const m = routeMeta(path, L);
  const set = (sel, name, val) => { const el = document.querySelector(sel); if (el) el.setAttribute(name, val); };
  document.title = m ? m.title : 'Страница не найдена — PDFForge';
  if (m) {
    set('meta[name="description"]', 'content', m.description);
    set('link[rel="canonical"]', 'href', m.url);
    set('meta[property="og:title"]', 'content', m.title);
    set('meta[property="og:description"]', 'content', m.description);
    set('meta[property="og:url"]', 'content', m.url);
  }
  document.querySelectorAll('script[type="application/ld+json"], meta[name="robots"]').forEach((el) => el.remove());
  const add = (tag, attrs, text) => { const el = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v)); if (text) el.textContent = text; document.head.appendChild(el); };
  if (!m) add('meta', { name: 'robots', content: 'noindex' });
  else if (m.ld) add('script', { type: 'application/ld+json' }, JSON.stringify(m.ld));
}

// --- 4. Логика инструментов ---
const fmtSize = (b) => b < 1024 ? `${b} Б` : b < 1048576 ? `${(b / 1024).toFixed(1)} КБ` : `${(b / 1048576).toFixed(2)} МБ`;
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isPdf = (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
const isImg = (f) => /^image\/(jpeg|png)$/.test(f.type) || /\.(jpe?g|png)$/i.test(f.name);
const baseName = (f) => f.name.replace(/\.[^.]+$/, '');
const pdfUrl = (bytes) => URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
const toJpeg = (c, q) => new Promise((res) => c.toBlob(res, 'image/jpeg', q));

const PDF_RULE = { multi: false, min: 1, check: isPdf, accept: '.pdf,application/pdf', hint: 'Перетащите PDF сюда или нажмите, чтобы выбрать', bad: 'Нужен файл в формате PDF.' };
const TOOL_RULES = {
  'merge-pdf': { ...PDF_RULE, multi: true, min: 2, hint: 'Перетащите PDF-файлы сюда или нажмите, чтобы выбрать', action: 'Объединить' },
  'split-pdf': { ...PDF_RULE, hint: 'Загрузите один PDF, чтобы выбрать страницы', action: 'Извлечь страницы' },
  'compress-pdf': { ...PDF_RULE, action: 'Сжать' },
  'pdf-to-jpg': { ...PDF_RULE, action: 'Конвертировать' },
  'rotate-pdf': { ...PDF_RULE, action: 'Повернуть' },
  'number-pages': { ...PDF_RULE, action: 'Пронумеровать' },
  'delete-pages': { ...PDF_RULE, hint: 'Загрузите PDF, чтобы отметить страницы для удаления', action: 'Удалить отмеченные' },
  'reorder-pages': { ...PDF_RULE, hint: 'Загрузите PDF, чтобы поменять порядок страниц', action: 'Сохранить порядок' },
  'watermark-pdf': { ...PDF_RULE, action: 'Добавить водяной знак' },
  'sign-pdf': { ...PDF_RULE, action: 'Поставить подпись' },
  'extract-text': { ...PDF_RULE, action: 'Извлечь текст' },
  'split-parts': { ...PDF_RULE, action: 'Разделить' },
  'crop-pdf': { ...PDF_RULE, action: 'Обрезать' },
  'ocr-pdf': { multi: true, min: 1, check: (f) => isPdf(f) || isImg(f), accept: '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png', hint: 'Загрузите фото или скан (JPG, PNG, PDF) с текстом', bad: 'Нужны фото JPG, PNG или файл PDF.', action: 'Распознать' },
  'jpg-to-pdf': { multi: true, min: 1, check: isImg, accept: '.jpg,.jpeg,.png,image/jpeg,image/png', hint: 'Перетащите JPG или PNG сюда или нажмите, чтобы выбрать', bad: 'Нужны изображения JPG или PNG.', action: 'Создать PDF' },
};

const PAGE_MODES = { 'split-pdf': 'select', 'delete-pages': 'delete', 'reorder-pages': 'order' };

function toolOptionsHtml(id) {
  if (id === 'rotate-pdf') return `<div class="tool-options show"><h3>Угол поворота</h3><div class="option-group"><select id="opt-angle"><option value="90">90° по часовой стрелке</option><option value="180">180°</option><option value="270">90° против часовой стрелки</option></select></div></div>`;
  if (id === 'split-parts') return `<div class="tool-options show"><h3>Как разделить</h3>
    <div class="option-group"><label for="opt-split-mode">Способ</label><select id="opt-split-mode"><option value="every">По N страниц в каждой части</option><option value="ranges">По своим диапазонам</option></select></div>
    <div class="option-row">
      <div class="option-group"><label for="opt-split-n">Если «по N»: сколько страниц</label><input type="number" id="opt-split-n" value="10" min="1" /></div>
      <div class="option-group"><label for="opt-split-ranges">Если «по диапазонам»</label><input type="text" id="opt-split-ranges" placeholder="1-3, 5, 8-10" /></div>
    </div><p class="option-hint">Каждый диапазон станет отдельным PDF. Все части придут одним ZIP-архивом.</p></div>`;
  if (id === 'crop-pdf') return `<div class="tool-options show"><h3>Сколько убрать, мм</h3>
    <div class="option-row">
      <div class="option-group"><label for="opt-crop-t">Сверху</label><input type="number" id="opt-crop-t" value="10" min="0" /></div>
      <div class="option-group"><label for="opt-crop-b">Снизу</label><input type="number" id="opt-crop-b" value="10" min="0" /></div>
    </div>
    <div class="option-row">
      <div class="option-group"><label for="opt-crop-l">Слева</label><input type="number" id="opt-crop-l" value="10" min="0" /></div>
      <div class="option-group"><label for="opt-crop-r">Справа</label><input type="number" id="opt-crop-r" value="10" min="0" /></div>
    </div><p class="option-hint">Поля обрезаются на всех страницах одинаково.</p></div>`;
  if (id === 'ocr-pdf') return `<div class="tool-options show"><h3>Распознавание</h3>
    <div class="option-row">
      <div class="option-group"><label for="opt-ocr-lang">Язык текста</label><select id="opt-ocr-lang"><option value="rus+eng">Русский и английский</option><option value="rus">Только русский</option><option value="eng">Только английский</option></select></div>
      <div class="option-group"><label for="opt-ocr-fmt">Что скачать</label><select id="opt-ocr-fmt"><option value="txt">Только текст (.txt)</option><option value="pdf">PDF с поиском по тексту</option></select></div>
    </div><p class="option-hint">Текст всегда появится на странице: его можно поправить, скопировать или скачать. Файлы остаются на вашем устройстве. При первом запуске скачиваются данные языка (десятки мегабайт), нужен интернет. Лучше всего распознаются ровные, чёткие фото без бликов.</p></div>`;
  if (id === 'sign-pdf') return `<div class="tool-options show"><h3>Подпись или печать</h3>
    <div class="option-group"><label for="opt-sign-img">Картинка (PNG или JPG)</label><input type="file" id="opt-sign-img" accept="image/png,image/jpeg" /></div>
    <div class="option-row">
      <div class="option-group"><label for="opt-sign-page">На какой странице</label><select id="opt-sign-page"><option value="last">Последняя</option><option value="first">Первая</option><option value="all">Все страницы</option><option value="n">Страница по номеру</option></select></div>
      <div class="option-group"><label for="opt-sign-n">Номер страницы</label><input type="number" id="opt-sign-n" value="1" min="1" /></div>
    </div>
    <div class="option-row">
      <div class="option-group"><label for="opt-sign-pos">Место</label><select id="opt-sign-pos"><option value="br">Справа внизу</option><option value="bc">Внизу по центру</option><option value="bl">Слева внизу</option><option value="mc">По центру страницы</option></select></div>
      <div class="option-group"><label for="opt-sign-size">Размер</label><select id="opt-sign-size"><option value="0.15">Маленький</option><option value="0.25" selected>Средний</option><option value="0.4">Большой</option></select></div>
    </div>
    <label class="check"><input type="checkbox" id="opt-sign-clear" checked /> Убрать белый фон (для фото подписи на листе)</label></div>`;
  if (id === 'watermark-pdf') return `<div class="tool-options show"><h3>Водяной знак</h3>
    <div class="option-group"><label for="opt-wm-text">Текст</label><input type="text" id="opt-wm-text" value="ЧЕРНОВИК" maxlength="40" list="wm-presets" /><datalist id="wm-presets"><option value="ЧЕРНОВИК"></option><option value="КОПИЯ"></option><option value="КОНФИДЕНЦИАЛЬНО"></option><option value="ОБРАЗЕЦ"></option></datalist></div>
    <div class="option-row">
      <div class="option-group"><label for="opt-wm-layout">Расположение</label><select id="opt-wm-layout"><option value="diag">По диагонали</option><option value="center">По центру</option><option value="tile">Плиткой по странице</option></select></div>
      <div class="option-group"><label for="opt-wm-color">Цвет</label><select id="opt-wm-color"><option value="#6b7280">Серый</option><option value="#dc2626">Красный</option><option value="#2563eb">Синий</option><option value="#000000">Чёрный</option></select></div>
    </div>
    <div class="option-group"><label for="opt-wm-opacity">Прозрачность знака</label><select id="opt-wm-opacity"><option value="0.15">Слабая (заметна чуть-чуть)</option><option value="0.3" selected>Средняя</option><option value="0.5">Сильная</option></select></div></div>`;
  if (id === 'number-pages') return `<div class="tool-options show"><h3>Настройки нумерации</h3>
    <div class="option-row">
      <div class="option-group"><label for="opt-pos">Положение</label><select id="opt-pos"><option value="bc">Снизу по центру</option><option value="br">Снизу справа</option><option value="bl">Снизу слева</option><option value="tc">Сверху по центру</option><option value="tr">Сверху справа</option><option value="tl">Сверху слева</option></select></div>
      <div class="option-group"><label for="opt-fmt">Формат</label><select id="opt-fmt"><option value="n">1, 2, 3</option><option value="of">1 / 10</option><option value="dash">- 1 -</option></select></div>
    </div>
    <div class="option-row">
      <div class="option-group"><label for="opt-start">Начать с номера</label><input type="number" id="opt-start" value="1" min="1" /></div>
      <div class="option-group"><label for="opt-size">Размер шрифта</label><input type="number" id="opt-size" value="12" min="8" max="48" /></div>
    </div>
    <label class="check"><input type="checkbox" id="opt-skip" checked /> Без номера на первой странице (титульный лист)</label></div>`;
  if (id === 'compress-pdf') return `<div class="tool-options show"><h3>Режим сжатия</h3><div class="option-group"><select id="opt-mode"><option value="light">Лёгкое — текст остаётся текстом</option><option value="strong">Сильное — страницы станут картинками</option></select><p class="option-hint">Сильное сжатие подходит для сканов: размер падает в разы, но текст перестаёт выделяться.</p></div></div>`;
  return '';
}

async function renderToCanvas(page, scale) {
  const vp = page.getViewport({ scale });
  const c = document.createElement('canvas');
  c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  return c;
}

// Фото с телефона: учитываем поворот, ограничиваем размер, усиливаем контраст
async function imageToCanvas(file) {
  const bmp = await createImageBitmap(file);
  const side = Math.max(bmp.width, bmp.height);
  const k = side > 3000 ? 3000 / side : side < 1500 ? Math.min(3, 1500 / side) : 1;
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.filter = 'grayscale(1) contrast(1.25)';
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}

let tessPromise = null;
function loadTesseract() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (!tessPromise) {
    tessPromise = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
      s.onload = () => res(window.Tesseract);
      s.onerror = () => { tessPromise = null; rej(new Error('Не удалось загрузить модуль распознавания. Проверьте интернет.')); };
      document.head.appendChild(s);
    });
  }
  return tessPromise;
}

async function runTool(toolId, files, setBusy) {
  const f = files[0];
  if (toolId === 'merge-pdf') {
    const out = await PDFDocument.create();
    let total = 0;
    for (let i = 0; i < files.length; i++) {
      setBusy(`Объединяю ${i + 1} из ${files.length}...`);
      const src = await PDFDocument.load(await files[i].arrayBuffer());
      const pages = await out.copyPages(src, src.getPageIndices());
      pages.forEach((p) => out.addPage(p));
      total += pages.length;
    }
    const bytes = await out.save();
    return { title: 'PDF объединены!', desc: `Файлов: ${files.length}, страниц: ${total}, ${fmtSize(bytes.length)}`, url: pdfUrl(bytes), name: 'merged.pdf' };
  }
  if (toolId === 'split-pdf') {
    if (!selectedPages.length) throw new Error('Выберите хотя бы одну страницу.');
    const src = await PDFDocument.load(await f.arrayBuffer());
    const out = await PDFDocument.create();
    (await out.copyPages(src, selectedPages)).forEach((p) => out.addPage(p));
    const bytes = await out.save();
    return { title: 'Готово!', desc: `Извлечено страниц: ${selectedPages.length}`, url: pdfUrl(bytes), name: `${baseName(f)}-extracted.pdf` };
  }
  if (toolId === 'rotate-pdf') {
    const angle = Number(document.getElementById('opt-angle').value);
    const pdf = await PDFDocument.load(await f.arrayBuffer());
    pdf.getPages().forEach((p) => p.setRotation(degrees((p.getRotation().angle + angle) % 360)));
    return { title: 'PDF повёрнут!', desc: `Все страницы повёрнуты на ${angle}°.`, url: pdfUrl(await pdf.save()), name: `${baseName(f)}-rotated.pdf` };
  }
  if (toolId === 'compress-pdf') {
    let bytes;
    if (document.getElementById('opt-mode').value === 'strong') {
      const doc = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;
      const out = await PDFDocument.create();
      for (let i = 1; i <= doc.numPages; i++) {
        setBusy(`Страница ${i} из ${doc.numPages}...`);
        const page = await doc.getPage(i);
        const size = page.getViewport({ scale: 1 });
        const c = await renderToCanvas(page, 1.5);
        const img = await out.embedJpg(await (await toJpeg(c, 0.6)).arrayBuffer());
        out.addPage([size.width, size.height]).drawImage(img, { x: 0, y: 0, width: size.width, height: size.height });
        c.width = c.height = 0;
      }
      bytes = await out.save();
    } else {
      const pdf = await PDFDocument.load(await f.arrayBuffer());
      pdf.setTitle(''); pdf.setAuthor(''); pdf.setSubject(''); pdf.setKeywords([]); pdf.setProducer(''); pdf.setCreator('');
      bytes = await pdf.save({ useObjectStreams: true });
    }
    const diff = Math.round((1 - bytes.length / f.size) * 100);
    const name = `${baseName(f)}-compressed.pdf`;
    if (diff > 0) return { title: 'PDF сжат!', desc: `${fmtSize(f.size)} → ${fmtSize(bytes.length)} (−${diff}%)`, url: pdfUrl(bytes), name };
    return { title: 'Размер не уменьшился', desc: 'Попробуйте «Сильное сжатие» или оставьте исходный файл.', url: pdfUrl(bytes), name };
  }
  if (toolId === 'delete-pages') {
    if (!selectedPages.length) throw new Error('Отметьте страницы, которые нужно удалить.');
    const src = await PDFDocument.load(await f.arrayBuffer());
    const keep = src.getPageIndices().filter((i) => !selectedPages.includes(i));
    if (!keep.length) throw new Error('Нельзя удалить все страницы.');
    const out = await PDFDocument.create();
    (await out.copyPages(src, keep)).forEach((p) => out.addPage(p));
    return { title: 'Готово!', desc: `Удалено страниц: ${selectedPages.length}, осталось: ${keep.length}`, url: pdfUrl(await out.save()), name: `${baseName(f)}-edited.pdf` };
  }
  if (toolId === 'reorder-pages') {
    const src = await PDFDocument.load(await f.arrayBuffer());
    const out = await PDFDocument.create();
    (await out.copyPages(src, pageOrder)).forEach((p) => out.addPage(p));
    return { title: 'Порядок изменён!', desc: `Страниц в документе: ${pageOrder.length}`, url: pdfUrl(await out.save()), name: `${baseName(f)}-reordered.pdf` };
  }
  if (toolId === 'extract-text') {
    const doc = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;
    const parts = [];
    for (let i = 1; i <= doc.numPages; i++) {
      setBusy(`Страница ${i} из ${doc.numPages}...`);
      const tc = await (await doc.getPage(i)).getTextContent();
      parts.push(tc.items.map((it) => it.str + (it.hasEOL ? '\n' : '')).join(''));
    }
    const text = parts.join('\n\n').trim();
    if (!text) throw new Error('В этом PDF нет текста, похоже, это скан. Попробуйте инструмент «Распознать текст».');
    return { title: 'Текст извлечён!', desc: `Страниц: ${doc.numPages}, символов: ${text.length}`, url: URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' })), name: `${baseName(f)}.txt`, text };
  }
  if (toolId === 'split-parts') {
    const src = await PDFDocument.load(await f.arrayBuffer());
    const n = src.getPageCount();
    const ranges = [];
    if (document.getElementById('opt-split-mode').value === 'every') {
      const k = Math.max(1, parseInt(document.getElementById('opt-split-n').value, 10) || 1);
      for (let s = 1; s <= n; s += k) ranges.push([s, Math.min(n, s + k - 1)]);
    } else {
      for (const token of document.getElementById('opt-split-ranges').value.split(/[;,]/).map((t) => t.trim()).filter(Boolean)) {
        const m = token.match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
        if (!m) throw new Error(`Не понял диапазон «${token}». Пример: 1-3, 5, 8-10`);
        const a = Number(m[1]), b = Number(m[2] || m[1]);
        if (a < 1 || b > n || a > b) throw new Error(`Диапазон «${token}» не подходит: в документе страниц ${n}.`);
        ranges.push([a, b]);
      }
      if (!ranges.length) throw new Error('Впишите диапазоны, например: 1-3, 5, 8-10');
    }
    const zip = new JSZip();
    for (let i = 0; i < ranges.length; i++) {
      setBusy(`Часть ${i + 1} из ${ranges.length}...`);
      const [a, b] = ranges[i];
      const out = await PDFDocument.create();
      (await out.copyPages(src, Array.from({ length: b - a + 1 }, (_, j) => a - 1 + j))).forEach((pg) => out.addPage(pg));
      zip.file(`${baseName(f)}_${a === b ? a : a + '-' + b}.pdf`, await out.save());
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    return { title: 'Готово!', desc: `Частей: ${ranges.length}, архив ${fmtSize(blob.size)}`, url: URL.createObjectURL(blob), name: `${baseName(f)}-parts.zip` };
  }
  if (toolId === 'crop-pdf') {
    const mm = (id) => Math.max(0, Number(document.getElementById(id).value) || 0) * 2.8346;
    const [t, b, l, r] = ['t', 'b', 'l', 'r'].map((k) => mm('opt-crop-' + k));
    const pdf = await PDFDocument.load(await f.arrayBuffer());
    pdf.getPages().forEach((page) => {
      const rot = ((page.getRotation().angle % 360) + 360) % 360;
      // поля заданы так, как страницу видит человек, поэтому для повёрнутых страниц стороны меняются местами
      const [L, R, T, B] = rot === 0 ? [l, r, t, b] : rot === 90 ? [t, b, r, l] : rot === 180 ? [r, l, b, t] : [b, t, l, r];
      const m = page.getMediaBox();
      const box = [m.x + L, m.y + B, m.width - L - R, m.height - T - B];
      if (box[2] < 10 || box[3] < 10) throw new Error('Поля слишком большие: от страницы ничего не останется.');
      page.setMediaBox(...box);
      page.setCropBox(...box);
    });
    return { title: 'Поля обрезаны!', desc: 'Готово, обрезаны все страницы.', url: pdfUrl(await pdf.save()), name: `${baseName(f)}-cropped.pdf` };
  }
  if (toolId === 'ocr-pdf') {
    const lang = document.getElementById('opt-ocr-lang').value, fmt = document.getElementById('opt-ocr-fmt').value;
    setBusy('Загружаю модуль распознавания...');
    const Tesseract = await loadTesseract();
    const sources = []; // каждая страница PDF и каждое фото
    for (const file of files) {
      if (isPdf(file)) {
        const doc = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
        for (let i = 1; i <= doc.numPages; i++) sources.push({ doc, i });
      } else sources.push({ file });
    }
    const total = sources.length;
    let current = 1;
    const worker = await Tesseract.createWorker(lang, 1, {
      logger: (m) => {
        if (m.status === 'recognizing text') setBusy(`Страница ${current} из ${total}: ${Math.round(m.progress * 100)}%`);
        else if (/load|initiali/i.test(m.status)) setBusy('Загружаю язык (в первый раз дольше)...');
      },
    });
    try {
      const outPdf = fmt === 'pdf' ? await PDFDocument.create() : null;
      const texts = [];
      for (let n = 0; n < total; n++) {
        current = n + 1;
        setBusy(`Страница ${current} из ${total}...`);
        const s = sources[n];
        let c, widthPt = 595;
        if (s.doc) {
          const page = await s.doc.getPage(s.i);
          widthPt = page.getViewport({ scale: 1 }).width;
          c = await renderToCanvas(page, 2.5);
        } else c = await imageToCanvas(s.file);
        const { data } = await worker.recognize(c, {}, { text: true, pdf: fmt === 'pdf' });
        c.width = c.height = 0;
        texts.push((data.text || '').trim());
        if (outPdf) {
          const src = await PDFDocument.load(new Uint8Array(data.pdf));
          const [pg] = await outPdf.copyPages(src, [0]);
          const added = outPdf.addPage(pg);
          const k = widthPt / added.getWidth(); // приводим страницу к обычному размеру
          added.scale(k, k);
        }
      }
      const text = texts.filter(Boolean).join('\n\n').trim();
      if (!text) throw new Error('Текст не найден. Проверьте язык и качество снимка: он должен быть чётким и ровным.');
      const base = baseName(files[0]);
      if (outPdf) return { title: 'Текст распознан!', desc: `Страниц: ${total}. Текст ниже, а PDF можно скачать с поиском.`, url: pdfUrl(await outPdf.save()), name: `${base}-ocr.pdf`, text };
      return { title: 'Текст распознан!', desc: `Символов: ${text.length}. Его можно скопировать или скачать.`, url: URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' })), name: `${base}-ocr.txt`, text };
    } finally {
      await worker.terminate();
    }
  }
  if (toolId === 'sign-pdf') {
    const imgFile = document.getElementById('opt-sign-img').files[0];
    if (!imgFile) throw new Error('Выберите картинку с подписью или печатью.');
    const bmp = await createImageBitmap(imgFile);
    const cv = document.createElement('canvas');
    cv.width = bmp.width; cv.height = bmp.height;
    const ctx = cv.getContext('2d');
    ctx.drawImage(bmp, 0, 0);
    if (document.getElementById('opt-sign-clear').checked) { // белый фон становится прозрачным
      const data = ctx.getImageData(0, 0, cv.width, cv.height), px = data.data;
      for (let i = 0; i < px.length; i += 4) {
        const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
        if (lum > 240) px[i + 3] = 0;
        else if (lum > 200) px[i + 3] = Math.min(px[i + 3], ((240 - lum) / 40) * 255);
      }
      ctx.putImageData(data, 0, 0);
    }
    const png = await new Promise((res) => cv.toBlob(res, 'image/png'));
    const pdf = await PDFDocument.load(await f.arrayBuffer());
    const img = await pdf.embedPng(await png.arrayBuffer());
    const pages = pdf.getPages();
    const which = document.getElementById('opt-sign-page').value;
    const idxs = which === 'all' ? pages.map((_, i) => i) : which === 'first' ? [0] : which === 'last' ? [pages.length - 1] : [parseInt(document.getElementById('opt-sign-n').value, 10) - 1];
    if (idxs.some((i) => !(i >= 0 && i < pages.length))) throw new Error(`В документе страниц: ${pages.length}. Укажите номер от 1 до ${pages.length}.`);
    const pos = document.getElementById('opt-sign-pos').value, frac = Number(document.getElementById('opt-sign-size').value);
    idxs.forEach((i) => {
      const page = pages[i];
      const r = ((page.getRotation().angle % 360) + 360) % 360;
      const { width: w, height: h } = page.getSize();
      const Wv = r % 180 ? h : w, Hv = r % 180 ? w : h;
      const raw = (vx, vy) => r === 0 ? [vx, vy] : r === 90 ? [w - vy, vx] : r === 180 ? [w - vx, h - vy] : [vy, h - vx];
      let width = Wv * frac, height = (width * img.height) / img.width;
      if (height > Hv * 0.4) { const k = (Hv * 0.4) / height; width *= k; height *= k; }
      const m = 36;
      const vx = pos === 'br' ? Wv - m - width / 2 : pos === 'bl' ? m + width / 2 : Wv / 2;
      const vy = pos === 'mc' ? Hv / 2 : m + height / 2;
      const [cx, cy] = raw(vx, vy), a = (r * Math.PI) / 180;
      page.drawImage(img, { x: cx - (width / 2) * Math.cos(a) + (height / 2) * Math.sin(a), y: cy - (width / 2) * Math.sin(a) - (height / 2) * Math.cos(a), width, height, rotate: degrees(r) });
    });
    return { title: 'Подпись поставлена!', desc: `Страниц с подписью: ${idxs.length}`, url: pdfUrl(await pdf.save()), name: `${baseName(f)}-signed.pdf` };
  }
  if (toolId === 'watermark-pdf') {
    const text = document.getElementById('opt-wm-text').value.trim();
    if (!text) throw new Error('Введите текст водяного знака.');
    const layout = document.getElementById('opt-wm-layout').value;
    const color = document.getElementById('opt-wm-color').value;
    const opacity = Number(document.getElementById('opt-wm-opacity').value);
    // Текст рисуем в картинку: так работает любая кириллица, а не только латиница
    const size = 160, font = `bold ${size}px "Segoe UI", Arial, sans-serif`;
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = font;
    const iw = Math.ceil(probe.measureText(text).width) + 40, ih = Math.ceil(size * 1.4);
    const cv = document.createElement('canvas');
    cv.width = iw; cv.height = ih;
    const ctx = cv.getContext('2d');
    ctx.font = font; ctx.fillStyle = color; ctx.textBaseline = 'middle';
    ctx.fillText(text, 20, ih / 2);
    const pdf = await PDFDocument.load(await f.arrayBuffer());
    const png = await new Promise((res) => cv.toBlob(res, 'image/png'));
    const img = await pdf.embedPng(await png.arrayBuffer());
    pdf.getPages().forEach((page) => {
      const r = ((page.getRotation().angle % 360) + 360) % 360;
      const { width: w, height: h } = page.getSize();
      const Wv = r % 180 ? h : w, Hv = r % 180 ? w : h; // страница так, как её видит человек
      const raw = (vx, vy) => r === 0 ? [vx, vy] : r === 90 ? [w - vy, vx] : r === 180 ? [w - vx, h - vy] : [vy, h - vx];
      const place = (vx, vy, width, angle) => {
        const height = (width * ih) / iw, [cx, cy] = raw(vx, vy), a = ((angle + r) * Math.PI) / 180;
        page.drawImage(img, {
          x: cx - (width / 2) * Math.cos(a) + (height / 2) * Math.sin(a),
          y: cy - (width / 2) * Math.sin(a) - (height / 2) * Math.cos(a),
          width, height, rotate: degrees(angle + r), opacity,
        });
      };
      if (layout === 'tile') {
        for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) place((i + (j % 2 ? 0 : 0.5)) * (Wv / 3), (j + 0.5) * (Hv / 5), Wv * 0.3, 30);
      } else if (layout === 'center') place(Wv / 2, Hv / 2, Wv * 0.75, 0);
      else place(Wv / 2, Hv / 2, Math.hypot(Wv, Hv) * 0.62, 45);
    });
    return { title: 'Водяной знак добавлен!', desc: `Страниц: ${pdf.getPageCount()}`, url: pdfUrl(await pdf.save()), name: `${baseName(f)}-watermark.pdf` };
  }
  if (toolId === 'number-pages') {
    const pos = document.getElementById('opt-pos').value;
    const fmt = document.getElementById('opt-fmt').value;
    const start = Math.max(1, parseInt(document.getElementById('opt-start').value, 10) || 1);
    const size = Math.min(48, Math.max(8, parseInt(document.getElementById('opt-size').value, 10) || 12));
    const skipFirst = document.getElementById('opt-skip').checked;
    const pdf = await PDFDocument.load(await f.arrayBuffer());
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const pages = pdf.getPages();
    const last = start + pages.length - 1;
    pages.forEach((page, i) => {
      if (skipFirst && i === 0) return;
      const n = start + i;
      const text = fmt === 'of' ? `${n} / ${last}` : fmt === 'dash' ? `- ${n} -` : String(n);
      const r = ((page.getRotation().angle % 360) + 360) % 360;
      const { width: w, height: h } = page.getSize();
      const Wv = r % 180 ? h : w, Hv = r % 180 ? w : h; // размеры страницы как её видит человек
      const tw = font.widthOfTextAtSize(text, size), margin = 28;
      const vx = pos[1] === 'l' ? margin : pos[1] === 'r' ? Wv - margin - tw : (Wv - tw) / 2;
      const vy = pos[0] === 'b' ? margin : Hv - margin - size;
      const [x, y] = r === 0 ? [vx, vy] : r === 90 ? [w - vy, vx] : r === 180 ? [w - vx, h - vy] : [vy, h - vx];
      page.drawText(text, { x, y, size, font, color: rgb(0.15, 0.15, 0.15), rotate: degrees(r) });
    });
    const bytes = await pdf.save();
    return { title: 'Номера добавлены!', desc: `Пронумеровано страниц: ${pages.length - (skipFirst ? 1 : 0)}`, url: pdfUrl(bytes), name: `${baseName(f)}-numbered.pdf` };
  }
  if (toolId === 'jpg-to-pdf') {
    const pdf = await PDFDocument.create();
    for (let i = 0; i < files.length; i++) {
      setBusy(`Добавляю ${i + 1} из ${files.length}...`);
      const file = files[i];
      let img;
      if (/png/i.test(file.type) || /\.png$/i.test(file.name)) {
        img = await pdf.embedPng(await file.arrayBuffer());
      } else {
        // через canvas, чтобы учесть поворот фото с телефона (EXIF)
        const bmp = await createImageBitmap(file);
        const c = document.createElement('canvas');
        c.width = bmp.width; c.height = bmp.height;
        c.getContext('2d').drawImage(bmp, 0, 0);
        img = await pdf.embedJpg(await (await toJpeg(c, 0.92)).arrayBuffer());
      }
      pdf.addPage([img.width, img.height]).drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
    }
    const bytes = await pdf.save();
    return { title: 'PDF создан!', desc: `Страниц: ${files.length}, ${fmtSize(bytes.length)}`, url: pdfUrl(bytes), name: 'images.pdf' };
  }
  if (toolId === 'pdf-to-jpg') {
    const doc = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;
    const zip = new JSZip();
    let single = null;
    for (let i = 1; i <= doc.numPages; i++) {
      setBusy(`Страница ${i} из ${doc.numPages}...`);
      const c = await renderToCanvas(await doc.getPage(i), 2);
      const blob = await toJpeg(c, 0.92);
      c.width = c.height = 0;
      single = blob;
      zip.file(`${baseName(f)}-${String(i).padStart(3, '0')}.jpg`, blob);
    }
    if (doc.numPages === 1) return { title: 'Готово!', desc: 'Страница сохранена как JPG.', url: URL.createObjectURL(single), name: `${baseName(f)}.jpg` };
    setBusy('Упаковываю в ZIP...');
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    return { title: 'Готово!', desc: `Страниц: ${doc.numPages}, архив ${fmtSize(zipBlob.size)}`, url: URL.createObjectURL(zipBlob), name: `${baseName(f)}-pages.zip` };
  }
}

function setupToolLogic(toolId) {
  const rule = TOOL_RULES[toolId];
  const fileInput = document.getElementById('file-upload');
  const actionBtn = document.getElementById('action-btn');
  const textEl = document.querySelector('.upload-area__text');
  const uploadArea = document.querySelector('.upload-area');
  const listEl = document.getElementById('file-list');
  const pagesPreview = document.getElementById('pages-preview');
  const pagesGrid = document.getElementById('pages-grid');
  const previewTitle = document.getElementById('preview-title');
  if (!fileInput || !uploadArea || !rule) return;
  let files = [];

  const mode = PAGE_MODES[toolId];
  const canRun = () => files.length >= rule.min && (mode === 'select' ? selectedPages.length > 0 : mode === 'delete' ? selectedPages.length > 0 && selectedPages.length < pageTotal : mode === 'order' ? pageTotal > 0 : true);

  function refresh() {
    listEl.innerHTML = files.map((f, i) => `
      <div class="file-item">
        <span class="file-item__name">${esc(f.name)}</span>
        <span class="file-item__size">${fmtSize(f.size)}</span>
        ${rule.multi && files.length > 1 ? `<button class="file-item__btn" data-act="up" data-i="${i}" aria-label="Выше" ${i === 0 ? 'disabled' : ''}>↑</button><button class="file-item__btn" data-act="down" data-i="${i}" aria-label="Ниже" ${i === files.length - 1 ? 'disabled' : ''}>↓</button>` : ''}
        <button class="file-item__btn" data-act="del" data-i="${i}" aria-label="Убрать">×</button>
      </div>`).join('');
    textEl.textContent = files.length ? (rule.multi ? 'Добавить ещё файлы' : 'Выбрать другой файл') : rule.hint;
    actionBtn.disabled = !canRun();
    if (mode) {
      if (files[0]) renderPdfPreview(files[0]); else { pageTotal = 0; pagesPreview.classList.remove('show'); }
    }
  }

  function addFiles(list) {
    const incoming = Array.from(list);
    const ok = incoming.filter(rule.check);
    if (ok.length < incoming.length) showToast('error', 'Неверный формат', rule.bad);
    if (!ok.length) return;
    if (!rule.multi && ok.length > 1) showToast('error', 'Нужен один файл', 'Взят только первый файл.');
    files = rule.multi ? files.concat(ok) : [ok[0]];
    refresh();
  }

  fileInput.addEventListener('change', (e) => { addFiles(e.target.files); fileInput.value = ''; });
  if (pendingFile) { const pf = pendingFile; pendingFile = null; setTimeout(() => addFiles([pf]), 0); }

  uploadArea.tabIndex = 0;
  uploadArea.setAttribute('role', 'button');
  uploadArea.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); } });
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach((n) => uploadArea.addEventListener(n, (e) => { e.preventDefault(); e.stopPropagation(); }));
  ['dragenter', 'dragover'].forEach((n) => uploadArea.addEventListener(n, () => uploadArea.classList.add('dragover')));
  ['dragleave', 'drop'].forEach((n) => uploadArea.addEventListener(n, () => uploadArea.classList.remove('dragover')));
  uploadArea.addEventListener('drop', (e) => addFiles(e.dataTransfer.files));

  listEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const i = Number(btn.dataset.i);
    if (btn.dataset.act === 'del') files.splice(i, 1);
    else {
      const j = btn.dataset.act === 'up' ? i - 1 : i + 1;
      [files[i], files[j]] = [files[j], files[i]];
    }
    refresh();
  });

  async function renderPdfPreview(file) {
    pagesGrid.innerHTML = '';
    pagesPreview.classList.add('show');
    actionBtn.disabled = true;
    pageTotal = 0; selectedPages = []; pageOrder = [];
    previewTitle.textContent = 'Анализ документа...';
    const btnA = document.getElementById('select-all'), btnB = document.getElementById('deselect-all');
    btnA.hidden = mode === 'delete';
    btnA.textContent = mode === 'order' ? 'Обратить порядок' : 'Выбрать все';
    btnB.textContent = mode === 'order' ? 'Сбросить порядок' : mode === 'delete' ? 'Снять отметки' : 'Снять все';
    try {
      const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
      const total = pdf.numPages;
      const all = Array.from({ length: total }, (_, i) => i);
      const cls = mode === 'delete' ? 'marked' : 'selected';
      pageTotal = total;
      pageOrder = all.slice();
      selectedPages = mode === 'select' ? all.slice() : [];
      const thumbs = [];
      const update = () => {
        previewTitle.textContent = mode === 'order' ? `Страниц: ${total}. Перетащите или нажмите стрелки` : mode === 'delete' ? `Удалить: ${selectedPages.length} из ${total}` : `Выбрано ${selectedPages.length} из ${total}`;
        actionBtn.disabled = !canRun();
      };
      const paint = () => {
        pageOrder.forEach((idx, pos) => {
          const t = thumbs[idx];
          if (!t) return;
          pagesGrid.appendChild(t);
          t.querySelector('.page-thumb__number').textContent = idx === pos ? String(pos + 1) : `${pos + 1} ← ${idx + 1}`;
        });
        update();
      };
      const move = (idx, d) => {
        const p = pageOrder.indexOf(idx), q = p + d;
        if (q < 0 || q >= total) return;
        [pageOrder[p], pageOrder[q]] = [pageOrder[q], pageOrder[p]];
        paint();
      };
      btnA.onclick = () => {
        if (mode === 'order') { pageOrder.reverse(); paint(); }
        else { selectedPages = all.slice(); thumbs.forEach((t) => t && t.classList.add(cls)); update(); }
      };
      btnB.onclick = () => {
        if (mode === 'order') { pageOrder = all.slice(); paint(); }
        else { selectedPages = []; thumbs.forEach((t) => t && t.classList.remove(cls)); update(); }
      };
      let dragIdx = null;
      update();
      for (let i = 0; i < total; i++) {
        if (files[0] !== file) return; // файл заменили — прерываем
        const c = await renderToCanvas(await pdf.getPage(i + 1), 0.35);
        const thumb = document.createElement('div');
        thumb.className = 'page-thumb' + (mode === 'select' ? ' selected' : '');
        thumb.innerHTML = `<div class="page-thumb__number">${i + 1}</div>`;
        thumb.prepend(c);
        if (mode === 'order') {
          thumb.draggable = true;
          thumb.classList.add('draggable');
          thumb.insertAdjacentHTML('beforeend', '<div class="page-thumb__move"><button type="button" data-d="-1" aria-label="Левее">‹</button><button type="button" data-d="1" aria-label="Правее">›</button></div>');
          thumb.querySelector('.page-thumb__move').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) move(i, Number(b.dataset.d)); });
          thumb.addEventListener('dragstart', () => { dragIdx = i; thumb.classList.add('dragging'); });
          thumb.addEventListener('dragend', () => { thumb.classList.remove('dragging'); pagesGrid.querySelectorAll('.drop-target').forEach((t) => t.classList.remove('drop-target')); });
          thumb.addEventListener('dragover', (e) => { e.preventDefault(); thumb.classList.add('drop-target'); });
          thumb.addEventListener('dragleave', () => thumb.classList.remove('drop-target'));
          thumb.addEventListener('drop', (e) => {
            e.preventDefault();
            thumb.classList.remove('drop-target');
            if (dragIdx === null || dragIdx === i) return;
            pageOrder.splice(pageOrder.indexOf(dragIdx), 1);
            pageOrder.splice(pageOrder.indexOf(i), 0, dragIdx);
            paint();
          });
        } else {
          thumb.addEventListener('click', () => {
            if (selectedPages.includes(i)) { selectedPages = selectedPages.filter((p) => p !== i); thumb.classList.remove(cls); }
            else { selectedPages.push(i); selectedPages.sort((a, b) => a - b); thumb.classList.add(cls); }
            update();
          });
        }
        thumbs[i] = thumb;
        pagesGrid.appendChild(thumb);
      }
    } catch (error) {
      console.error(error);
      showToast('error', 'Ошибка', 'Не удалось прочитать PDF. Возможно, он повреждён или защищён паролем.');
      pagesPreview.classList.remove('show');
    }
  }

  function showTextResult(text, fileName) {
    document.getElementById('text-result')?.remove();
    const box = document.createElement('div');
    box.id = 'text-result';
    box.className = 'text-result';
    box.innerHTML = `<div class="text-result__head"><strong>Текст</strong><span>${text.length} символов</span></div>
      <textarea class="text-result__area" spellcheck="false"></textarea>
      <div class="text-result__actions"><button type="button" class="text-result__btn" id="copy-text">Скопировать</button><button type="button" class="text-result__btn" id="save-text">Скачать .txt</button></div>`;
    const area = box.querySelector('textarea');
    area.value = text;
    box.querySelector('#copy-text').addEventListener('click', async (e) => {
      try { await navigator.clipboard.writeText(area.value); }
      catch { area.select(); document.execCommand('copy'); }
      const b = e.currentTarget;
      b.textContent = 'Скопировано ✓';
      setTimeout(() => { b.textContent = 'Скопировать'; }, 2000);
    });
    box.querySelector('#save-text').addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\ufeff' + area.value], { type: 'text/plain;charset=utf-8' }));
      a.download = fileName.replace(/\.[^.]+$/, '') + '.txt';
      a.click();
    });
    actionBtn.after(box);
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  actionBtn.addEventListener('click', async () => {
    if (!canRun()) return;
    const setBusy = (t) => { actionBtn.textContent = t; actionBtn.disabled = true; };
    document.getElementById('text-result')?.remove();
    setBusy('Обработка...');
    try {
      const r = await runTool(toolId, files, setBusy);
      showToast('success', r.title, r.desc, r.url, r.name, /\.pdf$/i.test(r.name) ? NEXT_TOOLS.filter((id) => id !== toolId).slice(0, 3) : []);
      track('tool-run/' + toolId, true);
      if (r.text) showTextResult(r.text, r.name);
    } catch (error) {
      console.error(error);
      const msg = /encrypt/i.test(error.message) ? 'Файл защищён паролем — сначала снимите защиту.' : (error.message || 'Не удалось обработать файл.');
      showToast('error', 'Ошибка', msg);
    } finally {
      actionBtn.textContent = rule.action;
      actionBtn.disabled = !canRun();
    }
  });
}

function initMenu() {
  const btn = document.getElementById('menu-toggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    btn.setAttribute('aria-expanded', String(open));
  });
}

// --- 5. Функция для показа Toast-уведомления ---
function showToast(type, title, desc, downloadUrl = null, fileName = '', nextTools = []) {
  const existingToast = document.querySelector('.toast');
  if (existingToast) existingToast.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  const iconSvg = type === 'success' 
    ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`
    : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
  const downloadBtn = downloadUrl ? `<a href="${downloadUrl}" download="${fileName}" class="toast__btn">Скачать</a>` : '';

  toast.innerHTML = `
    <div class="toast__icon">${iconSvg}</div>
    <div class="toast__content"><div class="toast__title">${title}</div><div class="toast__desc">${desc}</div></div>
    ${downloadBtn}
    <button class="toast__close">&times;</button>
    ${nextTools.length ? `<div class="toast__next"><span>Продолжить с этим файлом:</span>${nextTools.map((id) => `<button type="button" class="toast__next-btn" data-next="${id}">${toolsData.find((t) => t.id === id).title}</button>`).join('')}</div>` : ''}
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 100);
  toast.querySelectorAll('[data-next]').forEach((b) => b.addEventListener('click', async () => {
    const blob = await (await fetch(downloadUrl)).blob();
    pendingFile = new File([blob], fileName, { type: 'application/pdf' });
    toast.remove();
    history.pushState(null, '', L('tools/' + b.dataset.next));
    navigate();
  }));
  toast.querySelector('.toast__close').addEventListener('click', () => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  });
  setTimeout(() => { if (toast.parentNode) { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); } }, downloadUrl ? 30000 : 5000);
}

// --- 6. Логика FAQ ---
function setupFaqLogic() {
  document.querySelectorAll('.faq-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const isActive = item.classList.contains('active');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
      if (!isActive) item.classList.add('active');
    });
  });
}

// --- 7. Тема ---
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  if (!themeToggle) return;
  const savedTheme = localStorage.getItem('pdfforge-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme, themeIcon);
  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('pdfforge-theme', newTheme);
    updateThemeIcon(newTheme, themeIcon);
  });
}

function updateThemeIcon(theme, iconEl) {
  if (!iconEl) return;
  if (theme === 'dark') {
    iconEl.innerHTML = `<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>`;
  } else {
    iconEl.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>`;
  }
}

// --- 8. След мыши ---
function initMouseFollower() {
  const follower = document.getElementById('mouse-follower');
  if (!follower) return;
  if (!matchMedia('(hover: hover)').matches) { follower.remove(); return; }
  let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
  let currentX = mouseX, currentY = mouseY;
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY; follower.style.opacity = ''; 
  });
  function animate() {
    currentX += (mouseX - currentX) * 0.08;
    currentY += (mouseY - currentY) * 0.08;
    follower.style.left = `${currentX}px`;
    follower.style.top = `${currentY}px`;
    requestAnimationFrame(animate);
  }
  follower.style.left = `${currentX}px`; follower.style.top = `${currentY}px`;
  animate();
}

// --- 9. Инициализация ---
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('a[data-path]').forEach((a) => { a.href = L(a.dataset.path); });
  window.addEventListener('popstate', navigate);
  document.addEventListener('click', onLinkClick);
  navigate();
  initTheme();
  initMouseFollower();
  initMenu();
  initStats();
  if ('serviceWorker' in navigator && import.meta.env.PROD) window.addEventListener('load', () => navigator.serviceWorker.register(L('sw.js')).catch(() => {}));
});