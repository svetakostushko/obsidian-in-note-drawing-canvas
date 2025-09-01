'use strict';

var obsidian = require('obsidian');

// Основной класс плагина
class DrawingCanvasPlugin extends obsidian.Plugin {
    /**
     * Функция, которая выполняется при загрузке плагина.
     * Регистрирует обработчик для кодовых блоков "canvas" и добавляет иконку в ленту.
     */
    async onload() {
        // Регистрируем обработчик, который будет превращать блоки ```canvas``` в холст для рисования.
        this.registerMarkdownCodeBlockProcessor("canvas", this.canvasProcessor.bind(this));
        // Добавляем иконку "кисть" в левую панель (ленту) Obsidian.
        this.addRibbonIcon("brush", "Insert Drawing Canvas", async () => {
            const view = this.app.workspace.getActiveViewOfType(obsidian.MarkdownView);
            if (!view)
                return;
            // При нажатии на иконку вставляем пустой блок для холста в текущую позицию курсора.
            view.editor.replaceSelection("\n```canvas\n\n```\n");
        });
        // Добавляем команду для вызова через палитру команд или по быстрой клавише
        this.addCommand({
            id: 'insert-drawing-canvas',
            name: 'Insert Drawing Canvas', // Это имя будет видно в настройках горячих клавиш
            editorCallback: (editor, view) => {
                // Вставляем пустой блок для холста в текущую позицию курсора.
                editor.replaceSelection("\n```canvas\n\n```\n");
            }
        });
        // Вызываем функцию для внедрения всех необходимых CSS-стилей в документ.
        this.injectCss();
    }
    /**
     * Внедряет CSS-стили, необходимые для панели инструментов и холста,
     * в заголовок (head) HTML-документа.
     */
    injectCss() {
        const style = document.createElement("style");
        style.textContent = `
    /* --- Стили для Панели Инструментов --- */
      .drawing-wrapper .canvas-toolbar {
        position: relative;  /* Не sticky, не fixed */
        top: 0;
        /* цвет панели инструментов */
        background: transparent;
        padding: 8px 12px;
        z-index: 10;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
        /* цвет рамки панели инструментов*/
        border-bottom: 1px solid #371a0381 ;
        flex-shrink: 0;  /* Панель не сжимается */
      }
      .drawing-wrapper .canvas-toolbar button {
        /* 1. Задаем жесткие размеры для идеального квадрата */
        width: 36px;
        height: 36px;
        
        /* 2. Убираем внутренние отступы, так как размер теперь фиксированный */
        padding: 0;

        /* 3. Используем Flexbox для идеального центрирования иконки внутри */
        display: flex;
        align-items: center;
        justify-content: center;

        /* цвет кнопок. transparent */
        background: transparent;
        border: 1px solid #371a0381; /* Делаем рамку у кнопок */
        cursor: pointer;
        font-size: 16px;
        color: #333;
        transition: all 0.15s ease-out;
        border-radius: 6px; /* Добавим небольшое скругление */

        box-shadow: 0px 2px 4px rgba(50, 19, 19, 0.44);
      }
      .drawing-wrapper .canvas-toolbar button:hover {
        /* цвет кнопок при наведении */
        background: #3d1f1316;
        border-radius: 6px;
        /* Добавляем рамку при наведении */
        border-color: #371a0381; 
        
        /* Тень становится чуть глубже и четче, имитируя "приподнятие" */
        box-shadow: 0px 2px 4px rgba(50, 19, 19, 0.44);
        transform: translateY(-2px);
      }
      .drawing-wrapper .canvas-toolbar input[type="range"] {
        -webkit-appearance: none;
        width: 100px;
        height: 4px;
        /* цвет дорожки ползунков */
        background: #F2EEE6;
        border-radius: 2px;
        cursor: pointer;
        margin: 0;
        touch-action: none !important;
      }

      .drawing-wrapper .canvas-toolbar input[type="range"]::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 16px;
        height: 16px;
        /* цвет ползунков */
        background: #D4CBBD ;
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 1px 3px rgba(0,0,0,0.4);
      }

      .drawing-wrapper .canvas-toolbar .color-swatch {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 1px solid transparent;
        cursor: pointer;
        transition: transform 0.2s;
      }
      .drawing-wrapper .canvas-toolbar .color-swatch:hover {
        transform: scale(1.2);
      }
     .drawing-wrapper #colors {
        display: flex;
        gap: 6px;
        margin: 0 6px;
      }

      /* --- Стили для иконок и активных элементов --- */
      .drawing-wrapper .canvas-toolbar .lucide {
        width: 20px;
        height: 20px;
        stroke: #333;
      }
      .drawing-wrapper .canvas-toolbar button.active {
      /* цвет активированной кнопки */
        background: #3d1f1316;
        /* Добавляем рамку при наведении */
        border-color: #371a0381;
        border-radius: 6px;
        
        transform: translateY(1px);
        /* Аккуратная и четкая внутренняя тень для эффекта нажатия */
        box-shadow: 0px 2px 4px rgba(50, 19, 19, 0.44);
      }
      .drawing-wrapper .canvas-toolbar .color-swatch.active {
        border: 1px solid transparent;
        transform: scale(1.3);
      }
      .drawing-wrapper .canvas-toolbar {
        overflow: visible !important;
        position: relative;
        z-index: 10;
      }

     /* Стили для скроллбара в контейнере холста */

      /* 1. Полностью убираем стандартный эффект подсветки Obsidian при наведении на сам контейнер */
      .drawing-wrapper .canvas-container:hover {
        background-color: transparent !important; /* Убиваем подсветку контейнера */
      }

      /* 2. Заставляем скроллбар быть видимым постоянно, а не появляться при наведении */
      .drawing-wrapper .canvas-container {
        overflow-y: scroll !important;
        box-shadow: none !important;
      }

      /* 3. Стилизуем сам скроллбар с повышенной специфичностью, чтобы перебить стили темы */
      .drawing-wrapper .canvas-container::-webkit-scrollbar {
        width: 8px !important;
        background-color: transparent !important; 
      }

      .drawing-wrapper .canvas-container::-webkit-scrollbar-track {
        background-color: transparent !important; /* Цвет "дорожки" */
        border-radius: 0 !important; /* Убираем скругления от темы */
      }

      .drawing-wrapper .canvas-container::-webkit-scrollbar-thumb {
        background-color: #3d1f1316 !important; /* Цвет самого ползунка */
        border-radius: 4px !important; /* Скругляем только ползунок */
        border: none !important; /* Убираем рамки от темы */
      }

      /* 4. Стиль ползунка при наведении на него (а не на весь контейнер) */
      .drawing-wrapper .canvas-container::-webkit-scrollbar-thumb:hover {
        background-color: #3d1f1316 !important; /* Делаем ползунок темнее */
      }
      
      /* --- Стили для переключателя (toggle switch) --- */
      .drawing-wrapper .toggle-switch {
        display: inline-block;
        height: 19px;
        line-height: 19px;
        margin-right: 10px;
        position: relative;
        vertical-align: middle;
        font-size: 9px; /* опционально: 14 / 1.5 */
        user-select: none;
      }

      .drawing-wrapper .toggle-switch .toggle-slider {
        position: relative;
        display: inline-block;
        box-sizing: border-box;
        width: 37px;
        height: 19px;
        border: 1px solid rgba(0, 0, 0, .1);
        border-radius: 25% / 50%;
        vertical-align: top;
        background: #F2EEE6;
        transition: .2s;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
      }

      .drawing-wrapper .toggle-switch .toggle-slider:before {
        content: '';
        position: absolute;
        top: 1px;
        left: 1px;
        display: inline-block;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: white;
        transition: .15s;
      }

      .drawing-wrapper .toggle-switch input[type=checkbox] {
        display: block;
        width: 0;
        height: 0;
        position: absolute;
        z-index: -1;
        opacity: 0;
      }

      .drawing-wrapper .toggle-switch input[type=checkbox]:not(:disabled):active + .toggle-slider:before {
        box-shadow: inset 0 0 2px rgba(0, 0, 0, .3);
      }

      .drawing-wrapper .toggle-switch input[type=checkbox]:checked + .toggle-slider {
      /* цвет активированого чекбокза */
        background: #D4CBBD;
      }

      .drawing-wrapper .toggle-switch input[type=checkbox]:checked + .toggle-slider:before {
        transform: translateX(18px); /* 19px - 1px left padding */
      }

      /* Hover */
      .drawing-wrapper .toggle-switch input[type="checkbox"]:not(:disabled) + .toggle-slider {
        cursor: pointer;
        border-color: #D4CBBD;
      }

      /* Disabled */
      .drawing-wrapper .toggle-switch input[type=checkbox]:disabled + .toggle-slider {
        filter: grayscale(70%);
        border-color: #D4CBBD;
      }
      .drawing-wrapper .toggle-switch input[type=checkbox]:disabled + .toggle-slider:before {
        background: #663D30;
      }

      /* Focus */
      .drawing-wrapper .toggle-switch.focused .toggle-slider:before {
        box-shadow: inset 0px 0px 4px #ff5623;
      }

      /* Класс для выравнивания элементов в выпадающем меню */

      /* Стилизуем сам контейнер меню */
      .drawing-wrapper #eraser-dropdown {
        display: flex;
        flex-direction: column; /* Все элементы внутри будут в столбик */
        gap: 12px;              /* Расстояние МЕЖДУ элементами будет 12px */
        width: 150px;           /* Задаем общую ширину меню */
      }
      
      /* Общие стили для всех настроек */
      .drawing-wrapper .dropdown-setting, .dropdown-setting-checkbox {
        display: flex;
        align-items: center;  /* Выравниваем по центру по вертикали */
        margin-bottom: 12px;     /* внешние отступы (между блоками {текст+ползунок}) */
      }

      .drawing-wrapper .dropdown-setting:last-child {
        margin-bottom: 4px;
      }

      .drawing-wrapper .dropdown-setting-checkbox:last-child {
        margin-bottom: 0;
      }
      
      /* Настройки с ползунками (в столбик) */
      .drawing-wrapper .dropdown-setting {
        flex-direction: column;
        align-items: flex-start; /* Надпись и ползунок выровнены по левому краю */
      }
      
      /* Настройка с чекбоксом (в строку) */
      .drawing-wrapper .dropdown-setting-checkbox {
        flex-direction: row;
        justify-content: space-between; /* Текст слева, переключатель справа */
        gap: 11px;                  /* расстояние между элементами */
        padding: 0;               /* Отступы слева и справа от краёв меню */
      }

      /* Стили для всех надписей в меню */
      .drawing-wrapper .dropdown-setting label,
      .drawing-wrapper .dropdown-setting-checkbox span {
        font-size: 12px;
        margin-bottom: 8px; /* Небольшой отступ от надписи до ползунка */
        white-space: normal;  /* Разрешаем перенос текста, если нужно */
      }

      .drawing-wrapper .dropdown-setting-checkbox span {
        margin-bottom: 0; /* Убираем лишний нижний отступ у текста в строке */
      }
      
      /* Заставляем ползунок занимать всю доступную ширину */
      .drawing-wrapper .dropdown-setting input[type="range"] {
          width: 100%;
      }

      .drawing-wrapper .toolbar-group {
        position: relative; /* Чтобы выпадающее меню позиционировалось относительно группы */
        display: flex;      /* Выравниваем кнопку и стрелку */
        align-items: center;
      }

      /* Выпадающие меню для ручки и ластика */
      .drawing-wrapper #pen-dropdown, #eraser-dropdown {
        display: none;
        position: absolute;
        top: calc(100% + 4px); /* Добавляем небольшой отступ от кнопки */
        left: 0;
        background: white;
        border: 1px solid #ccc;
        padding: 8px;
        box-shadow: 0 2px 5px rgba(0,0,0,0.2);
        border-radius: 4px;
        z-index: 100;
      }

      /* Стилизуем саму стрелку */
      .drawing-wrapper .toolbar-group > span {
        cursor: pointer;
        padding: 4px 0;
        display: inline-flex;
        align-items: center;
      }

      /* --- Подсветка меню ручки и ластика при наведении --- */
      .drawing-wrapper #pen-dropdown-toggle:hover,
      .drawing-wrapper #eraser-dropdown-toggle:hover {
        background: #3d1f1316;
        border-radius: 4px;
      }

      .drawing-wrapper .menu-icon-active {
        background: #3d1f1316 !important; /* !important, чтобы перебить другие стили */
        border-radius: 4px;
      }

      /* --- Стили для инструмента "Рука" --- */
      .drawing-wrapper .canvas-container.hand-tool-active {
        cursor: grab;
      }
      .drawing-wrapper .canvas-container.hand-tool-dragging {
        cursor: grabbing;
      }
    `;
        document.head.appendChild(style);
    }
    /**
     * Главная функция, которая обрабатывает кодовый блок "canvas".
     * Создает всю структуру: панель инструментов, холст и всю логику рисования.
     * @param source - Содержимое кодового блока (не используется).
     * @param el - HTML-элемент, в котором будет рендериться холст.
     * @param ctx - Контекст Markdown-процессора.
     */
    async canvasProcessor(source, el, ctx) {
        // --- 1. СОЗДАНИЕ ОСНОВНЫХ HTML-ЭЛЕМЕНТОВ ---
        // Создаем главный контейнер для всего виджета.
        const wrapper = el.createEl("div", { cls: "drawing-wrapper" });
        wrapper.style.position = "relative";
        // цвет рамки холста
        wrapper.style.border = "1px solid #371a0381";
        wrapper.style.maxHeight = "600px";
        wrapper.style.height = "600px";
        wrapper.style.display = "flex";
        wrapper.style.flexDirection = "column";
        // Создаем панель инструментов и наполняем ее кнопками и контролами.
        const toolbar = wrapper.createEl("div", { cls: "canvas-toolbar" });
        toolbar.innerHTML = `

      <!-- Блок выбора цвета -->
      <div id="colors">
        <div class="color-swatch" data-color="#663D30" style="background:#663D30"></div>
        <div class="color-swatch" data-color="#7C6FC0" style="background:#7C6FC0"></div>
        <div class="color-swatch" data-color="#CD3F55" style="background:#CD3F55"></div>
        <div class="color-swatch" data-color="#A77C6F" style="background:#A77C6F"></div>
        <div class="color-swatch" data-color="#118F81" style="background:#118F81"></div>
        <div class="color-swatch" data-color="#EE7238" style="background:#EE7238"></div>
      </div>

      <!-- Инструменты для рисования фигур -->
      <button id="line-tool" title="Прямая линия"></button>
      <button id="dashed-line-tool" title="Пунктирная линия">---</button>
      <button id="rect-tool" title="Прямоугольник"></button>
      <button id="triangle-free-tool" title="Произвольный треугольник"></button>
      <button id="circle-tool" title="Круг"></button>
    
      <!-- Группа для кисти с выпадающим меню -->
      <div class="toolbar-group">
        <button id="pen-smooth" title="Гладкая кисть"></button>
        <span id="pen-dropdown-toggle"></span>
        <div id="pen-dropdown" style="display: none; position: absolute; top: 100%; left: 0; background: white; border: 1px solid #ccc; padding: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.2); border-radius: 4px; z-index: 100;">
          <div class="dropdown-setting">
            <label>Размер</label>
            <input type="range" id="dropdown-brush-size" min="1" max="20" value="5">
          </div>
          <div class="dropdown-setting">
            <label>Прозрачность</label>
            <input type="range" id="dropdown-opacity" min="0.1" max="1" step="0.1" value="1">
          </div>
        </div>
      </div>

            <!-- Группа для ластика с выпадающим меню -->
      <div class="toolbar-group">
        <button id="eraser" title="Ластик"></button>
        <span id="eraser-dropdown-toggle"></span>
        <div id="eraser-dropdown" style="display: none; position: absolute; top: 100%; left: 0; background: white; border: 1px solid #ccc; padding: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.2); border-radius: 4px; z-index: 100;">
          <div class="dropdown-setting">
            <label>Размер</label>
            <input type="range" id="dropdown-eraser-size" min="1" max="50" value="10">
          </div>
          <div class="dropdown-setting">
            <label>Прозрачность</label>
            <input type="range" id="dropdown-eraser-opacity" min="0.1" max="1" step="0.1" value="1">
          </div>
          <div class="dropdown-setting-checkbox">
            <span>Удалять весь штрих</span>
            <label class="toggle-switch">
              <input type="checkbox" id="full-stroke-eraser" checked>
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
      </div>

      <!-- Инструменты выделения и буфера обмена -->
      <button id="transform-tool" title="Выделить и трансформировать"></button>
      <button id="copy-tool" title="Копировать"></button>
      <button id="cut-tool" title="Вырезать"></button>
      <button id="paste-tool" title="Вставить"></button>

      <!-- Кнопки управления -->
      <button id="hand-tool" title="Рука (перемещение холста)"></button>
      <button id="undo"></button>
      <button id="redo"></button>
      <button id="save"></button>
      <button id="delete-canvas" title="Удалить холст"></button>
    `;
        // Устанавливаем иконки для всех кнопок на панели инструментов.
        obsidian.setIcon(toolbar.querySelector("#pen-smooth"), "pen-tool");
        obsidian.setIcon(toolbar.querySelector("#eraser"), "eraser");
        obsidian.setIcon(toolbar.querySelector("#undo"), "undo");
        obsidian.setIcon(toolbar.querySelector("#redo"), "redo");
        obsidian.setIcon(toolbar.querySelector("#save"), "save");
        obsidian.setIcon(toolbar.querySelector("#delete-canvas"), "trash");
        obsidian.setIcon(toolbar.querySelector("#line-tool"), "slash");
        obsidian.setIcon(toolbar.querySelector("#rect-tool"), "square");
        obsidian.setIcon(toolbar.querySelector("#triangle-free-tool"), "triangle");
        obsidian.setIcon(toolbar.querySelector("#circle-tool"), "circle");
        obsidian.setIcon(toolbar.querySelector("#copy-tool"), "copy");
        obsidian.setIcon(toolbar.querySelector("#cut-tool"), "scissors");
        obsidian.setIcon(toolbar.querySelector("#paste-tool"), "clipboard-paste");
        obsidian.setIcon(toolbar.querySelector("#transform-tool"), "move");
        obsidian.setIcon(toolbar.querySelector("#eraser-dropdown-toggle"), "menu");
        obsidian.setIcon(toolbar.querySelector("#pen-dropdown-toggle"), "menu");
        obsidian.setIcon(toolbar.querySelector("#hand-tool"), "hand");
        // 1. Находим нашу кнопку
        const dashedLineButton = toolbar.querySelector("#dashed-line-tool");
        if (dashedLineButton) {
            // 2. Определяем SVG-код иконки.
            //    ВАЖНО: Атрибуты width, height и class лучше убрать, Obsidian добавит их сам.
            //    stroke="currentColor" позволяет иконке наследовать цвет от темы.
            const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-square-dashed-icon lucide-square-dashed"><path d="M5 3a2 2 0 0 0-2 2"/><path d="M19 3a2 2 0 0 1 2 2"/><path d="M21 19a2 2 0 0 1-2 2"/><path d="M5 21a2 2 0 0 1-2-2"/><path d="M9 3h1"/><path d="M9 21h1"/><path d="M14 3h1"/><path d="M14 21h1"/><path d="M3 9v1"/><path d="M21 9v1"/><path d="M3 14v1"/><path d="M21 14v1"/></svg>`;
            // 3. Вставляем SVG внутрь кнопки
            dashedLineButton.innerHTML = iconSvg;
        }
        // Создаем контейнер для холста (canvas), который будет поддерживать прокрутку.
        const canvasContainer = wrapper.createEl("div", { cls: "canvas-container" });
        canvasContainer.style.flex = "1";
        canvasContainer.style.overflow = "auto";
        canvasContainer.style.position = "relative";
        // Создаем сам элемент <canvas>.
        const canvas = canvasContainer.createEl("canvas", { cls: "drawing-canvas" });
        // --- 2. НАСТРОЙКА ХОЛСТА И КОНТЕКСТА РИСОВАНИЯ ---
        // Получаем 2D-контекст для рисования.
        const ctx2d = canvas.getContext("2d");
        // Устанавливаем большую базовую высоту, чтобы было куда скроллить.
        const baseHeight = 2000;
        canvas.height = baseHeight;
        // цвет фона холста канваса
        canvas.style.background = "transparent";
        canvas.style.touchAction = "none";
        canvas.style.display = "block";
        canvas.style.width = "100%";
        canvas.style.height = baseHeight + "px";
        /**
         * Устанавливает размер холста с учетом плотности пикселей экрана (DPR).
         * Это нужно для четкого отображения на Retina/HiDPI дисплеях.
         */
        function setCanvasSize() {
            const dpr = window.devicePixelRatio || 1;
            canvas.width = canvasContainer.clientWidth * dpr;
            canvas.height = baseHeight * dpr;
            canvas.style.width = canvasContainer.clientWidth + "px";
            canvas.style.height = baseHeight + "px";
            ctx2d.setTransform(1, 0, 0, 1, 0, 0);
            ctx2d.scale(dpr, dpr);
        }
        setCanvasSize();
        // Наблюдаем за изменением размера контейнера, чтобы автоматически обновлять размер холста.
        new ResizeObserver(setCanvasSize).observe(canvasContainer);
        // --- 3. ОБЪЯВЛЕНИЕ ПЕРЕМЕННЫХ СОСТОЯНИЯ ---
        // -- Состояние инструментов и кисти --
        let zoom = 1;
        let tool = "pen"; // Текущий активный инструмент
        let brushSize = 2; // Текущий размер кисти
        let opacity = 1; // Текущая прозрачность кисти
        let eraserSize = 20; // Текущий размер ластика
        let eraserOpacity = 1; // Текущая прозрачность ластика
        let color = "#663D30"; // Текущий выбранный цвет
        let isDrawing = false; // Флаг, указывающий, зажата ли кнопка мыши
        let brushType = "smooth";
        let trianglePoints = []; // Точки для построения треугольника
        let previewMouse = null; // Позиция мыши для предпросмотра фигур
        let isPanning = false; // Флаг, указывающий, что холст перемещается
        let strokeCountWarned = false;
        let panStart = { x: 0, y: 0 }; // Начальная точка клика для перемещения
        let scrollStart = { left: 0, top: 0 }; // Начальная позиция скролла
        // --- Добавляем переменные для оптимизации ---
        const gridCellSize = 100; // Размер ячейки сетки в пикселях. Можешь поэкспериментировать.
        let spatialGrid = new Map(); // Карта для хранения штрихов по ячейкам
        // --- Добавляем холст для быстрой проверки попаданий (Color Picking) ---
        const hitCanvas = document.createElement('canvas');
        const hitCtx = hitCanvas.getContext('2d', { willReadFrequently: true });
        // -- Состояние выделения и трансформации --
        let transformHandles = null; // Координаты 8 маркеров трансформации
        let currentHandle = null; // какой маркер сейчас тянем
        let strokesToDeleteThisDrag = new Set(); // Штрихи, помеченные на удаление в текущем движении
        let isDraggingSelection = false; // Флаг, указывающий, перетаскивается ли всё выделение
        let dragStartPoint = null; // Начальная точка для перетаскивания или изменения размера
        let fullStrokeEraser = true; // Режим ластика: true - удалять весь штрих, false - попиксельно
        let strokes = []; // Массив, хранящий все нарисованные штрихи как объекты Path2D
        let strokeColors = []; // Параллельный массив, хранящий цвета для каждого штриха
        let strokeSizes = []; // Параллельный массив, хранящий размеры для каждого штриха
        let strokeOpacities = []; // Параллельный массив, хранящий прозрачность для каждого штриха
        let currentStrokePoints = []; // Path2D для штриха, который рисуется в данный момент
        let strokeTypes = []; // Хранит тип инструмента для каждого штриха
        let originalBoundingBox = null; // Исходный BBox перед трансформацией
        let originalStrokes = []; // Копии оригинальных штрихов (как массивы точек) для масштабирования
        let originalStrokeSizes = []; // Копии оригинальных размеров
        let selectedStrokes = []; // Массив индексов выделенных штрихов
        let strokesOffset = { x: 0, y: 0 }; // смещение для выделенных штрихов
        let lassoPoints = []; // Точки для инструмента "лассо"
        let selectionBoundingBox = null; // Прямоугольник, описывающий выделенную область
        let copiedStrokesBuffer = [];
        let backgroundImage = null; // Фоновое изображение (используется для попиксельного ластика)
        // --- 4. НАСТРОЙКА СВОЙСТВ РИСОВАНИЯ ПО УМОЛЧАНИЮ ---
        ctx2d.lineCap = "round"; // Скругляем концы линий
        ctx2d.lineJoin = "round"; // Скругляем соединения линий
        let paths = []; // Стек состояний для Undo
        let redoStack = []; // Стек состояний для Redo
        // --- 5. ВНУТРЕННИЕ ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ---
        /**
         * Сохраняет текущее состояние холста (как изображение) в стек `paths` для возможности отмены.
         */
        let saveState = function () {
            const maxHistorySize = strokes.length > 100 ? 5 : 20;
            // Создаем глубокую копию текущего состояния
            const currentState = {
                // Просто создаем новые массивы для каждого штриха и его точек
                strokes: strokes.map(stroke => [...stroke]), // <<< ПРОСТОЕ КЛОНИРОВАНИЕ
                strokeColors: [...strokeColors],
                strokeSizes: [...strokeSizes],
                strokeOpacities: [...strokeOpacities],
                strokeTypes: [...strokeTypes],
                backgroundImage: backgroundImage
            };
            paths.push(currentState);
            redoStack = []; // Очищаем стек Redo при новом действии
            if (paths.length > maxHistorySize) {
                paths.shift();
            }
            // Проверки производительности можно оставить, как были
            if (strokes.length > 50 && !strokeCountWarned) {
                console.warn("Большое количество штрихов может замедлить работу холста");
                strokeCountWarned = true;
            }
            if (strokes.length > 75 && !strokeCountWarned) {
                console.warn("Много штрихов на холсте. Для лучшей производительности рекомендуется периодически сохранять рисунок.");
                strokeCountWarned = true;
            }
        };
        // Добавляем функцию очистки старых состояний
        function optimizePerformance() {
            if (strokes.length > 200) {
                // Объединяем старые штрихи в фоновое изображение
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = canvas.width;
                tempCanvas.height = canvas.height;
                const tempCtx = tempCanvas.getContext('2d');
                // Рисуем первые 100 штрихов на временном холсте
                for (let i = 0; i < 100; i++) {
                    tempCtx.save();
                    tempCtx.globalCompositeOperation = "source-over";
                    tempCtx.strokeStyle = strokeColors[i];
                    tempCtx.lineWidth = strokeSizes[i];
                    tempCtx.globalAlpha = strokeOpacities[i];
                    tempCtx.lineCap = "round";
                    tempCtx.lineJoin = "round";
                    const points = strokes[i];
                    if (points && points.length > 1) {
                        tempCtx.beginPath();
                        tempCtx.moveTo(points[0].x, points[0].y);
                        for (let j = 1; j < points.length; j++) {
                            tempCtx.lineTo(points[j].x, points[j].y);
                        }
                        tempCtx.stroke();
                    }
                    tempCtx.restore();
                }
                // Сохраняем как фон
                backgroundImage = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
                // Удаляем обработанные штрихи
                strokes.splice(0, 100);
                strokeColors.splice(0, 100);
                strokeSizes.splice(0, 100);
                strokeOpacities.splice(0, 100);
                // Обновляем индексы выделенных штрихов
                selectedStrokes = selectedStrokes
                    .map(index => index - 100)
                    .filter(index => index >= 0);
                console.log("Оптимизация выполнена: старые штрихи объединены в фон");
            }
        }
        /**
         * Преобразует индекс штриха в уникальный цвет для рендеринга на скрытом холсте.
         * @param index - Порядковый номер штриха.
         * @returns Строка в формате 'rgb(r,g,b)'.
         */
        function indexToColor(index) {
            const r = index & 255;
            const g = (index >> 8) & 255;
            const b = (index >> 16) & 255;
            return `rgb(${r},${g},${b})`;
        }
        /**
         * Преобразует данные о цвете пикселя обратно в индекс штриха.
         * @param colorData - Массив [r, g, b, a] из getImageData.
         * @returns Индекс штриха.
         */
        function colorToIndex(colorData) {
            const r = colorData[0];
            const g = colorData[1];
            const b = colorData[2];
            return r + (g << 8) + (b << 16);
        }
        /**
         * Обновляет пространственную сетку для одного штриха, чтобы ускорить его поиск.
         * @param strokeIndex - Индекс штриха в главном массиве `strokes`.
         */
        function updateSpatialGridForStroke(strokeIndex) {
            // Старая логика с рисованием на временном холсте больше не нужна.
            // Мы можем напрямую вызвать нашу новую, быструю функцию getBoundingBoxOfStrokes.
            const bounds = getBoundingBoxOfStrokes([strokeIndex], strokes, strokeSizes);
            if (!bounds)
                return;
            const startX = Math.floor(bounds.x / gridCellSize);
            const startY = Math.floor(bounds.y / gridCellSize);
            const endX = Math.floor((bounds.x + bounds.width) / gridCellSize);
            const endY = Math.floor((bounds.y + bounds.height) / gridCellSize);
            for (let x = startX; x <= endX; x++) {
                for (let y = startY; y <= endY; y++) {
                    const key = `${x},${y}`;
                    if (!spatialGrid.has(key)) {
                        spatialGrid.set(key, new Set());
                    }
                    spatialGrid.get(key).add(strokeIndex);
                }
            }
        }
        /**
         * Находит потенциальные штрихи для проверки в заданной области.
         * @param x - Координата X.
         * @param y - Координата Y.
         * @param radius - Радиус поиска (например, размер ластика).
         * @returns Множество индексов штрихов, которые могут быть в этой области.
         */
        function getPotentialStrokes(x, y, radius = 0) {
            const potentialStrokes = new Set();
            const startX = Math.floor((x - radius) / gridCellSize);
            const startY = Math.floor((y - radius) / gridCellSize);
            const endX = Math.floor((x + radius) / gridCellSize);
            const endY = Math.floor((y + radius) / gridCellSize);
            for (let i = startX; i <= endX; i++) {
                for (let j = startY; j <= endY; j++) {
                    const key = `${i},${j}`;
                    if (spatialGrid.has(key)) {
                        spatialGrid.get(key).forEach(strokeIndex => {
                            potentialStrokes.add(strokeIndex);
                        });
                    }
                }
            }
            return potentialStrokes;
        }
        /**
         * Полностью перестраивает всю пространственную сетку.
         * Вызывать при загрузке, очистке или больших изменениях.
         */
        function rebuildSpatialGrid() {
            spatialGrid.clear();
            for (let i = 0; i < strokes.length; i++) {
                updateSpatialGridForStroke(i);
            }
        }
        /**
         * Рассчитывает координаты 8 маркеров для изменения размера выделенной области.
         * @param bbox - Прямоугольник выделенной области.
         */
        function calculateTransformHandles(bbox) {
            const handleSize = 8;
            const offset = 2; // Небольшой отступ от края
            return {
                topLeft: { x: bbox.x - handleSize / 2 - offset, y: bbox.y - handleSize / 2 - offset },
                topRight: { x: bbox.x + bbox.width - handleSize / 2 + offset, y: bbox.y - handleSize / 2 - offset },
                bottomLeft: { x: bbox.x - handleSize / 2 - offset, y: bbox.y + bbox.height - handleSize / 2 + offset },
                bottomRight: { x: bbox.x + bbox.width - handleSize / 2 + offset, y: bbox.y + bbox.height - handleSize / 2 + offset },
                top: { x: bbox.x + bbox.width / 2 - handleSize / 2, y: bbox.y - handleSize / 2 - offset },
                bottom: { x: bbox.x + bbox.width / 2 - handleSize / 2, y: bbox.y + bbox.height - handleSize / 2 + offset },
                left: { x: bbox.x - handleSize / 2 - offset, y: bbox.y + bbox.height / 2 - handleSize / 2 },
                right: { x: bbox.x + bbox.width - handleSize / 2 + offset, y: bbox.y + bbox.height / 2 - handleSize / 2 }
            };
        }
        /**
         * Отрисовывает интерфейс выделения: пунктирную рамку и маркеры трансформации.
         */
        function drawSelectionUI() {
            if (selectionBoundingBox && tool === "transform") {
                // Рисуем пунктирную рамку
                ctx2d.strokeStyle = '#007aff';
                ctx2d.lineWidth = 1;
                ctx2d.setLineDash([6, 3]);
                ctx2d.strokeRect(selectionBoundingBox.x, selectionBoundingBox.y, selectionBoundingBox.width, selectionBoundingBox.height);
                ctx2d.setLineDash([]);
                // Рассчитываем и рисуем маркеры
                transformHandles = calculateTransformHandles(selectionBoundingBox);
                const handleSize = 8;
                ctx2d.fillStyle = '#007aff';
                Object.values(transformHandles).forEach(handle => {
                    ctx2d.fillRect(handle.x, handle.y, handleSize, handleSize);
                });
            }
        }
        // Создаем debounced функции для кнопок
        let lastTransformClick = 0;
        let lastCopyClick = 0;
        let lastPasteClick = 0;
        const debouncedTransform = () => {
            const now = Date.now();
            if (now - lastTransformClick < 300)
                return;
            lastTransformClick = now;
            tool = "transform";
            isDrawing = false;
            isDraggingSelection = false;
            currentHandle = null;
            selectedStrokes = [];
            selectionBoundingBox = null;
            transformHandles = null;
            redrawAllStrokes();
            updateToolButtons();
            toolbar.querySelectorAll(".color-swatch").forEach(s => s.classList.remove("active"));
        };
        const debouncedCopy = () => {
            const now = Date.now();
            if (now - lastCopyClick < 300)
                return;
            lastCopyClick = now;
            // Проверяем, есть ли выделенные штрихи
            if (selectedStrokes.length === 0) {
                console.log("Нечего копировать. Сначала выделите область с помощью инструмента 'Выделить'.");
                return;
            }
            // Копируем выделенные штрихи в буфер
            copiedStrokesBuffer = []; // Очищаем буфер
            for (const index of selectedStrokes) {
                copiedStrokesBuffer.push({
                    points: [...strokes[index]],
                    color: strokeColors[index],
                    size: strokeSizes[index],
                    opacity: strokeOpacities[index],
                    type: strokeTypes[index]
                });
            }
            console.log(`${copiedStrokesBuffer.length} штрихов скопировано в буфер.`);
            // Можно раскомментировать, если хотите всплывающее уведомление
            // new Notice(`${copiedStrokesBuffer.length} штрихов скопировано!`);
        };
        const debouncedPaste = () => {
            const now = Date.now();
            if (now - lastPasteClick < 300)
                return;
            lastPasteClick = now;
            if (copiedStrokesBuffer.length === 0) {
                console.log("Буфер обмена пуст.");
                return;
            }
            saveState();
            const tempPaths = copiedStrokesBuffer.map(s => s.points);
            const tempSizes = copiedStrokesBuffer.map(s => s.size);
            const tempIndices = copiedStrokesBuffer.map((_, i) => i);
            const sourceBbox = getBoundingBoxOfStrokes(tempIndices, tempPaths, tempSizes);
            if (!sourceBbox) {
                console.error("Не удалось получить границы скопированных элементов.");
                return;
            }
            const sourceCenterX = sourceBbox.x + sourceBbox.width / 2;
            const sourceCenterY = sourceBbox.y + sourceBbox.height / 2;
            const pasteX = canvasContainer.scrollLeft + canvasContainer.clientWidth / 2;
            const pasteY = canvasContainer.scrollTop + canvasContainer.clientHeight / 2;
            const deltaX = pasteX - sourceCenterX;
            const deltaY = pasteY - sourceCenterY;
            const newStrokeIndices = [];
            new DOMMatrix().translate(deltaX, deltaY);
            for (const copied of copiedStrokesBuffer) {
                // Применяем смещение к каждой точке
                const newPoints = copied.points.map(p => ({
                    x: p.x + deltaX,
                    y: p.y + deltaY
                }));
                strokes.push(newPoints);
                strokeColors.push(copied.color);
                strokeSizes.push(copied.size);
                strokeOpacities.push(copied.opacity);
                strokeTypes.push(copied.type);
                newStrokeIndices.push(strokes.length - 1);
            }
            selectionBoundingBox = null;
            transformHandles = null;
            currentHandle = null;
            isDrawing = false;
            isDraggingSelection = false;
            selectedStrokes = newStrokeIndices;
            tool = "transform";
            updateToolButtons();
            redrawAllStrokes();
            selectionBoundingBox = getBoundingBoxOfStrokes(selectedStrokes, strokes, strokeSizes);
            if (selectionBoundingBox) {
                drawSelectionUI();
            }
            console.log(`${newStrokeIndices.length} штрихов вставлено и выделено.`);
            toolbar.querySelectorAll(".color-swatch").forEach(s => s.classList.remove("active"));
        };
        let lastCutClick = 0; // Добавьте эту переменную рядом с lastCopyClick и т.д.
        const debouncedCut = () => {
            const now = Date.now();
            if (now - lastCutClick < 300)
                return;
            lastCutClick = now;
            if (selectedStrokes.length === 0) {
                console.log("Нечего вырезать.");
                return;
            }
            saveState(); // Сохраняем состояние для возможности отмены
            // 1. Копируем выделенные штрихи в буфер (аналогично 'copy-tool')
            copiedStrokesBuffer = []; // Очищаем буфер
            for (const index of selectedStrokes) {
                copiedStrokesBuffer.push({
                    points: [...strokes[index]],
                    color: strokeColors[index],
                    size: strokeSizes[index],
                    opacity: strokeOpacities[index],
                    type: strokeTypes[index]
                });
            }
            console.log(`${copiedStrokesBuffer.length} штрихов вырезано и скопировано.`);
            // 2. Удаляем выделенные штрихи с холста
            // Создаем новые массивы, исключая удаляемые элементы. Это безопаснее, чем splice в цикле.
            const newStrokes = [];
            const newStrokeColors = [];
            const newStrokeSizes = [];
            const newStrokeOpacities = [];
            const newStrokeTypes = [];
            for (let i = 0; i < strokes.length; i++) {
                if (!selectedStrokes.includes(i)) {
                    newStrokes.push(strokes[i]);
                    newStrokeColors.push(strokeColors[i]);
                    newStrokeSizes.push(strokeSizes[i]);
                    newStrokeOpacities.push(strokeOpacities[i]);
                    newStrokeTypes.push(strokeTypes[i]);
                }
            }
            strokes = newStrokes;
            strokeColors = newStrokeColors;
            strokeSizes = newStrokeSizes;
            strokeOpacities = newStrokeOpacities;
            strokeTypes = newStrokeTypes;
            // 3. Сбрасываем выделение и обновляем холст
            selectedStrokes = [];
            selectionBoundingBox = null;
            transformHandles = null;
            rebuildSpatialGrid();
            redrawAllStrokes();
        };
        /**
         * Определяет, находится ли курсор мыши над одним из маркеров трансформации.
         * @param x - Координата X курсора.
         * @param y - Координата Y курсора.
         * @returns Имя маркера ('topLeft', 'right', и т.д.) или null.
         */
        function getHandleAtPoint(x, y) {
            if (!transformHandles)
                return null;
            const handleSize = 8;
            const tolerance = 4;
            for (const [name, handle] of Object.entries(transformHandles)) {
                if (x >= handle.x - tolerance && x <= handle.x + handleSize + tolerance &&
                    y >= handle.y - tolerance && y <= handle.y + handleSize + tolerance) {
                    return name;
                }
            }
            return null;
        }
        /**
         * Перерисовывает холст, исключая уже выделенные штрихи.
         * Используется при перетаскивании, чтобы не было "двойного" изображения.
         */
        function redrawWithoutSelectedStrokes() {
            ctx2d.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < strokes.length; i++) {
                if (strokesToDeleteThisDrag.has(i)) {
                    continue; // Пропускаем отрисовку штрихов, помеченных на удаление
                }
                if (!selectedStrokes.includes(i)) {
                    ctx2d.save();
                    ctx2d.globalCompositeOperation = "source-over";
                    ctx2d.strokeStyle = strokeColors[i];
                    ctx2d.lineWidth = strokeSizes[i];
                    ctx2d.globalAlpha = strokeOpacities[i];
                    ctx2d.lineCap = "round";
                    ctx2d.lineJoin = "round";
                    const points = strokes[i];
                    if (points && points.length > 1) {
                        ctx2d.beginPath();
                        ctx2d.moveTo(points[0].x, points[0].y);
                        for (let j = 1; j < points.length; j++) {
                            ctx2d.lineTo(points[j].x, points[j].y);
                        }
                        ctx2d.stroke();
                    }
                    ctx2d.restore();
                }
            }
        }
        /**
         * Отрисовывает холст на основе переданного объекта состояния.
         * @param state - Объект DrawingState, который нужно отрисовать.
         */
        function redrawFromState(state) {
            ctx2d.clearRect(0, 0, canvas.width, canvas.height);
            // Сначала рисуем фон, если он есть
            if (state.backgroundImage) {
                ctx2d.putImageData(state.backgroundImage, 0, 0);
            }
            // Затем рисуем все штрихи из этого состояния
            for (let i = 0; i < state.strokes.length; i++) {
                ctx2d.save();
                ctx2d.globalCompositeOperation = "source-over";
                ctx2d.strokeStyle = state.strokeColors[i];
                ctx2d.lineWidth = state.strokeSizes[i];
                ctx2d.globalAlpha = state.strokeOpacities[i];
                ctx2d.lineCap = "round";
                ctx2d.lineJoin = "round";
                const points = state.strokes[i];
                if (points && points.length > 1) {
                    const strokeType = state.strokeTypes[i];
                    if (strokeType === 'dashed-line') {
                        ctx2d.setLineDash([10, 5]);
                    }
                    ctx2d.beginPath();
                    ctx2d.moveTo(points[0].x, points[0].y);
                    for (let j = 1; j < points.length; j++) {
                        ctx2d.lineTo(points[j].x, points[j].y);
                    }
                    ctx2d.stroke();
                }
                ctx2d.restore();
            }
        }
        /**
     * Вычисляет минимальный прямоугольник, который полностью охватывает группу штрихов.
     * НОВАЯ ВЕРСИЯ: Быстрый математический расчет без рендеринга.
     */
        function getBoundingBoxOfStrokes(strokeIndices, strokesArray, strokeSizesArray) {
            if (strokeIndices.length === 0)
                return null;
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            let maxStrokeSize = 0;
            // 1. Находим крайние точки среди всех выделенных штрихов
            for (const index of strokeIndices) {
                const points = strokesArray[index];
                if (!points || points.length === 0)
                    continue;
                // Обновляем максимальный размер кисти
                if (strokeSizesArray[index] > maxStrokeSize) {
                    maxStrokeSize = strokeSizesArray[index];
                }
                for (const point of points) {
                    minX = Math.min(minX, point.x);
                    minY = Math.min(minY, point.y);
                    maxX = Math.max(maxX, point.x);
                    maxY = Math.max(maxY, point.y);
                }
            }
            // Если штрихи были пустыми
            if (minX === Infinity)
                return null;
            // 2. Добавляем отступ, равный половине максимальной толщины линии,
            // чтобы рамка выделения охватывала всю толщину штриха.
            const padding = maxStrokeSize / 2 + 2; // +2 для небольшого зазора
            return {
                x: minX - padding,
                y: minY - padding,
                width: (maxX - minX) + padding * 2,
                height: (maxY - minY) + padding * 2
            };
        }
        /**
         * Рисует выделенные штрихи с заданным смещением (для предпросмотра перетаскивания).
         * @param offsetX - Смещение по X.
         * @param offsetY - Смещение по Y.
         */
        function drawSelectedStrokesWithOffset(offsetX, offsetY) {
            ctx2d.save();
            ctx2d.translate(offsetX, offsetY);
            for (const index of selectedStrokes) {
                ctx2d.globalCompositeOperation = "source-over";
                ctx2d.strokeStyle = strokeColors[index];
                ctx2d.lineWidth = strokeSizes[index];
                ctx2d.globalAlpha = strokeOpacities[index];
                ctx2d.lineCap = "round";
                ctx2d.lineJoin = "round";
                const points = strokes[index];
                if (points && points.length > 1) {
                    ctx2d.beginPath();
                    ctx2d.moveTo(points[0].x, points[0].y);
                    for (let j = 1; j < points.length; j++) {
                        ctx2d.lineTo(points[j].x, points[j].y);
                    }
                    ctx2d.stroke();
                }
            }
            ctx2d.restore();
        }
        /**
         * Полностью очищает и перерисовывает все штрихи на холсте из массива `strokes`.
         */
        function redrawAllStrokes() {
            const maxStrokesForFullRedraw = 300; // Защита от зависания при большом количестве штрихов
            if (strokes.length > maxStrokesForFullRedraw) {
                // Вместо полного отказа, делаем упрощенную перерисовку
                console.warn("Слишком много штрихов, используется упрощенная отрисовка");
                ctx2d.clearRect(0, 0, canvas.width, canvas.height);
                // Рисуем только последние 50 штрихов для производительности
                const startIndex = Math.max(0, strokes.length - 50);
                for (let i = startIndex; i < strokes.length; i++) {
                    ctx2d.save();
                    ctx2d.globalCompositeOperation = "source-over";
                    ctx2d.strokeStyle = strokeColors[i];
                    ctx2d.lineWidth = strokeSizes[i];
                    ctx2d.globalAlpha = strokeOpacities[i];
                    ctx2d.lineCap = "round";
                    ctx2d.lineJoin = "round";
                    const points = strokes[i];
                    if (points && points.length > 1) {
                        ctx2d.beginPath();
                        ctx2d.moveTo(points[0].x, points[0].y);
                        for (let j = 1; j < points.length; j++) {
                            ctx2d.lineTo(points[j].x, points[j].y);
                        }
                        ctx2d.stroke();
                    }
                    ctx2d.restore();
                }
                return;
            }
            ctx2d.clearRect(0, 0, canvas.width, canvas.height);
            // Сначала рисуем фон, если он есть
            if (backgroundImage) {
                ctx2d.putImageData(backgroundImage, 0, 0);
            }
            for (let i = 0; i < strokes.length; i++) {
                if (strokesToDeleteThisDrag.has(i))
                    continue;
                const currentPoints = strokes[i];
                ctx2d.save();
                ctx2d.globalCompositeOperation = "source-over";
                ctx2d.strokeStyle = strokeColors[i];
                ctx2d.fillStyle = strokeColors[i]; // Добавляем цвет заливки для точек
                ctx2d.lineWidth = strokeSizes[i];
                ctx2d.globalAlpha = strokeOpacities[i];
                ctx2d.lineCap = "round";
                ctx2d.lineJoin = "round";
                if (currentPoints.length === 1) {
                    // Рисуем одну точку как маленький круг
                    const point = currentPoints[0];
                    const radius = strokeSizes[i] / 2;
                    ctx2d.beginPath();
                    ctx2d.arc(point.x, point.y, radius, 0, 2 * Math.PI);
                    ctx2d.fill();
                }
                else {
                    // Проверяем, какой тип у текущего штриха
                    const strokeType = strokeTypes[i];
                    if (strokeType === 'dashed-line') {
                        ctx2d.setLineDash([10, 5]); // Устанавливаем пунктир
                    }
                    // Рисуем линию, как и раньше
                    ctx2d.beginPath();
                    ctx2d.moveTo(currentPoints[0].x, currentPoints[0].y);
                    for (let j = 1; j < currentPoints.length; j++) {
                        ctx2d.lineTo(currentPoints[j].x, currentPoints[j].y);
                    }
                    ctx2d.stroke();
                    // ВАЖНО: сбрасываем пунктир, чтобы он не применялся к следующим фигурам
                    if (strokeType === 'dashed-line') {
                        ctx2d.setLineDash([]);
                    }
                }
                ctx2d.restore();
                continue; // Пропускаем старую логику рисования ниже
            }
        }
        /**
         * Вычисляет минимальное расстояние от точки (p) до отрезка, заданного точками (v, w).
         */
        function distanceToSegment(p, v, w) {
            const l2 = (v.x - w.x) ** 2 + (v.y - w.y) ** 2;
            if (l2 === 0)
                return Math.sqrt((p.x - v.x) ** 2 + (p.y - v.y) ** 2);
            let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
            t = Math.max(0, Math.min(1, t));
            const closestX = v.x + t * (w.x - v.x);
            const closestY = v.y + t * (w.y - v.y);
            return Math.sqrt((p.x - closestX) ** 2 + (p.y - closestY) ** 2);
        }
        // Переменная для хранения последней точки при рисовании
        let lastPoint = null;
        /**
         * Обновляет внешний вид кнопок на панели инструментов, подсвечивая активную.
         */
        function updateToolButtons() {
            const buttons = [
                "pen-smooth",
                "eraser",
                "line-tool",
                "dashed-line-tool",
                "rect-tool",
                "triangle-free-tool",
                "circle-tool",
                "transform-tool",
                "hand-tool"
            ];
            buttons.forEach(id => {
                toolbar.querySelector(`#${id}`)?.classList.remove("active");
                // Убираем класс курсора на всякий случай
                canvasContainer.classList.remove("hand-tool-active");
                canvasContainer.classList.remove("hand-tool-dragging");
            });
            if (tool === "eraser") {
                toolbar.querySelector("#eraser")?.classList.add("active");
            }
            else if (tool === "line") {
                toolbar.querySelector("#line-tool")?.classList.add("active");
            }
            else if (tool === "dashed-line") {
                toolbar.querySelector("#dashed-line-tool")?.classList.add("active");
            }
            else if (tool === "rect") {
                toolbar.querySelector("#rect-tool")?.classList.add("active");
            }
            else if (tool === "triangle-free-tool") {
                toolbar.querySelector("#triangle-free-tool")?.classList.add("active");
            }
            else if (tool === "circle-tool") {
                toolbar.querySelector("#circle-tool")?.classList.add("active");
            }
            else if (tool === "transform") {
                toolbar.querySelector("#transform-tool")?.classList.add("active");
            }
            else if (tool === "hand") {
                toolbar.querySelector("#hand-tool")?.classList.add("active");
                canvasContainer.classList.add("hand-tool-active");
            }
            else {
                const brushId = {
                    smooth: "pen-smooth"
                }[brushType];
                toolbar.querySelector(`#${brushId}`)?.classList.add("active");
            }
        }
        // --- 6. ДОБАВЛЕНИЕ ОБРАБОТЧИКОВ СОБЫТИЙ ---
        // -- Обработчики для выпадающих меню --
        const dropdownToggle = toolbar.querySelector("#eraser-dropdown-toggle");
        const dropdownMenu = toolbar.querySelector("#eraser-dropdown");
        const fullStrokeToggle = toolbar.querySelector("#full-stroke-eraser");
        // Показывает/скрывает меню ластика при клике
        dropdownToggle.addEventListener("click", (e) => {
            e.stopPropagation();
            // Сначала закрываем меню ручки, если оно было открыто
            penDropdownMenu.style.display = "none";
            penDropdownToggle.classList.remove("menu-icon-active");
            tool = "eraser";
            // Очищаем состояние трансформации
            selectedStrokes = [];
            selectionBoundingBox = null;
            transformHandles = null;
            isDraggingSelection = false;
            currentHandle = null;
            updateToolButtons();
            toolbar.querySelectorAll(".color-swatch").forEach(s => s.classList.remove("active"));
            const dropdownEraserSize = toolbar.querySelector("#dropdown-eraser-size");
            const dropdownEraserOpacity = toolbar.querySelector("#dropdown-eraser-opacity");
            dropdownEraserSize.value = eraserSize.toString();
            dropdownEraserOpacity.value = eraserOpacity.toString();
            fullStrokeToggle.checked = fullStrokeEraser;
            const isVisible = dropdownMenu.style.display === "block";
            dropdownMenu.style.display = isVisible ? "none" : "block";
            dropdownToggle.classList.toggle("menu-icon-active", !isVisible);
            redrawAllStrokes();
        });
        // Закрывает выпадающие меню при клике вне их области
        document.addEventListener("click", (e) => {
            if (!dropdownMenu.contains(e.target) && !(dropdownToggle.contains(e.target))) {
                dropdownMenu.removeAttribute("data-visible");
                dropdownMenu.style.display = "none";
                dropdownToggle.classList.remove("menu-icon-active");
            }
        });
        // Выносное меню для ручки
        const penDropdownToggle = toolbar.querySelector("#pen-dropdown-toggle");
        const penDropdownMenu = toolbar.querySelector("#pen-dropdown");
        // Показывает/скрывает меню кисти при клике
        penDropdownToggle.addEventListener("click", (e) => {
            e.stopPropagation();
            // Сначала закрываем меню ластика, если оно было открыто
            dropdownMenu.style.display = "none";
            dropdownToggle.classList.remove("menu-icon-active");
            tool = "pen";
            brushType = "smooth";
            // Очищаем состояние трансформации
            selectedStrokes = [];
            selectionBoundingBox = null;
            transformHandles = null;
            isDraggingSelection = false;
            currentHandle = null;
            updateToolButtons();
            const dropdownBrushSize = toolbar.querySelector("#dropdown-brush-size");
            const dropdownOpacity = toolbar.querySelector("#dropdown-opacity");
            dropdownBrushSize.value = brushSize.toString();
            dropdownOpacity.value = opacity.toString();
            const isVisible = penDropdownMenu.style.display === "block";
            penDropdownMenu.style.display = isVisible ? "none" : "block";
            penDropdownToggle.classList.toggle("menu-icon-active", !isVisible);
            redrawAllStrokes();
        });
        // Закрытие при клике вне меню
        document.addEventListener("click", (e) => {
            if (!penDropdownMenu.contains(e.target) && !(penDropdownToggle.contains(e.target))) {
                penDropdownMenu.style.display = "none";
                penDropdownToggle.classList.remove("menu-icon-active");
            }
        });
        // -- Обработчики для ползунков в меню --
        const dropdownBrushSize = toolbar.querySelector("#dropdown-brush-size");
        const dropdownOpacity = toolbar.querySelector("#dropdown-opacity");
        dropdownBrushSize.addEventListener("input", (e) => {
            brushSize = parseInt(e.target.value);
        });
        dropdownOpacity.addEventListener("input", (e) => {
            opacity = parseFloat(e.target.value);
        });
        // В существующем обработчике добавьте:
        fullStrokeToggle.checked = fullStrokeEraser;
        // И добавьте новый обработчик после существующего:
        fullStrokeToggle.addEventListener("change", (e) => {
            fullStrokeEraser = e.target.checked;
        });
        // -- Обработчики для событий мыши на холсте --
        /**
         * Обработчик события "кнопка мыши зажата".
         * Начинает процесс рисования, выделения или трансформации в зависимости от выбранного инструмента.
         * РАБОТАЕТ ТОЛЬКО СО СТИЛУСОМ!
         */
        canvas.addEventListener("pointerdown", (e) => {
            // ✨ ФИЛЬТР СТИЛУСА: игнорируем все, кроме стилуса и мыши
            if (e.pointerType === "touch") {
                e.preventDefault();
                return; // Полностью игнорируем касания пальцем
            }
            // --- Закрываем выпадающие меню при начале рисования ---
            if (dropdownMenu.style.display === "block" || penDropdownMenu.style.display === "block") {
                dropdownMenu.style.display = "none";
                penDropdownMenu.style.display = "none";
                dropdownToggle.classList.remove("menu-icon-active");
                penDropdownToggle.classList.remove("menu-icon-active");
            }
            const x = e.offsetX / zoom;
            const y = e.offsetY / zoom;
            saveState();
            // ЗАМЕНИТЬ СТАРЫЙ БЛОК НА ЭТОТ
            if (tool === 'eraser' && fullStrokeEraser) {
                isDrawing = true; // Начинаем сессию стирания
                strokesToDeleteThisDrag.clear(); // Очищаем список на удаление для нового движения
                const x = e.offsetX / zoom;
                const y = e.offsetY / zoom;
                // Используем тот же быстрый метод для поиска первого штриха
                hitCanvas.width = canvas.width;
                hitCanvas.height = canvas.height;
                const potentialStrokes = getPotentialStrokes(x, y, eraserSize);
                if (potentialStrokes.size > 0) {
                    hitCtx.clearRect(0, 0, hitCanvas.width, hitCanvas.height);
                    const dpr = window.devicePixelRatio || 1;
                    hitCtx.save();
                    hitCtx.scale(dpr, dpr);
                    potentialStrokes.forEach(i => {
                        hitCtx.strokeStyle = indexToColor(i);
                        hitCtx.lineWidth = strokeSizes[i] + eraserSize;
                        hitCtx.lineCap = "round";
                        hitCtx.lineJoin = "round";
                        const points = strokes[i];
                        if (points && points.length > 1) {
                            hitCtx.beginPath();
                            hitCtx.moveTo(points[0].x, points[0].y);
                            for (let j = 1; j < points.length; j++) {
                                hitCtx.lineTo(points[j].x, points[j].y);
                            }
                            hitCtx.stroke();
                        }
                    });
                    hitCtx.restore();
                    const pixelData = hitCtx.getImageData(x * dpr, y * dpr, 1, 1).data;
                    if (pixelData[3] > 0) {
                        const indexToDelete = colorToIndex(pixelData);
                        if (strokes[indexToDelete]) {
                            strokesToDeleteThisDrag.add(indexToDelete); // Добавляем в список на удаление
                            redrawAllStrokes(); // Перерисовываем, чтобы скрыть помеченный штрих
                        }
                    }
                }
                return; // Выходим, чтобы не запустить другую логику рисования
            }
            if (tool === 'hand') {
                isPanning = true;
                panStart = { x: e.clientX, y: e.clientY };
                scrollStart = { left: canvasContainer.scrollLeft, top: canvasContainer.scrollTop };
                canvasContainer.classList.add("hand-tool-dragging");
                e.preventDefault();
                return; // Важно! Прерываем выполнение, чтобы не начать рисовать.
            }
            // Проверяем новый инструмент трансформации
            if (tool === "transform") {
                const handle = getHandleAtPoint(x, y);
                if (handle && selectionBoundingBox) {
                    // Начинаем масштабирование - сохраняем оригинальные данные
                    currentHandle = handle;
                    dragStartPoint = { x, y };
                    originalBoundingBox = { ...selectionBoundingBox };
                    // Сохраняем глубокие копии массивов точек для масштабирования
                    originalStrokes = selectedStrokes.map(index => [...strokes[index]]);
                    originalStrokeSizes = selectedStrokes.map(index => strokeSizes[index]);
                    return;
                }
                else if (selectionBoundingBox &&
                    x >= selectionBoundingBox.x && x <= selectionBoundingBox.x + selectionBoundingBox.width &&
                    y >= selectionBoundingBox.y && y <= selectionBoundingBox.y + selectionBoundingBox.height) {
                    // Начинаем перетаскивание
                    isDraggingSelection = true;
                    dragStartPoint = { x, y };
                    strokesOffset = { x: 0, y: 0 };
                    return;
                }
                else {
                    // Начинаем новое выделение лассо
                    isDrawing = true;
                    lassoPoints = [{ x, y }];
                    selectedStrokes = [];
                    selectionBoundingBox = null;
                    transformHandles = null;
                    redrawAllStrokes();
                    return;
                }
            }
            // Для всех остальных инструментов
            isDrawing = true;
            lastPoint = { x, y };
            ctx2d.beginPath();
            ctx2d.moveTo(x, y);
            if (tool === "pen") {
                currentStrokePoints = [{ x, y }]; // Начинаем новый штрих с первой точки
            }
            if (tool === "line") {
                isDrawing = true;
                const x = e.offsetX / zoom;
                const y = e.offsetY / zoom;
                lastPoint = { x, y };
                saveState();
                return;
            }
            if (tool === "rect") {
                isDrawing = true;
                const x = e.offsetX / zoom;
                const y = e.offsetY / zoom;
                lastPoint = { x, y };
                saveState();
                return;
            }
            if (tool === "triangle-free-tool") {
                const x = e.offsetX / zoom;
                const y = e.offsetY / zoom;
                trianglePoints.push({ x, y });
                if (trianglePoints.length === 3) {
                    // Восстанавливаем холст из последнего сохраненного состояния
                    if (paths.length > 0) {
                        redrawFromState(paths[paths.length - 1]);
                    }
                    else {
                        ctx2d.clearRect(0, 0, canvas.width, canvas.height);
                    }
                    ctx2d.beginPath();
                    ctx2d.moveTo(trianglePoints[0].x, trianglePoints[0].y);
                    ctx2d.lineTo(trianglePoints[1].x, trianglePoints[1].y);
                    ctx2d.lineTo(trianglePoints[2].x, trianglePoints[2].y);
                    ctx2d.closePath();
                    ctx2d.lineWidth = brushSize;
                    ctx2d.strokeStyle = color;
                    ctx2d.globalAlpha = opacity;
                    ctx2d.stroke();
                    // Сохраняем треугольник как массив из 4 точек (чтобы замкнуть контур)
                    const triangleStrokePoints = [
                        { x: trianglePoints[0].x, y: trianglePoints[0].y },
                        { x: trianglePoints[1].x, y: trianglePoints[1].y },
                        { x: trianglePoints[2].x, y: trianglePoints[2].y },
                        { x: trianglePoints[0].x, y: trianglePoints[0].y } // Замыкающая точка
                    ];
                    strokes.push(triangleStrokePoints);
                    strokeColors.push(color);
                    strokeSizes.push(brushSize);
                    strokeOpacities.push(opacity);
                    strokeTypes.push(tool);
                    updateSpatialGridForStroke(strokes.length - 1);
                    previewMouse = null;
                    trianglePoints = []; // сбрасываем после отрисовки
                    saveState(); // сохранить только фигуру, без точек
                }
                return;
            }
            if (tool === "circle-tool") {
                const x = e.offsetX / zoom;
                const y = e.offsetY / zoom;
                lastPoint = { x, y };
                saveState();
                return;
            }
        });
        /**
         * Обработчик события "движение мыши".
         * Продолжает рисование, выделение или трансформацию, если кнопка мыши зажата.
         * РАБОТАЕТ ТОЛЬКО СО СТИЛУСОМ!
         */
        canvas.addEventListener("pointermove", (e) => {
            // ✨ ФИЛЬТР СТИЛУСА: игнорируем все, кроме стилуса и мыши
            if (e.pointerType === "touch") {
                e.preventDefault();
                return; // Полностью игнорируем касания пальцем
            }
            // Ограничиваем только сложные операции, но не базовое рисование
            const performanceMode = strokes.length > 100;
            const x = e.offsetX / zoom;
            const y = e.offsetY / zoom;
            if (isPanning) {
                const dx = e.clientX - panStart.x;
                const dy = e.clientY - panStart.y;
                canvasContainer.scrollLeft = scrollStart.left - dx;
                canvasContainer.scrollTop = scrollStart.top - dy;
                e.preventDefault();
                return; // Прерываем, чтобы не рисовать во время панорамирования
            }
            // Для режима производительности пропускаем только предпросмотры и сложные операции
            if (performanceMode && !isDrawing) {
                // Пропускаем предпросмотры треугольника, но не блокируем начало рисования
                if (tool === "triangle-free-tool" && trianglePoints.length > 0) {
                    return; // Пропускаем только предпросмотр
                }
            }
            if (tool === 'transform') {
                // Масштабирование
                if (currentHandle && dragStartPoint && originalBoundingBox) {
                    const totalDeltaX = x - dragStartPoint.x;
                    const totalDeltaY = y - dragStartPoint.y;
                    // Работаем с оригинальным bbox
                    let newBbox = { ...originalBoundingBox };
                    let transformOriginX = originalBoundingBox.x;
                    let transformOriginY = originalBoundingBox.y;
                    // Определяем изменения размеров на основе оригинального bbox
                    switch (currentHandle) {
                        case 'topLeft':
                            newBbox.x = originalBoundingBox.x + totalDeltaX;
                            newBbox.y = originalBoundingBox.y + totalDeltaY;
                            newBbox.width = originalBoundingBox.width - totalDeltaX;
                            newBbox.height = originalBoundingBox.height - totalDeltaY;
                            transformOriginX = originalBoundingBox.x + originalBoundingBox.width;
                            transformOriginY = originalBoundingBox.y + originalBoundingBox.height;
                            break;
                        case 'topRight':
                            newBbox.y = originalBoundingBox.y + totalDeltaY;
                            newBbox.width = originalBoundingBox.width + totalDeltaX;
                            newBbox.height = originalBoundingBox.height - totalDeltaY;
                            transformOriginX = originalBoundingBox.x;
                            transformOriginY = originalBoundingBox.y + originalBoundingBox.height;
                            break;
                        case 'bottomLeft':
                            newBbox.x = originalBoundingBox.x + totalDeltaX;
                            newBbox.width = originalBoundingBox.width - totalDeltaX;
                            newBbox.height = originalBoundingBox.height + totalDeltaY;
                            transformOriginX = originalBoundingBox.x + originalBoundingBox.width;
                            transformOriginY = originalBoundingBox.y;
                            break;
                        case 'bottomRight':
                            newBbox.width = originalBoundingBox.width + totalDeltaX;
                            newBbox.height = originalBoundingBox.height + totalDeltaY;
                            transformOriginX = originalBoundingBox.x;
                            transformOriginY = originalBoundingBox.y;
                            break;
                        case 'top':
                            newBbox.y = originalBoundingBox.y + totalDeltaY;
                            newBbox.height = originalBoundingBox.height - totalDeltaY;
                            transformOriginX = originalBoundingBox.x + originalBoundingBox.width / 2;
                            transformOriginY = originalBoundingBox.y + originalBoundingBox.height;
                            break;
                        case 'bottom':
                            newBbox.height = originalBoundingBox.height + totalDeltaY;
                            transformOriginX = originalBoundingBox.x + originalBoundingBox.width / 2;
                            transformOriginY = originalBoundingBox.y;
                            break;
                        case 'left':
                            newBbox.x = originalBoundingBox.x + totalDeltaX;
                            newBbox.width = originalBoundingBox.width - totalDeltaX;
                            transformOriginX = originalBoundingBox.x + originalBoundingBox.width;
                            transformOriginY = originalBoundingBox.y + originalBoundingBox.height / 2;
                            break;
                        case 'right':
                            newBbox.width = originalBoundingBox.width + totalDeltaX;
                            transformOriginX = originalBoundingBox.x;
                            transformOriginY = originalBoundingBox.y + originalBoundingBox.height / 2;
                            break;
                    }
                    // Предотвращаем слишком маленький размер
                    const minSize = 10;
                    if (newBbox.width < minSize) {
                        newBbox.width = minSize;
                        if (currentHandle.includes('Left')) {
                            newBbox.x = transformOriginX - minSize;
                        }
                    }
                    if (newBbox.height < minSize) {
                        newBbox.height = minSize;
                        if (currentHandle.includes('top')) {
                            newBbox.y = transformOriginY - minSize;
                        }
                    }
                    // Рассчитываем коэффициенты масштабирования от оригинального размера
                    const scaleX = newBbox.width / originalBoundingBox.width;
                    const scaleY = newBbox.height / originalBoundingBox.height;
                    // Перерисовываем с предварительным просмотром
                    redrawWithoutSelectedStrokes();
                    ctx2d.save();
                    ctx2d.translate(transformOriginX, transformOriginY);
                    ctx2d.scale(scaleX, scaleY);
                    ctx2d.translate(-transformOriginX, -transformOriginY);
                    // Рисуем оригинальные штрихи с трансформацией
                    for (let i = 0; i < selectedStrokes.length; i++) {
                        const index = selectedStrokes[i];
                        ctx2d.globalCompositeOperation = "source-over";
                        ctx2d.strokeStyle = strokeColors[index];
                        ctx2d.lineWidth = originalStrokeSizes[i]; // Используем оригинальные размеры
                        ctx2d.globalAlpha = strokeOpacities[index];
                        ctx2d.lineCap = "round";
                        ctx2d.lineJoin = "round";
                        const points = originalStrokes[i];
                        if (points && points.length > 1) {
                            ctx2d.beginPath();
                            ctx2d.moveTo(points[0].x, points[0].y);
                            for (let j = 1; j < points.length; j++) {
                                ctx2d.lineTo(points[j].x, points[j].y);
                            }
                            ctx2d.stroke();
                        }
                    }
                    ctx2d.restore();
                    // Обновляем bbox для отрисовки UI
                    selectionBoundingBox = newBbox;
                    drawSelectionUI();
                    return;
                }
                // Перетаскивание (остается без изменений)
                if (isDraggingSelection && dragStartPoint && selectedStrokes.length > 0) {
                    const newOffsetX = x - dragStartPoint.x;
                    const newOffsetY = y - dragStartPoint.y;
                    redrawWithoutSelectedStrokes();
                    drawSelectedStrokesWithOffset(newOffsetX, newOffsetY);
                    strokesOffset = { x: newOffsetX, y: newOffsetY };
                    // Обновляем bbox для UI
                    if (selectionBoundingBox) {
                        const offsetBbox = {
                            x: selectionBoundingBox.x + newOffsetX,
                            y: selectionBoundingBox.y + newOffsetY,
                            width: selectionBoundingBox.width,
                            height: selectionBoundingBox.height
                        };
                        const originalBbox = selectionBoundingBox;
                        selectionBoundingBox = offsetBbox;
                        drawSelectionUI();
                        selectionBoundingBox = originalBbox; // возвращаем оригинал
                    }
                    return;
                }
                // Рисование лассо (остается без изменений)
                if (isDrawing && lassoPoints.length > 0) {
                    lassoPoints.push({ x, y });
                    redrawAllStrokes();
                    ctx2d.beginPath();
                    ctx2d.setLineDash([6, 3]);
                    ctx2d.strokeStyle = "#0000ff";
                    ctx2d.lineWidth = 1;
                    ctx2d.globalAlpha = 1;
                    ctx2d.moveTo(lassoPoints[0].x, lassoPoints[0].y);
                    for (let i = 1; i < lassoPoints.length; i++) {
                        ctx2d.lineTo(lassoPoints[i].x, lassoPoints[i].y);
                    }
                    ctx2d.closePath();
                    ctx2d.stroke();
                    ctx2d.setLineDash([]);
                    return;
                }
            }
            // 🔄 Всегда обновляем preview-позицию, даже если не рисуем
            if (tool === "triangle-free-tool" && trianglePoints.length > 0 && trianglePoints.length < 3) {
                previewMouse = { x: e.offsetX / zoom, y: e.offsetY / zoom };
                // Восстанавливаем холст из последнего сохраненного состояния
                if (paths.length > 0) {
                    redrawFromState(paths[paths.length - 1]);
                }
                else {
                    ctx2d.clearRect(0, 0, canvas.width, canvas.height);
                }
                // Рисуем линии-подсказки
                if (previewMouse) {
                    ctx2d.beginPath();
                    ctx2d.lineWidth = 1;
                    ctx2d.strokeStyle = "#999";
                    ctx2d.setLineDash([5, 5]);
                    ctx2d.globalAlpha = 0.7;
                    if (trianglePoints.length === 1) {
                        ctx2d.moveTo(trianglePoints[0].x, trianglePoints[0].y);
                        ctx2d.lineTo(previewMouse.x, previewMouse.y);
                    }
                    else if (trianglePoints.length === 2) {
                        ctx2d.moveTo(trianglePoints[0].x, trianglePoints[0].y);
                        ctx2d.lineTo(trianglePoints[1].x, trianglePoints[1].y);
                        ctx2d.lineTo(previewMouse.x, previewMouse.y);
                    }
                    ctx2d.stroke();
                    ctx2d.setLineDash([]);
                    ctx2d.globalAlpha = 1;
                }
            }
            if (!isDrawing)
                return;
            // Проверяем, нужно ли удалить весь штрих при движении
            if (tool === 'eraser' && fullStrokeEraser && isDrawing) {
                const x = e.offsetX / zoom;
                const y = e.offsetY / zoom;
                hitCanvas.width = canvas.width;
                hitCanvas.height = canvas.height;
                const potentialStrokes = getPotentialStrokes(x, y, eraserSize);
                if (potentialStrokes.size === 0)
                    return;
                hitCtx.clearRect(0, 0, hitCanvas.width, hitCanvas.height);
                const dpr = window.devicePixelRatio || 1;
                hitCtx.save();
                hitCtx.scale(dpr, dpr);
                potentialStrokes.forEach(i => {
                    // Не рисуем на hitCanvas уже помеченные на удаление штрихи
                    if (strokesToDeleteThisDrag.has(i))
                        return;
                    hitCtx.strokeStyle = indexToColor(i);
                    hitCtx.lineWidth = strokeSizes[i] + eraserSize;
                    hitCtx.lineCap = "round";
                    hitCtx.lineJoin = "round";
                    const points = strokes[i];
                    if (points && points.length > 1) {
                        hitCtx.beginPath();
                        hitCtx.moveTo(points[0].x, points[0].y);
                        for (let j = 1; j < points.length; j++) {
                            hitCtx.lineTo(points[j].x, points[j].y);
                        }
                        hitCtx.stroke();
                    }
                });
                hitCtx.restore();
                const pixelData = hitCtx.getImageData(x * dpr, y * dpr, 1, 1).data;
                if (pixelData[3] > 0) {
                    const indexToDelete = colorToIndex(pixelData);
                    if (strokes[indexToDelete] && !strokesToDeleteThisDrag.has(indexToDelete)) {
                        strokesToDeleteThisDrag.add(indexToDelete);
                        redrawAllStrokes(); // Перерисовываем, чтобы скрыть новый помеченный штрих
                    }
                }
                return; // Прерываем выполнение
            }
            if (lastPoint) {
                const midX = (lastPoint.x + x) / 2;
                const midY = (lastPoint.y + y) / 2;
                ctx2d.lineTo(midX, midY);
                if (tool === "pen" && currentStrokePoints.length > 0) {
                    currentStrokePoints.push({ x: midX, y: midY });
                }
                ctx2d.lineWidth = brushSize;
                ctx2d.lineCap = "round";
                ctx2d.lineJoin = "round";
                ctx2d.globalAlpha = opacity;
                if (tool === "rect" && isDrawing && lastPoint) {
                    const x = e.offsetX / zoom;
                    const y = e.offsetY / zoom;
                    // Восстанавливаем холст из последнего сохраненного состояния
                    if (paths.length > 0) {
                        redrawFromState(paths[paths.length - 1]);
                    }
                    else {
                        ctx2d.clearRect(0, 0, canvas.width, canvas.height);
                    }
                    const width = x - lastPoint.x;
                    const height = y - lastPoint.y;
                    ctx2d.beginPath();
                    ctx2d.rect(lastPoint.x, lastPoint.y, width, height);
                    ctx2d.lineWidth = brushSize;
                    ctx2d.strokeStyle = color;
                    ctx2d.globalAlpha = opacity;
                    ctx2d.stroke();
                    return;
                }
                if ((tool === "line" || tool === "dashed-line") && isDrawing && lastPoint) {
                    const x = e.offsetX / zoom;
                    const y = e.offsetY / zoom;
                    // Восстанавливаем холст из последнего сохраненного состояния
                    if (paths.length > 0) {
                        redrawFromState(paths[paths.length - 1]);
                    }
                    else {
                        ctx2d.clearRect(0, 0, canvas.width, canvas.height);
                    }
                    ctx2d.beginPath();
                    ctx2d.moveTo(lastPoint.x, lastPoint.y);
                    ctx2d.lineTo(x, y);
                    ctx2d.lineWidth = brushSize;
                    ctx2d.strokeStyle = color;
                    ctx2d.globalAlpha = opacity;
                    if (tool === "dashed-line") {
                        ctx2d.setLineDash([10, 5]); // [длина штриха, длина пропуска]
                    }
                    ctx2d.stroke();
                    if (tool === "dashed-line") {
                        ctx2d.setLineDash([]); // Возвращаем сплошную линию для других инструментов
                    }
                    return;
                }
                if (tool === "triangle-free-tool" && trianglePoints.length > 0) {
                    previewMouse = { x: e.offsetX / zoom, y: e.offsetY / zoom };
                    // Перерисовать холст
                    if (paths.length > 0) {
                        redrawFromState(paths[paths.length - 1]);
                    }
                    else {
                        ctx2d.clearRect(0, 0, canvas.width, canvas.height);
                    }
                    // Draw preview lines
                    if (previewMouse) {
                        ctx2d.beginPath();
                        ctx2d.lineWidth = 1;
                        ctx2d.strokeStyle = "#999";
                        ctx2d.setLineDash([5, 5]);
                        ctx2d.globalAlpha = 0.7;
                        if (trianglePoints.length === 1) {
                            ctx2d.moveTo(trianglePoints[0].x, trianglePoints[0].y);
                            ctx2d.lineTo(previewMouse.x, previewMouse.y);
                        }
                        else if (trianglePoints.length === 2) {
                            ctx2d.moveTo(trianglePoints[0].x, trianglePoints[0].y);
                            ctx2d.lineTo(trianglePoints[1].x, trianglePoints[1].y);
                            ctx2d.lineTo(previewMouse.x, previewMouse.y);
                        }
                        ctx2d.stroke();
                        ctx2d.setLineDash([]);
                        ctx2d.globalAlpha = 1;
                    }
                    // Нарисовать линии-подсказки
                    ctx2d.beginPath();
                    ctx2d.lineWidth = 1;
                    ctx2d.strokeStyle = "#999";
                    ctx2d.setLineDash([5, 5]); // пунктир
                    ctx2d.globalAlpha = 0.7;
                    if (trianglePoints.length === 1 && previewMouse) {
                        ctx2d.moveTo(trianglePoints[0].x, trianglePoints[0].y);
                        ctx2d.lineTo(previewMouse.x, previewMouse.y);
                    }
                    else if (trianglePoints.length === 2 && previewMouse) {
                        ctx2d.moveTo(trianglePoints[0].x, trianglePoints[0].y);
                        ctx2d.lineTo(trianglePoints[1].x, trianglePoints[1].y);
                        ctx2d.lineTo(previewMouse.x, previewMouse.y);
                    }
                    ctx2d.stroke();
                    ctx2d.setLineDash([]);
                    ctx2d.globalAlpha = 1;
                }
                if (tool === "circle-tool" && lastPoint) {
                    const x = e.offsetX / zoom;
                    const y = e.offsetY / zoom;
                    // Восстанавливаем последнее сохраненное состояние
                    if (paths.length > 0) {
                        redrawFromState(paths[paths.length - 1]);
                    }
                    else {
                        ctx2d.clearRect(0, 0, canvas.width, canvas.height);
                    }
                    const centerX = (lastPoint.x + x) / 2;
                    const centerY = (lastPoint.y + y) / 2;
                    const radiusX = Math.abs((x - lastPoint.x) / 2);
                    const radiusY = Math.abs((y - lastPoint.y) / 2);
                    ctx2d.beginPath();
                    ctx2d.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
                    ctx2d.lineWidth = brushSize;
                    ctx2d.strokeStyle = color;
                    ctx2d.globalAlpha = opacity;
                    ctx2d.stroke();
                    return;
                }
                if (tool === "eraser" && !fullStrokeEraser && isDrawing) {
                    const eraserPos = { x, y };
                    const eraserRadius = eraserSize / 2;
                    let strokesWereSplit = false;
                    const newStrokesToAdd = [];
                    const newColors = [];
                    const newSizes = [];
                    const newOpacities = [];
                    const indicesToDelete = new Set();
                    // 1. Итерируем по всем штрихам (в обратном порядке для безопасного удаления)
                    for (let i = strokes.length - 1; i >= 0; i--) {
                        const strokePoints = strokes[i];
                        const strokeWidth = strokeSizes[i];
                        // Тут можно регулировать величину пикселей, которые будет
                        // захватывать пиксельный ластик. Тем меньше значение, тем точнее (в меру)
                        const totalRadius = (eraserRadius + strokeWidth / 2) * 0.3;
                        let lastSplitIndex = 0;
                        const segmentsToKeep = [];
                        // 2. Итерируем по точкам (сегментам) внутри штриха
                        for (let j = 0; j < strokePoints.length - 1; j++) {
                            const p1 = strokePoints[j];
                            const p2 = strokePoints[j + 1];
                            // 3. Проверяем, пересекает ли ластик этот сегмент
                            if (distanceToSegment(eraserPos, p1, p2) < totalRadius) {
                                // Сегмент удаляется. Сохраняем часть штриха ДО этого места
                                if (j > lastSplitIndex) {
                                    segmentsToKeep.push(strokePoints.slice(lastSplitIndex, j + 1));
                                }
                                // Следующий новый штрих начнется со следующей точки
                                lastSplitIndex = j + 1;
                            }
                        }
                        // 4. Если штрих был разрезан, обрабатываем результат
                        if (lastSplitIndex > 0) {
                            strokesWereSplit = true;
                            indicesToDelete.add(i); // Помечаем оригинальный штрих на удаление
                            // Добавляем оставшийся "хвост" штриха, если он есть
                            if (lastSplitIndex < strokePoints.length) {
                                segmentsToKeep.push(strokePoints.slice(lastSplitIndex));
                            }
                            // 5. Сохраняем все новые "осколки" штриха
                            for (const segment of segmentsToKeep) {
                                if (segment.length > 1) { // Сохраняем только штрихи длиннее 1 точки
                                    newStrokesToAdd.push(segment);
                                    newColors.push(strokeColors[i]);
                                    newSizes.push(strokeSizes[i]);
                                    newOpacities.push(strokeOpacities[i]);
                                }
                            }
                        }
                    }
                    // 6. Применяем все изменения
                    if (strokesWereSplit) {
                        // Удаляем старые штрихи
                        const sortedIndices = Array.from(indicesToDelete).sort((a, b) => b - a);
                        for (const index of sortedIndices) {
                            strokes.splice(index, 1);
                            strokeColors.splice(index, 1);
                            strokeSizes.splice(index, 1);
                            strokeOpacities.splice(index, 1);
                        }
                        // Добавляем новые
                        strokes.push(...newStrokesToAdd);
                        strokeColors.push(...newColors);
                        strokeSizes.push(...newSizes);
                        strokeOpacities.push(...newOpacities);
                        // Нужно будет обновить пространственную сетку и перерисовать холст
                        rebuildSpatialGrid();
                        redrawAllStrokes();
                    }
                    return; // Прерываем, чтобы не выполнялась другая логика
                }
                else if (tool === "eraser" && fullStrokeEraser && isDrawing) {
                    let strokeRemoved = false;
                    let removedIndex = -1;
                    ctx2d.save();
                    for (let i = strokes.length - 1; i >= 0; i--) {
                        ctx2d.lineWidth = strokeSizes[i] + eraserSize / 2;
                        ctx2d.lineCap = "round";
                        ctx2d.lineJoin = "round";
                        const pathToCheck = new Path2D();
                        const points = strokes[i];
                        if (points && points.length > 1) {
                            pathToCheck.moveTo(points[0].x, points[0].y);
                            for (let j = 1; j < points.length; j++) {
                                pathToCheck.lineTo(points[j].x, points[j].y);
                            }
                        }
                        // Теперь используем созданный Path2D для проверки
                        if (ctx2d.isPointInStroke(pathToCheck, x, y)) {
                            removedIndex = i;
                            strokeRemoved = true;
                            break;
                        }
                    }
                    ctx2d.restore();
                    if (strokeRemoved) {
                        strokes.splice(removedIndex, 1);
                        strokeColors.splice(removedIndex, 1);
                        strokeSizes.splice(removedIndex, 1);
                        strokeOpacities.splice(removedIndex, 1);
                        redrawAllStrokes();
                        saveState();
                    }
                }
                else if (tool === "pen") {
                    // 1. Восстанавливаем холст в состояние до начала этого штриха
                    if (paths.length > 0) {
                        redrawFromState(paths[paths.length - 1]);
                    }
                    else {
                        ctx2d.clearRect(0, 0, canvas.width, canvas.height);
                    }
                    // 2. Устанавливаем свойства для текущего штриха
                    ctx2d.globalCompositeOperation = "source-over";
                    ctx2d.lineWidth = brushSize;
                    ctx2d.strokeStyle = color;
                    ctx2d.globalAlpha = opacity; // Применяем прозрачность
                    // 3. Рисуем ВЕСЬ текущий штрих (который хранится в currentStroke)
                    if (currentStrokePoints && currentStrokePoints.length > 1) {
                        // Вместо ctx2d.stroke() вручную рисуем путь по точкам
                        ctx2d.beginPath();
                        ctx2d.moveTo(currentStrokePoints[0].x, currentStrokePoints[0].y);
                        for (let i = 1; i < currentStrokePoints.length; i++) {
                            ctx2d.lineTo(currentStrokePoints[i].x, currentStrokePoints[i].y);
                        }
                        ctx2d.stroke();
                    }
                }
                lastPoint = { x, y };
            }
        });
        /**
         * Обработчик события "кнопка мыши отпущена".
         * Завершает текущую операцию (рисование, выделение, трансформация) и сохраняет результат.
         * РАБОТАЕТ ТОЛЬКО СО СТИЛУСОМ!
         */
        canvas.addEventListener("pointerup", (e) => {
            if (tool === 'eraser' && fullStrokeEraser && strokesToDeleteThisDrag.size > 0) {
                // 1. Фильтруем все массивы, чтобы удалить помеченные штрихи
                const newStrokes = [];
                const newStrokeColors = [];
                const newStrokeSizes = [];
                const newStrokeOpacities = [];
                for (let i = 0; i < strokes.length; i++) {
                    if (!strokesToDeleteThisDrag.has(i)) {
                        newStrokes.push(strokes[i]);
                        newStrokeColors.push(strokeColors[i]);
                        newStrokeSizes.push(strokeSizes[i]);
                        newStrokeOpacities.push(strokeOpacities[i]);
                    }
                }
                strokes = newStrokes;
                strokeColors = newStrokeColors;
                strokeSizes = newStrokeSizes;
                strokeOpacities = newStrokeOpacities;
                // 2. Очищаем сет и перестраиваем сетку поиска
                strokesToDeleteThisDrag.clear();
                rebuildSpatialGrid();
                saveState(); // Сохраняем финальное состояние для Undo
            }
            // ✨ ФИЛЬТР СТИЛУСА: игнорируем все, кроме стилуса и мыши
            if (e.pointerType === "touch") {
                e.preventDefault();
                return; // Полностью игнорируем касания пальцем
            }
            if (isPanning) {
                isPanning = false;
                canvasContainer.classList.remove("hand-tool-dragging");
            }
            // Завершение масштабирования
            if (tool === 'transform' && currentHandle && dragStartPoint && originalBoundingBox) {
                const x = e.offsetX / zoom;
                const y = e.offsetY / zoom;
                const totalDeltaX = x - dragStartPoint.x;
                const totalDeltaY = y - dragStartPoint.y;
                // Вычисляем финальный bbox (повторяем логику из mousemove)
                let finalBbox = { ...originalBoundingBox };
                let transformOriginX = originalBoundingBox.x;
                let transformOriginY = originalBoundingBox.y;
                switch (currentHandle) {
                    case 'topLeft':
                        finalBbox.x = originalBoundingBox.x + totalDeltaX;
                        finalBbox.y = originalBoundingBox.y + totalDeltaY;
                        finalBbox.width = originalBoundingBox.width - totalDeltaX;
                        finalBbox.height = originalBoundingBox.height - totalDeltaY;
                        transformOriginX = originalBoundingBox.x + originalBoundingBox.width;
                        transformOriginY = originalBoundingBox.y + originalBoundingBox.height;
                        break;
                    case 'topRight':
                        finalBbox.y = originalBoundingBox.y + totalDeltaY;
                        finalBbox.width = originalBoundingBox.width + totalDeltaX;
                        finalBbox.height = originalBoundingBox.height - totalDeltaY;
                        transformOriginX = originalBoundingBox.x;
                        transformOriginY = originalBoundingBox.y + originalBoundingBox.height;
                        break;
                    case 'bottomLeft':
                        finalBbox.x = originalBoundingBox.x + totalDeltaX;
                        finalBbox.width = originalBoundingBox.width - totalDeltaX;
                        finalBbox.height = originalBoundingBox.height + totalDeltaY;
                        transformOriginX = originalBoundingBox.x + originalBoundingBox.width;
                        transformOriginY = originalBoundingBox.y;
                        break;
                    case 'bottomRight':
                        finalBbox.width = originalBoundingBox.width + totalDeltaX;
                        finalBbox.height = originalBoundingBox.height + totalDeltaY;
                        transformOriginX = originalBoundingBox.x;
                        transformOriginY = originalBoundingBox.y;
                        break;
                    case 'top':
                        finalBbox.y = originalBoundingBox.y + totalDeltaY;
                        finalBbox.height = originalBoundingBox.height - totalDeltaY;
                        transformOriginX = originalBoundingBox.x + originalBoundingBox.width / 2;
                        transformOriginY = originalBoundingBox.y + originalBoundingBox.height;
                        break;
                    case 'bottom':
                        finalBbox.height = originalBoundingBox.height + totalDeltaY;
                        transformOriginX = originalBoundingBox.x + originalBoundingBox.width / 2;
                        transformOriginY = originalBoundingBox.y;
                        break;
                    case 'left':
                        finalBbox.x = originalBoundingBox.x + totalDeltaX;
                        finalBbox.width = originalBoundingBox.width - totalDeltaX;
                        transformOriginX = originalBoundingBox.x + originalBoundingBox.width;
                        transformOriginY = originalBoundingBox.y + originalBoundingBox.height / 2;
                        break;
                    case 'right':
                        finalBbox.width = originalBoundingBox.width + totalDeltaX;
                        transformOriginX = originalBoundingBox.x;
                        transformOriginY = originalBoundingBox.y + originalBoundingBox.height / 2;
                        break;
                }
                // Применяем минимальные ограничения
                const minSize = 10;
                if (finalBbox.width < minSize) {
                    finalBbox.width = minSize;
                    if (currentHandle.includes('Left')) {
                        finalBbox.x = transformOriginX - minSize;
                    }
                }
                if (finalBbox.height < minSize) {
                    finalBbox.height = minSize;
                    if (currentHandle.includes('top')) {
                        finalBbox.y = transformOriginY - minSize;
                    }
                }
                // Рассчитываем финальные коэффициенты масштабирования
                const finalScaleX = finalBbox.width / originalBoundingBox.width;
                const finalScaleY = finalBbox.height / originalBoundingBox.height;
                // Создаем матрицу трансформации
                const transform = new DOMMatrix()
                    .translate(transformOriginX, transformOriginY)
                    .scale(finalScaleX, finalScaleY)
                    .translate(-transformOriginX, -transformOriginY);
                // Применяем трансформацию к каждой точке оригинальных штрихов
                for (let i = 0; i < selectedStrokes.length; i++) {
                    const originalStrokePoints = originalStrokes[i]; // Здесь должны быть точки, а не Path2D
                    const index = selectedStrokes[i];
                    const newPoints = originalStrokePoints.map(p => {
                        const transformedPoint = transform.transformPoint(new DOMPoint(p.x, p.y));
                        return { x: transformedPoint.x, y: transformedPoint.y };
                    });
                    strokes[index] = newPoints;
                    // Масштабируем размер штриха
                    // strokeSizes[index] = originalStrokeSizes[i] * Math.max(Math.abs(finalScaleX), Math.abs(finalScaleY));
                }
                // Обновляем bbox после трансформации
                selectionBoundingBox = getBoundingBoxOfStrokes(selectedStrokes, strokes, strokeSizes);
                // Очищаем состояние масштабирования
                currentHandle = null;
                dragStartPoint = null;
                originalBoundingBox = null;
                originalStrokes = [];
                originalStrokeSizes = [];
                redrawAllStrokes();
                drawSelectionUI();
                saveState();
                return;
            }
            // Завершение перетаскивания
            if (tool === 'transform' && isDraggingSelection && selectedStrokes.length > 0) {
                // Применяем смещение к каждой точке каждого выделенного штриха
                for (const index of selectedStrokes) {
                    strokes[index] = strokes[index].map(point => ({
                        x: point.x + strokesOffset.x,
                        y: point.y + strokesOffset.y
                    }));
                    updateSpatialGridForStroke(index);
                }
                // Обновляем bbox
                if (selectionBoundingBox) {
                    selectionBoundingBox.x += strokesOffset.x;
                    selectionBoundingBox.y += strokesOffset.y;
                }
                isDraggingSelection = false;
                strokesOffset = { x: 0, y: 0 };
                dragStartPoint = null;
                redrawAllStrokes();
                drawSelectionUI();
                saveState();
                return;
            }
            // Завершение выделения лассо для ТРАНСФОРМАЦИИ или КОПИРОВАНИЯ
            if (tool === 'transform' && isDrawing && lassoPoints.length > 2) {
                // Функция для проверки, находится ли точка внутри полигона (лассо)
                function pointInPolygon(point, polygon) {
                    let inside = false;
                    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
                        if (((polygon[i].y > point.y) !== (polygon[j].y > point.y)) &&
                            (point.x < (polygon[j].x - polygon[i].x) * (point.y - polygon[i].y) / (polygon[j].y - polygon[i].y) + polygon[i].x)) {
                            inside = !inside;
                        }
                    }
                    return inside;
                }
                const newSelectedStrokes = [];
                // 1. Находим BBox самого лассо, чтобы сузить область поиска
                let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
                for (const p of lassoPoints) {
                    minX = Math.min(minX, p.x);
                    minY = Math.min(minY, p.y);
                    maxX = Math.max(maxX, p.x);
                    maxY = Math.max(maxY, p.y);
                }
                // 2. Получаем только потенциальные штрихи из области лассо
                const potentialStrokes = new Set();
                const startCellX = Math.floor(minX / gridCellSize);
                const startCellY = Math.floor(minY / gridCellSize);
                const endCellX = Math.floor(maxX / gridCellSize);
                const endCellY = Math.floor(maxY / gridCellSize);
                for (let i = startCellX; i <= endCellX; i++) {
                    for (let j = startCellY; j <= endCellY; j++) {
                        const key = `${i},${j}`;
                        if (spatialGrid.has(key)) {
                            spatialGrid.get(key).forEach(idx => potentialStrokes.add(idx));
                        }
                    }
                }
                // 3. Теперь проверяем ТОЛЬКО потенциальные штрихи
                // Эта часть твоего кода остается почти без изменений, но работает с `potentialStrokes`
                const tempCanvas = document.createElement('canvas');
                tempCanvas.getContext('2d', { willReadFrequently: true });
                const canvasRect = canvas.getBoundingClientRect();
                tempCanvas.width = canvasRect.width;
                tempCanvas.height = canvasRect.height;
                for (const strokeIndex of potentialStrokes) {
                    const points = strokes[strokeIndex];
                    if (!points || points.length === 0)
                        continue;
                    let strokeIsSelected = false;
                    // Проверяем каждую точку штриха
                    for (const point of points) {
                        if (pointInPolygon(point, lassoPoints)) {
                            strokeIsSelected = true;
                            break; // Если нашли хотя бы одну точку внутри, весь штрих считается выделенным
                        }
                    }
                    if (strokeIsSelected) {
                        newSelectedStrokes.push(strokeIndex);
                    }
                }
                selectedStrokes = newSelectedStrokes;
                // Разделяем логику в зависимости от активного инструмента
                // Эта логика теперь едина для любого выделения
                if (selectedStrokes.length > 0) {
                    selectionBoundingBox = getBoundingBoxOfStrokes(selectedStrokes, strokes, strokeSizes);
                }
                else {
                    selectionBoundingBox = null;
                    transformHandles = null;
                }
                // Очищаем лассо и перерисовываем холст в любом случае
                lassoPoints = [];
                isDrawing = false;
                redrawAllStrokes();
                // Если это был 'transform' и что-то выделили, рисуем рамку
                if (tool === 'transform' && selectionBoundingBox) {
                    drawSelectionUI();
                }
                return;
            }
            // Если лассо было начато, но недостаточно точек
            if (tool === 'transform' && isDrawing && lassoPoints.length <= 2) {
                lassoPoints = [];
                isDrawing = false;
                selectedStrokes = []; // <<< Очищаем выделенные штрихи
                selectionBoundingBox = null; // Очищаем рамку выделения
                transformHandles = null; // Очищаем маркеры
                redrawAllStrokes(); // Перерисовываем, чтобы убрать неполное лассо и очистить UI выделения
                return;
            }
            if (tool === "pen" && currentStrokePoints.length > 0) {
                strokes.push(currentStrokePoints); // Сохраняем массив точек
                strokeColors.push(color);
                strokeSizes.push(brushSize);
                strokeOpacities.push(opacity);
                strokeTypes.push(tool);
                updateSpatialGridForStroke(strokes.length - 1);
                currentStrokePoints = []; // Очищаем для следующего штриха
            }
            if (!isDrawing)
                return;
            const x = e.offsetX / zoom;
            const y = e.offsetY / zoom;
            // lastPoint = { x, y };
            if ((tool === "line" || tool === "dashed-line") && lastPoint) {
                ctx2d.beginPath();
                ctx2d.moveTo(lastPoint.x, lastPoint.y);
                ctx2d.lineTo(x, y);
                ctx2d.lineWidth = brushSize;
                ctx2d.strokeStyle = color;
                ctx2d.globalAlpha = opacity;
                if (tool === "dashed-line") {
                    ctx2d.setLineDash([10, 5]);
                }
                ctx2d.stroke();
                if (tool === "dashed-line") {
                    ctx2d.setLineDash([]);
                }
                // Сохраняем линию как массив из двух точек
                const linePoints = [{ x: lastPoint.x, y: lastPoint.y }, { x, y }];
                strokes.push(linePoints);
                strokeColors.push(color);
                strokeSizes.push(brushSize);
                strokeOpacities.push(opacity);
                strokeTypes.push(tool);
                updateSpatialGridForStroke(strokes.length - 1);
                saveState();
                lastPoint = null;
                isDrawing = false;
            }
            if (tool === "rect" && isDrawing && lastPoint) {
                const width = x - lastPoint.x;
                const height = y - lastPoint.y;
                ctx2d.beginPath();
                ctx2d.rect(lastPoint.x, lastPoint.y, width, height);
                ctx2d.lineWidth = brushSize;
                ctx2d.strokeStyle = color;
                ctx2d.globalAlpha = opacity;
                ctx2d.stroke();
                // Сохраняем прямоугольник как массив из 5 точек (чтобы замкнуть контур)
                const rectPoints = [
                    { x: lastPoint.x, y: lastPoint.y },
                    { x: lastPoint.x + width, y: lastPoint.y },
                    { x: lastPoint.x + width, y: lastPoint.y + height },
                    { x: lastPoint.x, y: lastPoint.y + height },
                    { x: lastPoint.x, y: lastPoint.y } // Замыкающая точка
                ];
                strokes.push(rectPoints);
                strokeColors.push(color);
                strokeSizes.push(brushSize);
                strokeOpacities.push(opacity);
                strokeTypes.push(tool);
                updateSpatialGridForStroke(strokes.length - 1);
                saveState();
                lastPoint = null;
                isDrawing = false;
            }
            if (tool === "triangle-free-tool") {
                previewMouse = null;
                if (trianglePoints.length === 3) {
                    trianglePoints = [];
                }
            }
            if (tool === "circle-tool" && lastPoint) {
                const centerX = (lastPoint.x + x) / 2;
                const centerY = (lastPoint.y + y) / 2;
                const radiusX = Math.abs((x - lastPoint.x) / 2);
                const radiusY = Math.abs((y - lastPoint.y) / 2);
                ctx2d.beginPath();
                ctx2d.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
                ctx2d.lineWidth = brushSize;
                ctx2d.strokeStyle = color;
                ctx2d.globalAlpha = opacity;
                ctx2d.stroke();
                const ellipsePoints = [];
                // Генерируем точки для эллипса. Чем больше шагов, тем плавнее.
                const steps = Math.max(36, Math.floor(radiusX + radiusY) / 2);
                for (let i = 0; i <= steps; i++) {
                    const angle = (i / steps) * 2 * Math.PI;
                    const pointX = centerX + radiusX * Math.cos(angle);
                    const pointY = centerY + radiusY * Math.sin(angle);
                    ellipsePoints.push({ x: pointX, y: pointY });
                }
                strokes.push(ellipsePoints);
                strokeColors.push(color);
                strokeSizes.push(brushSize);
                strokeOpacities.push(opacity);
                strokeTypes.push(tool);
                updateSpatialGridForStroke(strokes.length - 1);
                saveState();
            }
            isDrawing = false;
            lastPoint = null;
        });
        /**
         * Обработчик события "мышь покинула пределы холста".
         * Прерывает текущие операции, чтобы избежать "залипания" рисования.
         */
        canvas.addEventListener("pointerleave", (e) => {
            // ✨ ФИЛЬТР СТИЛУСА: игнорируем все, кроме стилуса и мыши
            if (e.pointerType === "touch") {
                e.preventDefault();
                return;
            }
            if (isPanning) {
                isPanning = false;
                canvasContainer.classList.remove("hand-tool-dragging");
            }
            // Очищаем временные состояния рисования и перетаскивания
            isDrawing = false;
            lastPoint = null;
            previewMouse = null;
            dragStartPoint = null; // Очищаем начальную точку перетаскивания
            currentHandle = null; // Очищаем текущий маркер трансформации
            originalBoundingBox = null; // Очищаем оригинальные границы
            originalStrokes = []; // Очищаем копии оригинальных штрихов
            originalStrokeSizes = []; // Очищаем копии оригинальных размеров
            strokesOffset = { x: 0, y: 0 };
            // ВАЖНО: НЕ очищаем selectedStrokes и selectionBoundingBox здесь,
            // так как они должны сохраняться для инструментов 'transform' и 'recolor-lasso'.
            // Если было начато рисование лассо, но оно прервалось, очищаем его точки
            if (lassoPoints.length > 0) {
                lassoPoints = [];
                redrawAllStrokes(); // Перерисовываем, чтобы убрать неполное лассо
            }
        });
        // Предотвращаем нежелательные touch-события на холсте
        canvas.addEventListener("touchstart", (e) => {
            e.preventDefault(); // Блокируем стандартное поведение touch
        }, { passive: false });
        canvas.addEventListener("touchmove", (e) => {
            e.preventDefault(); // Блокируем скролл и другие touch-жесты
        }, { passive: false });
        canvas.addEventListener("touchend", (e) => {
            e.preventDefault(); // Блокируем стандартное поведение touch
        }, { passive: false });
        // -- Обработчики для кнопок на панели инструментов --
        // Активировать инструмент "Кисть"
        toolbar.querySelector("#pen-smooth").addEventListener("click", () => {
            tool = "pen";
            brushType = "smooth";
            updateToolButtons();
            // Очищаем состояние трансформации
            selectedStrokes = [];
            selectionBoundingBox = null;
            transformHandles = null;
            isDraggingSelection = false;
            currentHandle = null;
            updateToolButtons();
            // Синхронизация значений в выносном меню
            const dropdownBrushSize = toolbar.querySelector("#dropdown-brush-size");
            const dropdownOpacity = toolbar.querySelector("#dropdown-opacity");
            dropdownBrushSize.value = brushSize.toString();
            dropdownOpacity.value = opacity.toString();
            // Перерисовываем холст без выделения
            redrawAllStrokes();
            toolbar.querySelector(`.color-swatch[data-color="${color}"]`)?.classList.add("active");
        });
        // Активировать инструмент "Линия"
        toolbar.querySelector("#line-tool").addEventListener("click", () => {
            tool = "line";
            // Очищаем состояние трансформации
            selectedStrokes = [];
            selectionBoundingBox = null;
            transformHandles = null;
            isDraggingSelection = false;
            currentHandle = null;
            updateToolButtons();
            redrawAllStrokes();
        });
        // Активировать инструмент "Пунктирная линия"
        toolbar.querySelector("#dashed-line-tool").addEventListener("click", () => {
            tool = "dashed-line";
            // Очищаем состояние трансформации
            selectedStrokes = [];
            selectionBoundingBox = null;
            transformHandles = null;
            isDraggingSelection = false;
            currentHandle = null;
            updateToolButtons();
            redrawAllStrokes();
        });
        // Активировать инструмент "Прямоугольник"
        toolbar.querySelector("#rect-tool").addEventListener("click", () => {
            tool = "rect";
            // Очищаем состояние трансформации
            selectedStrokes = [];
            selectionBoundingBox = null;
            transformHandles = null;
            isDraggingSelection = false;
            currentHandle = null;
            updateToolButtons();
            redrawAllStrokes();
        });
        // Активировать инструмент "Треугольник"
        toolbar.querySelector("#triangle-free-tool").addEventListener("click", () => {
            tool = "triangle-free-tool";
            trianglePoints = [];
            // Очищаем состояние трансформации
            selectedStrokes = [];
            selectionBoundingBox = null;
            transformHandles = null;
            isDraggingSelection = false;
            currentHandle = null;
            updateToolButtons();
            redrawAllStrokes();
        });
        // Активировать инструмент "Круг"
        toolbar.querySelector("#circle-tool").addEventListener("click", () => {
            tool = "circle-tool";
            // Очищаем состояние трансформации
            selectedStrokes = [];
            selectionBoundingBox = null;
            transformHandles = null;
            isDraggingSelection = false;
            currentHandle = null;
            updateToolButtons();
            redrawAllStrokes();
        });
        // Активировать инструмент "Копировать" (лассо)
        toolbar.querySelector("#copy-tool").addEventListener("click", debouncedCopy);
        // Вырезать выделенное
        toolbar.querySelector("#cut-tool").addEventListener("click", debouncedCut);
        // Вставить из буфера обмена
        toolbar.querySelector("#paste-tool").addEventListener("click", debouncedPaste);
        // Активировать инструмент "Трансформация"
        toolbar.querySelector("#transform-tool").addEventListener("click", debouncedTransform);
        toolbar.querySelector("#hand-tool").addEventListener("click", () => {
            tool = "hand";
            updateToolButtons();
            canvasContainer.classList.add("hand-tool-active"); // Добавляем класс для курсора
            // Сбрасываем выделение
            selectedStrokes = [];
            selectionBoundingBox = null;
            redrawAllStrokes();
        });
        // Активировать инструмент "Ластик"
        toolbar.querySelector("#eraser").addEventListener("click", () => {
            tool = "eraser";
            // Очищаем состояние трансформации
            selectedStrokes = [];
            selectionBoundingBox = null;
            transformHandles = null;
            isDraggingSelection = false;
            currentHandle = null;
            updateToolButtons();
            // Убираем выделение с цветовых кружков
            toolbar.querySelectorAll(".color-swatch").forEach(s => s.classList.remove("active"));
            const dropdownEraserSize = toolbar.querySelector("#dropdown-eraser-size");
            const dropdownEraserOpacity = toolbar.querySelector("#dropdown-eraser-opacity");
            dropdownEraserSize.value = eraserSize.toString();
            dropdownEraserOpacity.value = eraserOpacity.toString();
            // Перерисовываем холст без выделения
            redrawAllStrokes();
        });
        // Обновление настроек ластика из выпадающего меню
        const dropdownEraserSize = toolbar.querySelector("#dropdown-eraser-size");
        const dropdownEraserOpacity = toolbar.querySelector("#dropdown-eraser-opacity");
        dropdownEraserSize.addEventListener("input", (e) => {
            eraserSize = parseInt(e.target.value);
        });
        dropdownEraserOpacity.addEventListener("input", (e) => {
            eraserOpacity = parseFloat(e.target.value);
        });
        // --- Агрессивное предотвращение открытия боковых панелей v3 (исправлено) ---
        const sliders = toolbar.querySelectorAll('input[type="range"]');
        function stopGesture(event) {
            event.stopPropagation();
        }
        sliders.forEach(slider => {
            // Вешаем обработчики только на события ДВИЖЕНИЯ (move)
            // и используем { capture: true }, чтобы сработать раньше Obsidian.
            slider.addEventListener('touchmove', stopGesture, { capture: true, passive: false });
            slider.addEventListener('pointermove', stopGesture, { capture: true });
        });
        updateToolButtons();
        // Отменить последнее действие
        toolbar.querySelector("#undo").addEventListener("click", () => {
            if (paths.length > 0) {
                // Текущее состояние отправляем в стек Redo
                const currentStateForRedo = {
                    // Просто создаем новые массивы для каждого штриха и его точек
                    strokes: strokes.map(stroke => [...stroke]), // <<< ПРОСТОЕ КЛОНИРОВАНИЕ
                    strokeColors: [...strokeColors],
                    strokeSizes: [...strokeSizes],
                    strokeOpacities: [...strokeOpacities],
                    strokeTypes: [...strokeTypes],
                    backgroundImage: backgroundImage
                };
                redoStack.push(currentStateForRedo);
                // Берем последнее состояние из стека Undo
                const previousState = paths.pop();
                // Восстанавливаем его
                strokes = previousState.strokes;
                strokeColors = previousState.strokeColors;
                strokeSizes = previousState.strokeSizes;
                strokeOpacities = previousState.strokeOpacities;
                strokeTypes = previousState.strokeTypes;
                backgroundImage = previousState.backgroundImage;
                rebuildSpatialGrid();
                // И полностью перерисовываем холст
                redrawAllStrokes();
            }
        });
        // Повторить отмененное действие
        toolbar.querySelector("#redo").addEventListener("click", () => {
            if (redoStack.length > 0) {
                // Текущее состояние сохраняем обратно в стек Undo
                const currentStateForUndo = {
                    // Просто создаем новые массивы для каждого штриха и его точек
                    strokes: strokes.map(stroke => [...stroke]), // <<< ПРОСТОЕ КЛОНИРОВАНИЕ
                    strokeColors: [...strokeColors],
                    strokeSizes: [...strokeSizes],
                    strokeOpacities: [...strokeOpacities],
                    strokeTypes: [...strokeTypes],
                    backgroundImage: backgroundImage
                };
                paths.push(currentStateForUndo);
                // Берем состояние из стека Redo
                const nextState = redoStack.pop();
                // Восстанавливаем его
                strokes = nextState.strokes;
                strokeColors = nextState.strokeColors;
                strokeSizes = nextState.strokeSizes;
                strokeOpacities = nextState.strokeOpacities;
                strokeTypes = nextState.strokeTypes;
                backgroundImage = nextState.backgroundImage;
                rebuildSpatialGrid();
                // И полностью перерисовываем холст
                redrawAllStrokes();
            }
        });
        fullStrokeToggle.addEventListener("change", (e) => {
            fullStrokeEraser = e.target.checked;
        });
        // Обработка кликов по палитре цветов
        toolbar.querySelectorAll(".color-swatch").forEach((swatch) => {
            swatch.addEventListener("click", () => {
                const newColor = swatch.getAttribute("data-color");
                // --- ЛОГИКА ПЕРЕКРАШИВАНИЯ ВЫДЕЛЕННОГО ---
                // Если есть выделение и активен инструмент трансформации...
                if (selectedStrokes.length > 0 && tool === 'transform') {
                    saveState(); // Сохраняем для отмены
                    // ...меняем цвет только у выделенных штрихов
                    for (const index of selectedStrokes) {
                        strokeColors[index] = newColor;
                    }
                    // Перерисовываем холст
                    redrawAllStrokes();
                    drawSelectionUI();
                    console.log(`Перекрашено ${selectedStrokes.length} штрихов в ${newColor}`);
                    // ВАЖНО: Выходим из функции. Мы НЕ меняем цвет ручки (переменную color)
                    // и НЕ делаем кружок активным.
                    return;
                }
                // --- СТАНДАРТНАЯ ЛОГИКА ВЫБОРА ЦВЕТА ДЛЯ РИСОВАНИЯ ---
                // (Этот код сработает, только если не выполнилось условие выше)
                color = newColor; // Меняем цвет ручки
                // Если был выбран инструмент, который не рисует, переключаемся на ручку
                if (tool === 'transform' || tool === "eraser") {
                    tool = 'pen';
                    brushType = 'smooth';
                    // Сбрасываем выделение, так как переключаемся на рисование
                    selectedStrokes = [];
                    selectionBoundingBox = null;
                    transformHandles = null;
                    redrawAllStrokes(); // Убираем рамку выделения, если она была
                    updateToolButtons(); // Обновляем подсветку кнопок
                }
                // Делаем активным выбранный кружок цвета
                toolbar.querySelectorAll(".color-swatch").forEach(s => s.classList.remove("active"));
                swatch.classList.add("active");
            });
        });
        // Удалить весь холст из заметки
        toolbar.querySelector("#delete-canvas").addEventListener("click", () => {
            const view = this.app.workspace.getActiveViewOfType(obsidian.MarkdownView);
            if (!view)
                return;
            const editor = view.editor;
            const fullText = editor.getValue();
            const canvasBlockRegex = /```canvas[\s\S]*?```/g;
            const match = canvasBlockRegex.exec(fullText);
            if (match) {
                const startOffset = match.index;
                const endOffset = match.index + match[0].length;
                const startPos = editor.offsetToPos(startOffset);
                const endPos = editor.offsetToPos(endOffset);
                // Заменим весь canvas-блок на пустую строку
                editor.replaceRange("\n", startPos, endPos);
            }
        });
        toolbar.querySelector(`.color-swatch[data-color="${color}"]`)?.classList.add("active");
        // Сохранить холст как PNG-изображение и заменить им кодовый блок
        toolbar.querySelector("#save").addEventListener("click", async (e) => {
            e.preventDefault();
            // Очищаем стеки для освобождения памяти перед сохранением
            paths = [];
            redoStack = [];
            // Обрезаем пустое пространство снизу
            const trimmed = trimCanvas(canvas);
            trimmed.toBlob(async (blob) => {
                if (!blob)
                    return;
                const arrayBuffer = await blob.arrayBuffer();
                const view = this.app.workspace.getActiveViewOfType(obsidian.MarkdownView);
                if (!view)
                    return;
                const fileName = `drawing-${Date.now()}.png`;
                // ✅ ИСПОЛЬЗУЕМ ПРАВИЛЬНЫЙ МЕТОД API
                // Этот метод автоматически учтет настройки папки для вложений.
                // 1. Получаем правильный путь для вложения, учитывая настройки Obsidian
                const newFilePath = await this.app.fileManager.getAvailablePathForAttachment(fileName, ctx.sourcePath);
                // 2. Создаем бинарный файл по этому пути с помощью app.vault
                const newFile = await this.app.vault.createBinary(newFilePath, arrayBuffer);
                // ✅ ГЕНЕРИРУЕМ ССЫЛКУ ЧЕРЕЗ API
                // Это создаст правильную Markdown-ссылку, которая будет работать даже если
                // в настройках Obsidian включены относительные пути.
                const embed = this.app.fileManager.generateMarkdownLink(newFile, ctx.sourcePath);
                // ...
                const editor = view.editor;
                // 1. Сохраняем позицию скролла ПЕРЕД изменениями
                const scrollInfo = editor.getScrollInfo();
                const fullText = editor.getValue();
                const canvasBlockRegex = /```canvas[\s\S]*?```/g;
                const match = canvasBlockRegex.exec(fullText);
                // Ищем наш кодовый блок в тексте заметки
                if (match) {
                    // Найдём позиции блока canvas
                    const startOffset = match.index;
                    const endOffset = match.index + match[0].length;
                    const startPos = editor.offsetToPos(startOffset);
                    const endPos = editor.offsetToPos(endOffset);
                    // Заменяем кодовый блок на вставленное изображение
                    editor.replaceRange(embed, startPos, endPos); // только замена блока
                    // 2. Восстанавливаем позицию скролла ПОСЛЕ изменений
                    setTimeout(() => {
                        editor.scrollTo(scrollInfo.left, scrollInfo.top);
                    }, 0);
                }
            }, "image/png");
        });
        // Вызываем оптимизацию периодически
        let optimizationCounter = 0;
        const originalSaveState = saveState;
        saveState = function () {
            originalSaveState();
            optimizationCounter++;
            if (optimizationCounter % 20 === 0) { // Каждые 20 действий
                optimizePerformance();
            }
        };
    }
}
/**
 * Обрезает пустое прозрачное пространство снизу холста.
 * @param canvas - Исходный HTMLCanvasElement.
 * @returns Новый HTMLCanvasElement с обрезанным изображением.
 */
function trimCanvas(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const data = ctx.getImageData(0, 0, w, h).data;
    let bottom = h;
    // Идем по пикселям снизу вверх
    for (let y = h - 1; y >= 0; y--) {
        for (let x = 0; x < w; x++) {
            // Ищем первый непрозрачный пиксель (альфа-канал > 0)
            if (data[(y * w + x) * 4 + 3] !== 0) {
                bottom = y + 1;
                break;
            }
        }
        if (bottom !== h)
            break;
    }
    // Создаем новый холст нужного размера и копируем на него изображение.
    const trimmed = document.createElement("canvas");
    trimmed.width = w;
    trimmed.height = bottom;
    trimmed.getContext("2d").drawImage(canvas, 0, 0);
    return trimmed;
}

module.exports = DrawingCanvasPlugin;
