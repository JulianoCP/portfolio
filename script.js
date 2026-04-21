async function mountComponents() {
  const componentMap = [
    ['[data-component="sidebar"]', 'componentes/sidebar.html'],
    ['[data-component="nav"]', 'componentes/nav.html'],
    ['[data-component="about"]', 'componentes/about.html'],
    ['[data-component="resume"]', 'componentes/resume.html'],
    ['[data-component="portfolio"]', 'componentes/portfolio.html'],
    ['[data-component="contact"]', 'componentes/contact.html'],
  ];

  const loads = componentMap.map(async ([selector, filePath]) => {
    const slot = document.querySelector(selector);
    if (!slot) {
      return;
    }

    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error(`Failed to load component: ${filePath}`);
    }

    slot.innerHTML = await response.text();
  });

  await Promise.all(loads);
}

function initTabs() {
  const tabLinks = Array.from(document.querySelectorAll('.tab-link'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));

  if (!tabLinks.length || !tabPanels.length) {
    return;
  }

  function activateTab(tabId) {
    const targetPanel = document.getElementById(tabId);
    if (!targetPanel) {
      return;
    }

    tabLinks.forEach((link) => {
      const isActive = link.dataset.tab === tabId;
      link.classList.toggle('is-active', isActive);
      link.setAttribute('aria-selected', String(isActive));
    });

    tabPanels.forEach((panel) => {
      const isActive = panel.id === tabId;
      panel.classList.toggle('is-active', isActive);
      panel.hidden = !isActive;
    });

    window.history.replaceState(null, '', `#${tabId}`);
  }

  tabLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      activateTab(link.dataset.tab);

      if (link.dataset.tab === 'portfolio') {
        document.dispatchEvent(new CustomEvent('portfolio:reset-list'));
      }
    });
  });

  const hashTab = window.location.hash.replace('#', '');
  const hasValidHashTab = hashTab && tabLinks.some((link) => link.dataset.tab === hashTab);
  const initialTab = hasValidHashTab ? hashTab : (tabLinks[0]?.dataset.tab || 'about');
  activateTab(initialTab);
}

function initPortfolioDetails() {
  const portfolioSection = document.getElementById('portfolio');
  const cards = Array.from(document.querySelectorAll('[data-project-card]'));
  const listView = document.querySelector('[data-portfolio-list]');
  const detailView = document.querySelector('[data-portfolio-detail]');
  const headingHome = document.querySelector('[data-portfolio-home]');
  const headingSep = document.querySelector('[data-portfolio-sep]');
  const headingCurrent = document.querySelector('[data-portfolio-current]');
  const topActions = document.querySelector('[data-portfolio-top-actions]');

  if (!portfolioSection || !cards.length || !listView || !detailView || !headingHome || !headingSep || !headingCurrent || !topActions) {
    return;
  }

  const detailTitle = detailView.querySelector('[data-detail-title]');
  const detailCategory = detailView.querySelector('[data-detail-category]');
  const detailDescription = detailView.querySelector('[data-detail-description]');
  const detailImage = detailView.querySelector('[data-detail-image]');
  const detailLink = portfolioSection.querySelector('[data-detail-link]');
  const detailStatus = detailView.querySelector('[data-detail-status]');
  const detailMadeWith = detailView.querySelector('[data-detail-made-with]');
  const detailLanguages = detailView.querySelector('[data-detail-languages]');
  const detailTagList = detailView.querySelector('[data-detail-tag-list]');
  const detailSteamLink = portfolioSection.querySelector('[data-detail-steam-link]');

  function showListView() {
    listView.hidden = false;
    detailView.hidden = true;
    topActions.hidden = true;
    headingSep.hidden = true;
    headingCurrent.hidden = true;
    headingCurrent.textContent = '';
    headingHome.disabled = true;
  }

  function showDetailView(card) {
    detailTitle.textContent = card.dataset.title || '';
    headingCurrent.textContent = card.dataset.title || '';
    detailCategory.textContent = card.dataset.category || '';
    detailDescription.textContent = card.dataset.description || '';
    detailImage.src = card.dataset.image || '';
    detailImage.alt = `${card.dataset.title || 'Project'} cover`;
    detailLink.href = card.dataset.link || '#';

    detailStatus.textContent = card.dataset.status || '-';
    detailMadeWith.textContent = card.dataset.madeWith || '-';
    detailLanguages.textContent = card.dataset.languages || '-';

    detailTagList.innerHTML = '';
    const tags = (card.dataset.tags || '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);

    tags.forEach((tag) => {
      const tagItem = document.createElement('li');
      tagItem.textContent = tag;
      detailTagList.appendChild(tagItem);
    });

    const steamLink = card.dataset.steamLink || '';
    if (steamLink) {
      detailSteamLink.href = steamLink;
      detailSteamLink.hidden = false;
    } else {
      detailSteamLink.hidden = true;
    }

    listView.hidden = true;
    detailView.hidden = false;
    topActions.hidden = false;
    headingSep.hidden = false;
    headingCurrent.hidden = false;
    headingHome.disabled = false;
  }

  cards.forEach((card) => {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');

    card.addEventListener('click', () => showDetailView(card));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        showDetailView(card);
      }
    });
  });

  headingHome.addEventListener('click', showListView);
  document.addEventListener('portfolio:reset-list', showListView);
  showListView();
}

async function bootstrap() {
  await mountComponents();
  initTabs();
  initPortfolioDetails();
}

bootstrap().catch((error) => {
  console.error(error);
});
