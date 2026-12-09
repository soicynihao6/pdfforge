// --- 0. Импорт библиотек ---
import { PDFDocument, degrees } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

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
          <div class="tech-tags"><span class="tech-tag">Vanilla JS</span><span class="tech-tag">Vite</span><span class="tech-tag">pdf-lib</span><span class="tech-tag">Canvas API</span><span class="tech-tag">WebAssembly</span></div>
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

// --- 3. Роутер ---
const appContent = document.getElementById('app-content');
let selectedPages = [];

function navigate() {
  let path = window.location.hash.replace('#', '') || '/';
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
      const acceptType = toolId === 'jpg-to-pdf' ? 'image/jpeg' : 'application/pdf';
      let instruction = 'Нажмите или перетащите PDF-файлы сюда';
      
      if (toolId === 'jpg-to-pdf') instruction = 'Нажмите или перетащите JPG-картинки';
      if (toolId === 'split-pdf') instruction = 'Загрузите один PDF-файл, чтобы выбрать страницы';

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
            <p class="upload-area__text">${instruction}</p>
            <input type="file" id="file-upload" multiple accept="${acceptType}" />
          </div>
          
          ${splitPreviewHtml}
          
          <div class="extract-btn-container">
            <button class="btn" id="action-btn" disabled>Выполнить</button>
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
function setupToolLogic(toolId) {
  const fileInput = document.getElementById('file-upload');
  const actionBtn = document.getElementById('action-btn');
  const textEl = document.querySelector('.upload-area__text');
  const uploadArea = document.querySelector('.upload-area');
  
  const pagesPreview = document.getElementById('pages-preview');
  const pagesGrid = document.getElementById('pages-grid');
  const previewTitle = document.getElementById('preview-title');

  if (!fileInput || !uploadArea) return;

  // 1. Обработка выбора файлов
  fileInput.addEventListener('change', async (e) => {
    if (e.target.files.length > 0) {
      if (toolId === 'split-pdf') {
        if (e.target.files.length > 1) {
          showToast('error', 'Ошибка', 'Для извлечения страниц выберите только 1 файл.');
          fileInput.value = '';
          return;
        }
        textEl.textContent = `Файл выбран`;
        await renderPdfPreview(e.target.files[0]);
      } else {
        textEl.textContent = `Выбрано файлов: ${e.target.files.length}`;
        actionBtn.disabled = false;
      }
    } else {
      textEl.textContent = 'Нажмите или перетащите файлы сюда';
      actionBtn.disabled = true;
      if (pagesPreview) pagesPreview.classList.remove('show');
    }
  });

  // 2. Drag and Drop
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    uploadArea.addEventListener(eventName, (e) => { e.preventDefault(); e.stopPropagation(); }, false);
  });
  ['dragenter', 'dragover'].forEach(eventName => uploadArea.addEventListener(eventName, () => uploadArea.classList.add('dragover'), false));
  ['dragleave', 'drop'].forEach(eventName => uploadArea.addEventListener(eventName, () => uploadArea.classList.remove('dragover'), false));

  uploadArea.addEventListener('drop', async (e) => {
    const files = e.dataTransfer.files;
    const acceptType = toolId === 'jpg-to-pdf' ? 'image/jpeg' : 'application/pdf';
    const validFiles = Array.from(files).filter(file => file.type === acceptType);

    if (validFiles.length > 0) {
      if (toolId === 'split-pdf' && validFiles.length > 1) {
        showToast('error', 'Ошибка', 'Перетащите только 1 PDF-файл.');
        return;
      }
      const dataTransfer = new DataTransfer();
      validFiles.forEach(file => dataTransfer.items.add(file));
      fileInput.files = dataTransfer.files;
      
      if (toolId === 'split-pdf') {
        textEl.textContent = `Файл выбран`;
        await renderPdfPreview(validFiles[0]);
      } else {
        textEl.textContent = `Выбрано файлов: ${fileInput.files.length}`;
        actionBtn.disabled = false;
      }
    } else {
      showToast('error', 'Неверный формат', `Пожалуйста, перетащите файлы формата ${acceptType}.`);
    }
  });

  // --- Рендеринг превью ---
  async function renderPdfPreview(file) {
    if (!pagesPreview || !pagesGrid) return;
    
    pagesGrid.innerHTML = '';
    pagesPreview.classList.add('show');
    actionBtn.disabled = true;
    textEl.textContent = 'Анализ документа...';

    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      const totalPages = pdf.numPages;

      selectedPages = Array.from({ length: totalPages }, (_, i) => i);
      previewTitle.textContent = `Выберите страницы (всего ${totalPages})`;

      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 0.4 });
        
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({ canvasContext: context, viewport }).promise;

        const thumb = document.createElement('div');
        thumb.className = 'page-thumb selected';
        thumb.dataset.pageIndex = i - 1;
        
        thumb.innerHTML = `
          <canvas></canvas>
          <div class="page-thumb__number">${i}</div>
        `;
        thumb.querySelector('canvas').replaceWith(canvas);

        thumb.addEventListener('click', () => {
          const idx = parseInt(thumb.dataset.pageIndex);
          if (selectedPages.includes(idx)) {
            selectedPages = selectedPages.filter(p => p !== idx);
            thumb.classList.remove('selected');
          } else {
            selectedPages.push(idx);
            selectedPages.sort((a, b) => a - b);
            thumb.classList.add('selected');
          }
          previewTitle.textContent = `Выберите страницы (выбрано ${selectedPages.length} из ${totalPages})`;
          actionBtn.disabled = selectedPages.length === 0;
        });

        pagesGrid.appendChild(thumb);
      }

      previewTitle.textContent = `Выберите страницы (всего ${totalPages})`;
      actionBtn.disabled = false;
      textEl.textContent = `PDF загружен`;

      document.getElementById('select-all').onclick = () => {
        selectedPages = Array.from({ length: totalPages }, (_, i) => i);
        document.querySelectorAll('.page-thumb').forEach(t => t.classList.add('selected'));
        previewTitle.textContent = `Выберите страницы (выбрано ${selectedPages.length} из ${totalPages})`;
        actionBtn.disabled = false;
      };
      
      document.getElementById('deselect-all').onclick = () => {
        selectedPages = [];
        document.querySelectorAll('.page-thumb').forEach(t => t.classList.remove('selected'));
        previewTitle.textContent = `Выберите страницы (выбрано ${selectedPages.length} из ${totalPages})`;
        actionBtn.disabled = true;
      };

    } catch (error) {
      console.error(error);
      showToast('error', 'Ошибка', 'Не удалось отобразить страницы.');
      pagesPreview.classList.remove('show');
    }
  }

  // 3. Обработка кнопки "Выполнить"
  actionBtn.addEventListener('click', async () => {
    const files = fileInput.files;
    if (files.length === 0) return;

    actionBtn.textContent = 'Обработка...';
    actionBtn.disabled = true;

    try {
      if (toolId === 'split-pdf') {
        if (selectedPages.length === 0) throw new Error('Выберите хотя бы одну страницу.');
        
        const arrayBuffer = await files[0].arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const newPdf = await PDFDocument.create();
        
        const copiedPages = await newPdf.copyPages(pdf, selectedPages);
        copiedPages.forEach(page => newPdf.addPage(page));
        
        const bytes = await newPdf.save();
        const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
        showToast('success', 'Готово!', `Извлечено страниц: ${selectedPages.length}`, url, 'extracted.pdf');
      }
      else if (toolId === 'merge-pdf') {
        const mergedPdf = await PDFDocument.create();
        for (const file of files) {
          const arrayBuffer = await file.arrayBuffer();
          const pdf = await PDFDocument.load(arrayBuffer);
          const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
          copiedPages.forEach((page) => mergedPdf.addPage(page));
        }
        const mergedPdfBytes = await mergedPdf.save();
        const url = URL.createObjectURL(new Blob([mergedPdfBytes], { type: 'application/pdf' }));
        showToast('success', 'PDF объединены!', 'Нажмите, чтобы скачать.', url, 'merged.pdf');
      }
      else if (toolId === 'compress-pdf') {
        const arrayBuffer = await files[0].arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        pdf.setTitle(''); pdf.setAuthor(''); pdf.setSubject(''); pdf.setKeywords([]); pdf.setProducer(''); pdf.setCreator('');
        const compressedBytes = await pdf.save();
        const url = URL.createObjectURL(new Blob([compressedBytes], { type: 'application/pdf' }));
        showToast('success', 'PDF сжат!', 'Размер файла уменьшен.', url, 'compressed.pdf');
      }
      else if (toolId === 'jpg-to-pdf') {
        const pdf = await PDFDocument.create();
        for (const file of files) {
          const arrayBuffer = await file.arrayBuffer();
          const image = await pdf.embedJpg(arrayBuffer);
          const page = pdf.addPage([image.width, image.height]);
          page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
        }
        const pdfBytes = await pdf.save();
        const url = URL.createObjectURL(new Blob([pdfBytes], { type: 'application/pdf' }));
        showToast('success', 'PDF создан!', 'Изображения объединены в PDF.', url, 'images.pdf');
      }
      else if (toolId === 'rotate-pdf') {
        const arrayBuffer = await files[0].arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const pages = pdf.getPages();
        pages.forEach(page => page.setRotation(degrees(90)));
        const rotatedBytes = await pdf.save();
        const url = URL.createObjectURL(new Blob([rotatedBytes], { type: 'application/pdf' }));
        showToast('success', 'PDF повернут!', 'Все страницы повернуты на 90°.', url, 'rotated.pdf');
      }
    } catch (error) {
      console.error(error);
      showToast('error', 'Ошибка', error.message || 'Убедитесь, что выбраны корректные файлы.');
    } finally {
      actionBtn.textContent = 'Выполнить';
      actionBtn.disabled = false;
    }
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
  setTimeout(() => { if (toast.parentNode) { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); } }, downloadUrl ? 15000 : 5000);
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
  const savedTheme = localStorage.getItem('pdfforge-theme') || 'light';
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
});