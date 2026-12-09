// --- 0. Импорт библиотек ---
import { PDFDocument, degrees } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import JSZip from 'jszip';

// Настройка воркера для pdfjs
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

// --- 1. Данные ---
const toolsData = [
  { id: 'merge-pdf', title: 'Объединить PDF', desc: 'Соберите несколько PDF-документов в один файл в нужном порядке.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-3"/><path d="M12 3v18"/><path d="M8 12h8"/></svg>` },
  { id: 'split-pdf', title: 'Извлечь страницы', desc: 'Выберите нужные страницы и сохраните их в один новый файл.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/></svg>` },
  { id: 'compress-pdf', title: 'Сжать PDF', desc: 'Уменьшите размер документа с контролем качества.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9l4-4 4 4"/><path d="M16 15l-4 4-4-4"/><path d="M12 3v18"/></svg>` },
  { id: 'pdf-to-jpg', title: 'PDF в JPG', desc: 'Преобразуйте страницы PDF в изображения.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>` },
  { id: 'jpg-to-pdf', title: 'JPG в PDF', desc: 'Создайте PDF из изображений.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m8 17 4 4 4-4"/></svg>` },
  { id: 'rotate-pdf', title: 'Повернуть PDF', desc: 'Поверните страницы на 90 градусов.', icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>` },
];

// --- 2. Компоненты страниц ---
const pages = {
  home: () => `
    <div class="page-enter">
      <section class="hero section-with-bg">
        <div class="bg-graphic hero-bg">
          <svg viewBox="0 0 800 800" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
            <circle cx="400" cy="400" r="380" stroke="var(--border)" stroke-width="2" fill="none" stroke-dasharray="10 20"/>
            <circle cx="400" cy="400" r="280" stroke="var(--border)" stroke-width="2" fill="none" stroke-dasharray="5 15"/>
            <circle cx="400" cy="400" r="180" stroke="var(--border)" stroke-width="1" fill="none"/>
          </svg>
        </div>
        <div class="container">
          <h1 class="hero__title">Работайте с PDF <br><span>без лишних усилий</span></h1>
          <p class="section-subtitle">Бесплатные инструменты для объединения, сжатия и конвертации документов. Всё происходит прямо в вашем браузере.</p>
          <a href="#/tools" class="btn">Начать работу</a>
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
        <a href="#/tools" class="cta-btn">Перейти к инструментам</a>
      </section>
    </div>
  `,
  tools: () => `
    <div class="page-enter section-with-bg">
      <div class="bg-graphic tools-bg">
        <svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="none">
          <defs><pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M 10 0 L 0 0 0 10" fill="none" stroke="var(--border)" stroke-width="0.5"/></pattern></defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>
      <div class="container section">
        <h1 class="section-title">Все инструменты</h1>
        <p class="section-subtitle">Выберите нужный инструмент для работы с вашим документом.</p>
        <div class="tools-grid">
          ${toolsData.map(tool => `
            <a href="#/tool/${tool.id}" class="tool-card">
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
        <svg viewBox="0 0 1000 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <path d="M0,500 Q250,300 500,500 T1000,500" fill="none" stroke="var(--border)" stroke-width="2"/>
          <path d="M0,600 Q250,400 500,600 T1000,600" fill="none" stroke="var(--border)" stroke-width="2" opacity="0.5"/>
          <path d="M0,700 Q250,500 500,700 T1000,700" fill="none" stroke="var(--border)" stroke-width="2" opacity="0.2"/>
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
        <svg viewBox="0 0 1000 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <line x1="500" y1="100" x2="500" y2="900" stroke="var(--border)" stroke-width="40" opacity="0.2"/>
          <line x1="100" y1="500" x2="900" y2="500" stroke="var(--border)" stroke-width="40" opacity="0.2"/>
        </svg>
      </div>
      <div class="container section">
        <h1 class="section-title">Частые вопросы</h1>
        <p class="section-subtitle">Всё, что вы хотели знать о нашем сервисе.</p>
        <div class="faq-wrapper">
          <div class="faq-item"><div class="faq-header">Это действительно бесплатно? <span class="faq-icon">+</span></div><div class="faq-body"><p>Да, все инструменты на сайте абсолютно бесплатны. Мы не берем плату за использование и не требуем регистрации. Проект существует за счет энтузиазма разработчиков и пожертвований.</p></div></div>
          <div class="faq-item"><div class="faq-header">Мои файлы в безопасности? <span class="faq-icon">+</span></div><div class="faq-body"><p>Абсолютно. В отличие от других сервисов, мы не загружаем ваши файлы на сервер. Все операции выполняются локально в вашем браузере с помощью JavaScript. Даже если мы захотим, мы не сможем увидеть ваши документы.</p></div></div>
          <div class="faq-item"><div class="faq-header">Есть ли ограничения по размеру? <span class="faq-icon">+</span></div><div class="faq-body"><p>Ограничения зависят только от оперативной памяти вашего устройства и мощности процессора. Вы можете обрабатывать документы любого размера, который потянет ваш компьютер или телефон.</p></div></div>
          <div class="faq-item"><div class="faq-header">Работает ли на телефоне? <span class="faq-icon">+</span></div><div class="faq-body"><p>Да, сайт полностью адаптивен. Вы можете пользоваться инструментами с любого смартфона или планшета на базе iOS или Android.</p></div></div>
          <div class="faq-item"><div class="faq-header">Можно ли использовать в коммерческих целях? <span class="faq-icon">+</span></div><div class="faq-body"><p>Да, вы можете использовать результаты работы нашего сервиса в любых целях, в том числе коммерческих. Мы не накладываем никаких водяных знаков или ограничений.</p></div></div>
        </div>
      </div>
    </div>
  `
};

const quickToolsHtml = () => `<section class="section quick-tools"><div class="container"><h2 class="section-title">Выберите инструмент</h2><div class="tools-grid">${toolsData.map(t => `<a href="#/tool/${t.id}" class="tool-card"><span class="tool-card__icon">${t.icon}</span><h3 class="tool-card__title">${t.title}</h3><p class="tool-card__desc">${t.desc}</p></a>`).join('')}</div></div></section>`;
const _home = pages.home;
pages.home = () => _home().replace('<section class="section">', quickToolsHtml() + '<section class="section">');

// --- 3. Роутер ---
const appContent = document.getElementById('app-content');
let selectedPages = [];

function navigate() {
  let path = window.location.hash.replace('#', '') || '/';
  document.body.classList.remove('menu-open');
  appContent.innerHTML = '';
  selectedPages = [];
  
  if (path === '/') appContent.innerHTML = pages.home();
  else if (path === '/tools') appContent.innerHTML = pages.tools();
  else if (path === '/about') appContent.innerHTML = pages.about();
  else if (path === '/faq') { appContent.innerHTML = pages.faq(); setupFaqLogic(); }
  else if (path.startsWith('/tool/')) {
    const toolId = path.split('/')[2];
    const tool = toolsData.find(t => t.id === toolId);
    if (tool) {
      const rule = TOOL_RULES[toolId];

      let splitPreviewHtml = '';
      if (toolId === 'split-pdf') {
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
      setupToolLogic(toolId);
    } else {
      appContent.innerHTML = `<div class="page-enter container section" style="text-align: center;"><h1>Инструмент не найден</h1></div>`;
    }
  } else {
    appContent.innerHTML = `<div class="page-enter container section" style="text-align: center;"><h1>404 — Страница не найдена</h1></div>`;
  }
  updateNavLinks(path);
  window.scrollTo(0, 0);
}

function updateNavLinks(path) {
  document.querySelectorAll('.nav__link').forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href').replace('#', '') === path) link.classList.add('active');
  });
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
  'jpg-to-pdf': { multi: true, min: 1, check: isImg, accept: '.jpg,.jpeg,.png,image/jpeg,image/png', hint: 'Перетащите JPG или PNG сюда или нажмите, чтобы выбрать', bad: 'Нужны изображения JPG или PNG.', action: 'Создать PDF' },
};

function toolOptionsHtml(id) {
  if (id === 'rotate-pdf') return `<div class="tool-options show"><h3>Угол поворота</h3><div class="option-group"><select id="opt-angle"><option value="90">90° по часовой стрелке</option><option value="180">180°</option><option value="270">90° против часовой стрелки</option></select></div></div>`;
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

  const canRun = () => files.length >= rule.min && (toolId !== 'split-pdf' || selectedPages.length > 0);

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
    if (toolId === 'split-pdf') {
      if (files[0]) renderPdfPreview(files[0]); else pagesPreview.classList.remove('show');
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
    previewTitle.textContent = 'Анализ документа...';
    try {
      const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
      const total = pdf.numPages;
      selectedPages = Array.from({ length: total }, (_, i) => i);
      const update = () => {
        previewTitle.textContent = `Выбрано ${selectedPages.length} из ${total}`;
        actionBtn.disabled = !canRun();
      };
      update();
      for (let i = 1; i <= total; i++) {
        if (files[0] !== file) return; // файл заменили — прерываем
        const c = await renderToCanvas(await pdf.getPage(i), 0.4);
        const thumb = document.createElement('div');
        thumb.className = 'page-thumb selected';
        thumb.dataset.pageIndex = i - 1;
        thumb.innerHTML = `<div class="page-thumb__number">${i}</div>`;
        thumb.prepend(c);
        thumb.addEventListener('click', () => {
          const idx = i - 1;
          if (selectedPages.includes(idx)) { selectedPages = selectedPages.filter((p) => p !== idx); thumb.classList.remove('selected'); }
          else { selectedPages.push(idx); selectedPages.sort((a, b) => a - b); thumb.classList.add('selected'); }
          update();
        });
        pagesGrid.appendChild(thumb);
      }
      document.getElementById('select-all').onclick = () => { selectedPages = Array.from({ length: total }, (_, i) => i); pagesGrid.querySelectorAll('.page-thumb').forEach((t) => t.classList.add('selected')); update(); };
      document.getElementById('deselect-all').onclick = () => { selectedPages = []; pagesGrid.querySelectorAll('.page-thumb').forEach((t) => t.classList.remove('selected')); update(); };
    } catch (error) {
      console.error(error);
      showToast('error', 'Ошибка', 'Не удалось прочитать PDF. Возможно, он повреждён или защищён паролем.');
      pagesPreview.classList.remove('show');
    }
  }

  actionBtn.addEventListener('click', async () => {
    if (!canRun()) return;
    const setBusy = (t) => { actionBtn.textContent = t; actionBtn.disabled = true; };
    setBusy('Обработка...');
    try {
      const r = await runTool(toolId, files, setBusy);
      showToast('success', r.title, r.desc, r.url, r.name);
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
function showToast(type, title, desc, downloadUrl = null, fileName = '') {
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
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 100);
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
  window.addEventListener('hashchange', navigate);
  navigate();
  initTheme();
  initMouseFollower();
  initMenu();
});