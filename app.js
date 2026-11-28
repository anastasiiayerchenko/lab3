document.addEventListener('DOMContentLoaded', () => {
  const todoForm = document.getElementById('todoForm');
  const todoInput = document.getElementById('todoInput');
  const todoList = document.getElementById('todoList');
  const todoCounter = document.getElementById('todoCounter');
  const filterButtons = document.querySelectorAll('.filter-btn');

  let tasks = [
    { id: 1, text: 'Перевірити дерево вузлів у DevTools', completed: true },
    { id: 2, text: 'Протестувати захист від <script>alert("XSS")</script>', completed: false }
  ];
  let currentFilter = 'all';

  function renderTasks() {
    todoList.replaceChildren();

    const filteredTasks = tasks.filter((task) => {
      if (currentFilter === 'active') return !task.completed;
      if (currentFilter === 'completed') return task.completed;
      return true;
    });

    const fragment = document.createDocumentFragment();

    filteredTasks.forEach((task) => {
      const li = document.createElement('li');
      li.className = task.completed ? 'todo-item done' : 'todo-item';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.completed;
      checkbox.addEventListener('change', () => {
        task.completed = checkbox.checked;
        renderTasks();
      });

      const span = document.createElement('span');
      span.className = 'todo-text';
      span.textContent = task.text;

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn-delete';
      deleteBtn.textContent = 'Видалити';
      deleteBtn.addEventListener('click', () => {
        tasks = tasks.filter((item) => item.id !== task.id);
        renderTasks();
      });

      li.append(checkbox, span, deleteBtn);
      fragment.append(li);
    });

    todoList.append(fragment);
    todoCounter.textContent = `Задач: ${filteredTasks.length} (усього ${tasks.length})`;
  }

  todoForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = todoInput.value.trim();
    if (!value) return;

    tasks.unshift({
      id: Date.now(),
      text: value,
      completed: false
    });

    todoInput.value = '';
    renderTasks();
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderTasks();
    });
  });

  renderTasks();

  const benchmarkBody = document.getElementById('benchmarkBody');
  const timeDirectEl = document.getElementById('timeDirect');
  const timeFragmentEl = document.getElementById('timeFragment');
  const speedupRatioEl = document.getElementById('speedupRatio');

  let lastDirectTime = null;
  let lastFragmentTime = null;

  function createTableRow(index, modeLabel) {
    const tr = document.createElement('tr');

    const tdIndex = document.createElement('td');
    tdIndex.textContent = String(index);

    const tdId = document.createElement('td');
    tdId.textContent = `node_${index.toString().padStart(4, '0')}`;

    const tdMode = document.createElement('td');
    tdMode.textContent = modeLabel;

    const tdTime = document.createElement('td');
    tdTime.textContent = `${performance.now().toFixed(2)} мс`;

    tr.append(tdIndex, tdId, tdMode, tdTime);
    return tr;
  }

  function updateSpeedup() {
    if (lastDirectTime !== null && lastFragmentTime !== null && lastFragmentTime > 0) {
      const ratio = (lastDirectTime / lastFragmentTime).toFixed(1);
      speedupRatioEl.textContent = `У ${ratio}x швидше з DocumentFragment`;
    }
  }

  document.getElementById('btnDirectDom').addEventListener('click', () => {
    benchmarkBody.replaceChildren();
    const totalRows = 2000;

    console.time('Direct DOM (2000 rows)');
    const start = performance.now();

    for (let i = 1; i <= totalRows; i++) {
      const row = createTableRow(i, 'Пряма вставка');
      benchmarkBody.append(row);
      void benchmarkBody.offsetHeight;
    }

    const duration = performance.now() - start;
    console.timeEnd('Direct DOM (2000 rows)');

    lastDirectTime = duration;
    timeDirectEl.textContent = `${duration.toFixed(2)} мс`;
    updateSpeedup();
  });

  document.getElementById('btnFragmentDom').addEventListener('click', () => {
    benchmarkBody.replaceChildren();
    const totalRows = 2000;

    console.time('DocumentFragment (2000 rows)');
    const start = performance.now();

    const fragment = document.createDocumentFragment();
    for (let i = 1; i <= totalRows; i++) {
      fragment.append(createTableRow(i, 'DocumentFragment'));
    }
    benchmarkBody.append(fragment);

    const duration = performance.now() - start;
    console.timeEnd('DocumentFragment (2000 rows)');

    lastFragmentTime = duration;
    timeFragmentEl.textContent = `${duration.toFixed(2)} мс`;
    updateSpeedup();
  });

  document.getElementById('btnClearTable').addEventListener('click', () => {
    benchmarkBody.replaceChildren();
  });

  const spaView = document.getElementById('spaView');
  const currentUrlEl = document.getElementById('currentUrl');
  const historyLengthEl = document.getElementById('historyLength');
  const tabButtons = document.querySelectorAll('.tab-btn');

  const routes = {
    home: {
      title: 'Головна сторінка SPA',
      lines: [
        'Навігація працює без перезавантаження HTML-документа.',
        'При натисканні на вкладку викликається window.history.pushState(), змінюючи рядок запиту URL.',
        'Спробуйте натиснути кнопку «Назад» або «Вперед» у браузері — спрацює подія popstate.'
      ]
    },
    profile: {
      title: 'Профіль студента',
      lines: [
        'Курс: Програмування клієнтських систем (Лабораторна робота №3).',
        'Інструменти: DOM API, BOM History API, Event Delegation.',
        'Стан маршруту передається в об\'єкті state методу pushState().'
      ]
    },
    settings: {
      title: 'Налаштування маршрутизатора',
      lines: [
        'Режим історії: HTML5 History API (?route=...).',
        'Подія синхронізації: window.addEventListener("popstate", ...).',
        `Роздільна здатність екрана (BOM screen): ${window.screen.width}x${window.screen.height}px.`
      ]
    }
  };

  function updateBomMetrics() {
    currentUrlEl.textContent = window.location.href;
    historyLengthEl.textContent = String(window.history.length);
  }

  function renderRoute(routeKey, pushToHistory = true) {
    const activeKey = routes[routeKey] ? routeKey : 'home';
    const data = routes[activeKey];

    tabButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === activeKey);
    });

    const heading = document.createElement('h3');
    heading.textContent = data.title;

    const paragraphs = data.lines.map((text) => {
      const p = document.createElement('p');
      p.textContent = text;
      return p;
    });

    spaView.replaceChildren(heading, ...paragraphs);

    if (pushToHistory) {
      window.history.pushState({ route: activeKey }, '', `?route=${activeKey}`);
    }

    updateBomMetrics();
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      renderRoute(btn.dataset.route, true);
    });
  });

  window.addEventListener('popstate', (event) => {
    const routeFromState = event.state && event.state.route;
    const routeFromUrl = new URLSearchParams(window.location.search).get('route');
    renderRoute(routeFromState || routeFromUrl || 'home', false);
  });

  const initialRoute = new URLSearchParams(window.location.search).get('route') || 'home';
  window.history.replaceState({ route: initialRoute }, '', `?route=${initialRoute}`);
  renderRoute(initialRoute, false);

  const container = document.getElementById('container');
  const btnAddFact = document.getElementById('btnAddFact');

  const initialFacts = [
    {
      tag: 'DOM Tree',
      title: 'Вузли та елементи',
      summary: 'Кожен HTML-тег у пам\'яті браузера представлений об\'єктом Element.',
      detail: 'Текстові фрагменти та коментарі є окремими вузлами типу Text і Comment у дереві Node.'
    },
    {
      tag: 'Reflow',
      title: 'Геометрія сторінки',
      summary: 'Зміна розмірів або додавання вузлів змушує браузер перераховувати макет.',
      detail: 'Пакетна вставка через DocumentFragment зводить кількість циклів Reflow до одного.'
    },
    {
      tag: 'Bubbling',
      title: 'Спливання подій',
      summary: 'Подія click піднімається від цільового елемента вгору до document.',
      detail: 'Саме завдяки фазі Bubbling працює паттерн Event Delegation на батьківському контейнері.'
    },
    {
      tag: 'XSS Захист',
      title: 'textContent замість innerHTML',
      summary: 'Властивість textContent екранує HTML-теги як звичайний текст.',
      detail: 'Це повністю блокує виконання шкідливих скриптів із користувацького введення.'
    }
  ];

  let factCounter = 0;

  function createFactCard(fact) {
    factCounter += 1;
    const card = document.createElement('div');
    card.className = 'item';
    card.dataset.id = String(factCounter);

    const tag = document.createElement('span');
    tag.className = 'item-tag';
    tag.textContent = `#${factCounter} • ${fact.tag}`;

    const title = document.createElement('h4');
    title.textContent = fact.title;

    const summary = document.createElement('p');
    summary.textContent = fact.summary;

    const detail = document.createElement('div');
    detail.className = 'item-detail';
    detail.textContent = fact.detail;

    card.append(tag, title, summary, detail);
    return card;
  }

  const initialFragment = document.createDocumentFragment();
  initialFacts.forEach((fact) => initialFragment.append(createFactCard(fact)));
  container.append(initialFragment);

  container.addEventListener('click', (event) => {
    const clickedItem = event.target.closest('.item');
    if (!clickedItem || !container.contains(clickedItem)) return;

    clickedItem.classList.toggle('selected');
  });

  btnAddFact.addEventListener('click', () => {
    const dynamicFact = {
      tag: 'Dynamic Node',
      title: `Нова картка #${factCounter + 1}`,
      summary: 'Додана динамічно після ініціалізації сторінки.',
      detail: 'Клік по ній одразу працює без виклику addEventListener, бо подію перехоплює #container.'
    };
    container.append(createFactCard(dynamicFact));
  });
});