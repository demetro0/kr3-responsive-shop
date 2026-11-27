/* Интерактивность ShopProject: мобильное меню, фильтры, формы и диалог. */
document.addEventListener('DOMContentLoaded', () => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.site-nav');
  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!isOpen));
      navigation.classList.toggle('is-open', !isOpen);
    });
    navigation.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        menuButton.setAttribute('aria-expanded', 'false');
        navigation.classList.remove('is-open');
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        menuButton.setAttribute('aria-expanded', 'false');
        navigation.classList.remove('is-open');
      }
    });
  }

  const dialog = document.getElementById('order-dialog');
  const dialogProduct = document.getElementById('dialog-product');
  const closeDialog = document.getElementById('close-order-dialog');
  document.querySelectorAll('.product-card__button').forEach((button) => {
    button.addEventListener('click', () => {
      const product = button.dataset.product || 'Выбранный товар';
      if (dialog && typeof dialog.showModal === 'function') {
        if (dialogProduct) dialogProduct.textContent = `Товар: ${product}`;
        dialog.showModal();
        const firstField = dialog.querySelector('input:not([type="hidden"]), select, textarea');
        if (firstField) firstField.focus();
      } else {
        window.location.href = `order.html?product=${encodeURIComponent(product)}`;
      }
    });
  });
  if (closeDialog && dialog) closeDialog.addEventListener('click', () => dialog.close());
  if (dialog) dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  // Форма демонстрирует клиентскую проверку. Серверная отправка не подключена.
  document.querySelectorAll('.request-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const status = form.querySelector('.form-status');
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (status) status.textContent = 'Форма заполнена корректно. В учебной версии данные не отправляются на сервер.';
      form.reset();
    });
  });

  // Фильтрация и сортировка каталога.
  const filterForm = document.getElementById('filters-form');
  const grid = document.getElementById('catalog-grid');
  const sort = document.getElementById('sort-products');
  const count = document.getElementById('results-count');
  const empty = document.getElementById('empty-state');
  if (filterForm && grid) {
    const cards = Array.from(grid.querySelectorAll('.product-card'));
    const applyFilters = () => {
      const data = new FormData(filterForm);
      const min = Number(data.get('minPrice')) || 0;
      const max = Number(data.get('maxPrice')) || Infinity;
      const categories = data.getAll('category');
      let visible = 0;
      cards.forEach((card) => {
        const price = Number((card.querySelector('.price')?.textContent || '').replace(/\D/g, ''));
        const isNew = card.querySelector('.eyebrow')?.textContent.trim() === 'Новинка';
        const categoryMatch = categories.length === 0 || categories.includes('popular') && !isNew || categories.includes('new') && isNew;
        const show = price >= min && price <= max && categoryMatch;
        card.hidden = !show;
        if (show) visible += 1;
      });
      const ordered = [...cards].sort((a,b) => {
        const pa = Number((a.querySelector('.price')?.textContent || '').replace(/\D/g, ''));
        const pb = Number((b.querySelector('.price')?.textContent || '').replace(/\D/g, ''));
        return sort?.value === 'asc' ? pa-pb : sort?.value === 'desc' ? pb-pa : cards.indexOf(a)-cards.indexOf(b);
      });
      ordered.forEach(card => grid.appendChild(card));
      if (count) count.textContent = `Найдено товаров: ${visible}`;
      if (empty) empty.hidden = visible !== 0;
    };
    filterForm.addEventListener('submit', (event) => { event.preventDefault(); applyFilters(); });
    filterForm.addEventListener('reset', () => setTimeout(applyFilters, 0));
    if (sort) sort.addEventListener('change', applyFilters);
  }

  // Подставляем товар в форме заказа, если переход был с карточки товара.
  const params = new URLSearchParams(window.location.search);
  const topic = document.getElementById('customer-topic');
  const comment = document.getElementById('customer-comment');
  const selectedProduct = params.get('product');
  if (selectedProduct && comment) comment.value = `Интересует товар: ${selectedProduct}`;
  if (selectedProduct && topic) topic.value = 'Заказ товара';
});
