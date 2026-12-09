(function () {
  'use strict';

  const STORAGE_KEYS = {
    ORDER: 'foodOrderApp_order_v1',
    CUSTOM_MENUS: 'foodOrderApp_customMenus_v1',
  };

  const CATEGORY_EMOJIS = {
    'อาหารจานเดียว': '🍛',
    'กับข้าวและยำ': '🍲',
    'ของทานเล่น': '🍟',
    'เครื่องดื่ม': '🧋',
    'ของหวาน': '🍧',
    'เมนูเพิ่มเติม': '✨',
  };

  const PRESET_MENUS = [
    { id: 'preset-1', name: 'ข้าวกะเพราหมูสับไข่ดาว', price: 65, category: 'อาหารจานเดียว', emoji: '🍳' },
    { id: 'preset-2', name: 'ข้าวผัดกุ้ง', price: 75, category: 'อาหารจานเดียว', emoji: '🍤' },
    { id: 'preset-3', name: 'ผัดไทยกุ้งสด', price: 80, category: 'อาหารจานเดียว', emoji: '🍜' },
    { id: 'preset-4', name: 'ข้าวหมูกระเทียมไข่ดาว', price: 65, category: 'อาหารจานเดียว', emoji: '🍛' },
    { id: 'preset-5', name: 'ก๋วยเตี๋ยวต้มยำหมูสับ', price: 60, category: 'อาหารจานเดียว', emoji: '🥣' },
    { id: 'preset-6', name: 'ต้มยำกุ้งน้ำข้น', price: 150, category: 'กับข้าวและยำ', emoji: '🍲' },
    { id: 'preset-7', name: 'ยำวุ้นเส้นทะเล', price: 120, category: 'กับข้าวและยำ', emoji: '🥗' },
    { id: 'preset-8', name: 'ส้มตำไทย', price: 55, category: 'กับข้าวและยำ', emoji: '🌶️' },
    { id: 'preset-9', name: 'ไข่เจียวหมูสับ', price: 70, category: 'กับข้าวและยำ', emoji: '🥘' },
    { id: 'preset-10', name: 'ปีกไก่ทอดน้ำปลา', price: 95, category: 'ของทานเล่น', emoji: '🍗' },
    { id: 'preset-11', name: 'เฟรนช์ฟรายส์ชีส', price: 69, category: 'ของทานเล่น', emoji: '🍟' },
    { id: 'preset-12', name: 'ปอเปี๊ยะทอด', price: 60, category: 'ของทานเล่น', emoji: '🥟' },
    { id: 'preset-13', name: 'ชาไทยเย็น', price: 45, category: 'เครื่องดื่ม', emoji: '🧋' },
    { id: 'preset-14', name: 'น้ำมะนาวโซดา', price: 40, category: 'เครื่องดื่ม', emoji: '🍋' },
    { id: 'preset-15', name: 'น้ำเปล่า', price: 15, category: 'เครื่องดื่ม', emoji: '💧' },
    { id: 'preset-16', name: 'ข้าวเหนียวมะม่วง', price: 85, category: 'ของหวาน', emoji: '🥭' },
    { id: 'preset-17', name: 'บัวลอยไข่หวาน', price: 45, category: 'ของหวาน', emoji: '🍧' },
  ];

  // Application State
  let order = [];
  let customMenus = [];
  let selectedCategory = 'ทั้งหมด';
  let searchQuery = '';
  let editingMenuId = null;

  // DOM Elements
  const tabButtons = document.querySelectorAll('.mode-tab');
  const tabPanels = document.querySelectorAll('.tab-panel');
  const menuSearch = document.getElementById('menuSearch');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const categoryPills = document.getElementById('categoryPills');
  const menuGrid = document.getElementById('menuGrid');
  const menuEmptyState = document.getElementById('menuEmptyState');
  const goToCustomFromSearch = document.getElementById('goToCustomFromSearch');

  const customFormCard = document.getElementById('customFormCard');
  const customFormTitle = document.getElementById('customFormTitle');
  const customFormDesc = document.getElementById('customFormDesc');
  const editModeBadge = document.getElementById('editModeBadge');
  const customMenuForm = document.getElementById('customMenuForm');
  const customNameInput = document.getElementById('customName');
  const customPriceInput = document.getElementById('customPrice');
  const customQtyInput = document.getElementById('customQty');
  const customQtyGroup = document.getElementById('customQtyGroup');
  const customCategorySelect = document.getElementById('customCategory');
  const saveToMenuLabel = document.getElementById('saveToMenuLabel');
  const saveToMenuCheckbox = document.getElementById('saveToMenuCheckbox');
  const customSubmitBtn = document.getElementById('customSubmitBtn');
  const saveOnlyToMenuBtn = document.getElementById('saveOnlyToMenuBtn');
  const cancelEditBtn = document.getElementById('cancelEditBtn');
  const customQtyMinus = document.getElementById('customQtyMinus');
  const customQtyPlus = document.getElementById('customQtyPlus');
  const customNameError = document.getElementById('customNameError');
  const customPriceError = document.getElementById('customPriceError');
  const savedCustomCount = document.getElementById('savedCustomCount');
  const savedCustomList = document.getElementById('savedCustomList');

  const statMenuCount = document.getElementById('statMenuCount');
  const statDishCount = document.getElementById('statDishCount');
  const statAvgPrice = document.getElementById('statAvgPrice');
  const statTotalPrice = document.getElementById('statTotalPrice');
  const mobileCartCount = document.getElementById('mobileCartCount');
  const scrollToOrderBtn = document.getElementById('scrollToOrderBtn');
  const orderSection = document.getElementById('orderSection');
  const orderList = document.getElementById('orderList');
  const emptyOrderState = document.getElementById('emptyOrderState');
  const orderFooter = document.getElementById('orderFooter');
  const clearOrderBtn = document.getElementById('clearOrderBtn');
  const copyOrderBtn = document.getElementById('copyOrderBtn');
  const toastContainer = document.getElementById('toastContainer');

  // Utilities
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMoney(amount, forceDecimals = false) {
    const num = Number(amount) || 0;
    const hasDecimals = forceDecimals || !Number.isInteger(Math.round(num * 100) / 100);
    return '฿' + num.toLocaleString('th-TH', {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2,
    });
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 2400);
  }

  // Storage
  function loadFromStorage() {
    try {
      const savedOrder = localStorage.getItem(STORAGE_KEYS.ORDER);
      if (savedOrder) {
        const parsedOrder = JSON.parse(savedOrder);
        if (Array.isArray(parsedOrder)) {
          order = parsedOrder
            .filter((item) => item && typeof item.name === 'string' && Number(item.price) > 0 && Number(item.qty) > 0)
            .map((item) => ({
              id: String(item.id || `item-${Date.now()}-${Math.random()}`),
              name: item.name.trim(),
              price: Number(item.price),
              qty: Math.max(1, Math.floor(Number(item.qty))),
              isCustom: Boolean(item.isCustom),
            }));
        }
      }

      const savedMenus = localStorage.getItem(STORAGE_KEYS.CUSTOM_MENUS);
      if (savedMenus) {
        const parsedMenus = JSON.parse(savedMenus);
        if (Array.isArray(parsedMenus)) {
          customMenus = parsedMenus
            .filter((item) => item && typeof item.name === 'string' && Number(item.price) > 0)
            .map((item) => ({
              id: String(item.id || `custom-${Date.now()}-${Math.random()}`),
              name: item.name.trim(),
              price: Number(item.price),
              category: item.category || 'เมนูเพิ่มเติม',
              emoji: item.emoji || CATEGORY_EMOJIS[item.category] || '✨',
              isCustom: true,
            }));
        }
      }
    } catch (err) {
      console.warn('ไม่สามารถอ่านข้อมูลจาก localStorage ได้:', err);
    }
  }

  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDER, JSON.stringify(order));
      localStorage.setItem(STORAGE_KEYS.CUSTOM_MENUS, JSON.stringify(customMenus));
    } catch (err) {
      console.warn('ไม่สามารถบันทึกข้อมูลลง localStorage ได้:', err);
    }
  }

  function getAllMenus() {
    return [...customMenus, ...PRESET_MENUS];
  }

  function getCategories() {
    const base = ['ทั้งหมด', 'อาหารจานเดียว', 'กับข้าวและยำ', 'ของทานเล่น', 'เครื่องดื่ม', 'ของหวาน'];
    const extra = customMenus
      .map((m) => m.category)
      .filter((c) => c && !base.includes(c));
    return [...base, ...new Set(extra)];
  }

  // Order Operations
  function addToOrder(item, quantity = 1) {
    const qtyToAdd = Math.max(1, Math.floor(Number(quantity) || 1));
    const existing = order.find(
      (entry) =>
        entry.id === item.id ||
        (entry.name.toLowerCase() === item.name.toLowerCase() && Number(entry.price) === Number(item.price))
    );

    if (existing) {
      existing.qty += qtyToAdd;
    } else {
      order.push({
        id: item.id || `order-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: item.name,
        price: Number(item.price),
        qty: qtyToAdd,
        isCustom: Boolean(item.isCustom),
      });
    }

    saveToStorage();
    renderAll();
  }

  function updateOrderQty(itemId, delta) {
    const index = order.findIndex((entry) => entry.id === itemId);
    if (index === -1) return;

    order[index].qty += delta;
    if (order[index].qty <= 0) {
      const removedName = order[index].name;
      order.splice(index, 1);
      showToast(`ลบ "${removedName}" ออกจากรายการแล้ว`);
    }

    saveToStorage();
    renderAll();
  }

  function removeOrderItem(itemId) {
    const index = order.findIndex((entry) => entry.id === itemId);
    if (index === -1) return;

    const removedName = order[index].name;
    order.splice(index, 1);
    saveToStorage();
    renderAll();
    showToast(`ลบ "${removedName}" ออกจากรายการแล้ว`);
  }

  function clearAllOrder() {
    if (order.length === 0) return;
    if (!window.confirm('ต้องการล้างรายการอาหารที่สั่งทั้งหมดใช่หรือไม่?')) return;

    order = [];
    saveToStorage();
    renderAll();
    showToast('ล้างรายการสั่งอาหารทั้งหมดแล้ว');
  }

  function getOrderItemForMenu(menu) {
    return order.find(
      (entry) =>
        entry.id === menu.id ||
        (entry.name.toLowerCase() === menu.name.toLowerCase() && Number(entry.price) === Number(menu.price))
    );
  }

  // Custom Menu Operations
  function validateCustomForm() {
    let isValid = true;
    const name = customNameInput.value.trim();
    const price = parseFloat(customPriceInput.value);
    const qty = parseInt(customQtyInput.value, 10);

    customNameError.textContent = '';
    customPriceError.textContent = '';

    if (!name) {
      customNameError.textContent = 'กรุณากรอกชื่อเมนูอาหาร';
      isValid = false;
    }

    if (Number.isNaN(price) || price <= 0) {
      customPriceError.textContent = 'กรุณากรอกราคาที่มากกว่า 0 บาท';
      isValid = false;
    }

    return {
      isValid,
      name,
      price: Math.round(price * 100) / 100,
      qty: Number.isNaN(qty) || qty < 1 ? 1 : qty,
      category: customCategorySelect.value || 'เมนูเพิ่มเติม',
    };
  }

  function saveCustomMenuRecord(name, price, category) {
    const existing = customMenus.find(
      (m) => m.name.toLowerCase() === name.toLowerCase() && Number(m.price) === Number(price)
    );
    if (existing) return existing;

    const newMenu = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      price,
      category,
      emoji: CATEGORY_EMOJIS[category] || '✨',
      isCustom: true,
    };
    customMenus.unshift(newMenu);
    saveToStorage();
    return newMenu;
  }

  function startEditCustomMenu(menuId) {
    const menu = customMenus.find((m) => m.id === menuId);
    if (!menu) return;

    editingMenuId = menu.id;
    switchTab('custom');

    customFormCard.classList.add('is-editing');
    editModeBadge.classList.remove('hidden');
    customFormTitle.textContent = 'แก้ไขเมนูที่เพิ่มไว้';
    customFormDesc.textContent = `กำลังแก้ไข "${menu.name}" สามารถเปลี่ยนชื่อ ราคา หรือหมวดหมู่ได้`;
    customNameInput.value = menu.name;
    customPriceInput.value = String(menu.price);
    customCategorySelect.value = menu.category || 'เมนูเพิ่มเติม';
    customNameError.textContent = '';
    customPriceError.textContent = '';

    customQtyGroup.classList.add('hidden');
    saveToMenuLabel.classList.add('hidden');
    saveOnlyToMenuBtn.classList.add('hidden');
    cancelEditBtn.classList.remove('hidden');
    customSubmitBtn.innerHTML = '<span>💾 บันทึกการแก้ไข</span>';

    customFormCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    customNameInput.focus();
  }

  function cancelEditCustomMenu() {
    editingMenuId = null;
    customFormCard.classList.remove('is-editing');
    editModeBadge.classList.add('hidden');
    customFormTitle.textContent = 'เพิ่มชื่อเมนูและราคาด้วยตนเอง';
    customFormDesc.textContent =
      'กรอกรายละเอียดเมนูที่ต้องการ สามารถเพิ่มลงรายการสั่งทันที หรือบันทึกเก็บไว้ในเมนูร้านได้';

    customQtyGroup.classList.remove('hidden');
    saveToMenuLabel.classList.remove('hidden');
    saveOnlyToMenuBtn.classList.remove('hidden');
    cancelEditBtn.classList.add('hidden');
    customSubmitBtn.innerHTML = '<span>➕ เพิ่มลงรายการสั่ง</span>';

    resetCustomForm();
  }

  function updateCustomMenuRecord(menuId, name, price, category) {
    const menu = customMenus.find((m) => m.id === menuId);
    if (!menu) return false;

    const oldName = menu.name;
    const oldPrice = Number(menu.price);

    menu.name = name;
    menu.price = price;
    menu.category = category;
    menu.emoji = CATEGORY_EMOJIS[category] || '✨';

    // Sync matching item in current order if present
    order.forEach((item) => {
      if (
        item.id === menuId ||
        (item.isCustom && item.name.toLowerCase() === oldName.toLowerCase() && Number(item.price) === oldPrice)
      ) {
        item.name = name;
        item.price = price;
      }
    });

    saveToStorage();
    return true;
  }

  function deleteSavedCustomMenu(menuId) {
    const idx = customMenus.findIndex((m) => m.id === menuId);
    if (idx === -1) return;

    const target = customMenus[idx];
    if (!window.confirm(`ต้องการลบเมนู "${target.name}" ออกจากรายการเมนูใช่หรือไม่?`)) {
      return;
    }

    customMenus.splice(idx, 1);

    if (editingMenuId === menuId) {
      cancelEditCustomMenu();
    }

    saveToStorage();
    renderAll();
    showToast(`ลบ "${target.name}" ออกจากเมนูที่บันทึกไว้แล้ว`);
  }

  function resetCustomForm() {
    customNameInput.value = '';
    customPriceInput.value = '';
    customQtyInput.value = '1';
    customNameError.textContent = '';
    customPriceError.textContent = '';
    customNameInput.focus();
  }

  // Rendering
  function renderCategories() {
    const categories = getCategories();
    if (!categories.includes(selectedCategory)) {
      selectedCategory = 'ทั้งหมด';
    }

    categoryPills.innerHTML = categories
      .map(
        (cat) => `
          <button
            type="button"
            class="category-pill ${cat === selectedCategory ? 'active' : ''}"
            data-category="${escapeHtml(cat)}"
          >
            ${escapeHtml(cat)}
          </button>
        `
      )
      .join('');
  }

  function renderMenuGrid() {
    const keyword = searchQuery.trim().toLowerCase();
    const filtered = getAllMenus().filter((menu) => {
      const matchCategory = selectedCategory === 'ทั้งหมด' || menu.category === selectedCategory;
      const matchSearch =
        !keyword ||
        menu.name.toLowerCase().includes(keyword) ||
        menu.category.toLowerCase().includes(keyword);
      return matchCategory && matchSearch;
    });

    if (filtered.length === 0) {
      menuGrid.innerHTML = '';
      menuEmptyState.classList.remove('hidden');
      return;
    }

    menuEmptyState.classList.add('hidden');
    menuGrid.innerHTML = filtered
      .map((menu) => {
        const orderItem = getOrderItemForMenu(menu);
        const qtyInCart = orderItem ? orderItem.qty : 0;

        return `
          <article class="menu-card ${qtyInCart > 0 ? 'in-cart' : ''}" data-menu-id="${escapeHtml(menu.id)}">
            <div>
              <div class="menu-card-top">
                <div class="menu-emoji" aria-hidden="true">${escapeHtml(menu.emoji || '🍽️')}</div>
                <div class="menu-badges">
                  <span class="menu-cat-tag">${escapeHtml(menu.category)}</span>
                  ${
                    menu.isCustom
                      ? `
                        <div class="menu-custom-controls">
                          <span class="custom-tag">เพิ่มเอง</span>
                          <button
                            type="button"
                            class="btn-card-mini"
                            data-action="edit-custom-menu"
                            data-menu-id="${escapeHtml(menu.id)}"
                            title="แก้ไขเมนูนี้"
                            aria-label="แก้ไข ${escapeHtml(menu.name)}"
                          >✏️</button>
                          <button
                            type="button"
                            class="btn-card-mini delete"
                            data-action="delete-custom-menu"
                            data-menu-id="${escapeHtml(menu.id)}"
                            title="ลบเมนูนี้"
                            aria-label="ลบ ${escapeHtml(menu.name)}"
                          >🗑️</button>
                        </div>
                      `
                      : ''
                  }
                </div>
              </div>
              <div class="menu-info" style="margin-top: 10px;">
                <h3>${escapeHtml(menu.name)}</h3>
                <div class="menu-price">${formatMoney(menu.price)}</div>
              </div>
            </div>

            <div class="menu-card-actions">
              ${
                qtyInCart > 0
                  ? `
                    <div class="card-qty-control">
                      <button type="button" class="qty-btn" data-action="dec-menu" data-order-id="${escapeHtml(orderItem.id)}" aria-label="ลดจำนวน ${escapeHtml(menu.name)}">−</button>
                      <span class="card-qty-value">${qtyInCart}</span>
                      <button type="button" class="qty-btn" data-action="inc-menu" data-order-id="${escapeHtml(orderItem.id)}" aria-label="เพิ่มจำนวน ${escapeHtml(menu.name)}">+</button>
                    </div>
                  `
                  : `
                    <button type="button" class="btn-add-menu" data-action="add-menu" data-menu-id="${escapeHtml(menu.id)}">
                      + เพิ่มลงรายการ
                    </button>
                  `
              }
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderSavedCustomMenus() {
    savedCustomCount.textContent = `${customMenus.length} เมนู`;

    if (customMenus.length === 0) {
      savedCustomList.innerHTML = `
        <div style="text-align:center; padding: 14px 8px; color: var(--text-muted); font-size: 0.86rem;">
          ยังไม่มีเมนูที่บันทึกไว้เอง เมื่อคุณเพิ่มเมนูด้านบน ระบบจะเก็บไว้ที่นี่ให้อัตโนมัติ
        </div>
      `;
      return;
    }

    savedCustomList.innerHTML = customMenus
      .map(
        (menu) => `
          <div class="saved-custom-item">
            <div class="saved-custom-info">
              <div class="saved-custom-name">${escapeHtml(menu.emoji)} ${escapeHtml(menu.name)}</div>
              <div class="saved-custom-meta">${formatMoney(menu.price)} • ${escapeHtml(menu.category)}</div>
            </div>
            <div class="saved-custom-actions">
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                data-action="quick-order-custom"
                data-menu-id="${escapeHtml(menu.id)}"
              >
                + สั่ง
              </button>
              <button
                type="button"
                class="btn-icon"
                data-action="edit-custom-menu"
                data-menu-id="${escapeHtml(menu.id)}"
                title="แก้ไขเมนูนี้"
                aria-label="แก้ไข ${escapeHtml(menu.name)}"
              >
                ✏️
              </button>
              <button
                type="button"
                class="btn-icon delete"
                data-action="delete-custom-menu"
                data-menu-id="${escapeHtml(menu.id)}"
                title="ลบออกจากเมนูที่บันทึกไว้"
                aria-label="ลบ ${escapeHtml(menu.name)}"
              >
                🗑️
              </button>
            </div>
          </div>
        `
      )
      .join('');
  }

  function renderSummaryAndOrder() {
    const menuCount = order.length;
    const dishCount = order.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = order.reduce((sum, item) => sum + item.price * item.qty, 0);
    const avgPrice = dishCount > 0 ? totalPrice / dishCount : 0;

    statMenuCount.textContent = menuCount.toLocaleString('th-TH');
    statDishCount.textContent = dishCount.toLocaleString('th-TH');
    statAvgPrice.textContent = formatMoney(avgPrice, dishCount > 0 && !Number.isInteger(avgPrice));
    statTotalPrice.textContent = formatMoney(totalPrice);
    mobileCartCount.textContent = dishCount.toLocaleString('th-TH');

    if (order.length === 0) {
      orderList.innerHTML = '';
      emptyOrderState.classList.remove('hidden');
      orderFooter.classList.add('hidden');
      clearOrderBtn.classList.add('hidden');
      return;
    }

    emptyOrderState.classList.add('hidden');
    orderFooter.classList.remove('hidden');
    clearOrderBtn.classList.remove('hidden');

    orderList.innerHTML = order
      .map((item) => {
        const subtotal = item.price * item.qty;
        return `
          <div class="order-item" data-order-id="${escapeHtml(item.id)}">
            <div class="order-item-top">
              <div>
                <div class="order-item-title">${escapeHtml(item.name)}</div>
                <div class="order-item-unit">${formatMoney(item.price)} / จาน</div>
              </div>
              <button
                type="button"
                class="btn-icon delete"
                data-action="remove-order"
                data-order-id="${escapeHtml(item.id)}"
                title="ลบรายการนี้"
                aria-label="ลบ ${escapeHtml(item.name)}"
              >
                🗑️
              </button>
            </div>
            <div class="order-item-bottom">
              <div class="order-qty-group">
                <button
                  type="button"
                  class="order-qty-btn"
                  data-action="dec-order"
                  data-order-id="${escapeHtml(item.id)}"
                  aria-label="ลดจำนวน"
                >−</button>
                <span class="order-qty-num">${item.qty}</span>
                <button
                  type="button"
                  class="order-qty-btn"
                  data-action="inc-order"
                  data-order-id="${escapeHtml(item.id)}"
                  aria-label="เพิ่มจำนวน"
                >+</button>
              </div>
              <div class="order-subtotal">${formatMoney(subtotal)}</div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderAll() {
    renderCategories();
    renderMenuGrid();
    renderSavedCustomMenus();
    renderSummaryAndOrder();
  }

  // Tab Switching
  function switchTab(tabName) {
    tabButtons.forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    tabPanels.forEach((panel) => {
      const isActive =
        (tabName === 'preset' && panel.id === 'panelPreset') ||
        (tabName === 'custom' && panel.id === 'panelCustom');
      panel.classList.toggle('active', isActive);
    });
  }

  // Copy Summary to Clipboard
  function copyOrderSummary() {
    if (order.length === 0) return;

    const dishCount = order.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = order.reduce((sum, item) => sum + item.price * item.qty, 0);
    const avgPrice = dishCount > 0 ? totalPrice / dishCount : 0;

    const lines = [
      '📋 สรุปรายการสั่งอาหาร',
      '------------------------',
      ...order.map(
        (item, i) =>
          `${i + 1}. ${item.name} x${item.qty} (${formatMoney(item.price)}) = ${formatMoney(item.price * item.qty)}`
      ),
      '------------------------',
      `จำนวนเมนู: ${order.length} รายการ`,
      `จำนวนจาน: ${dishCount} จาน`,
      `ราคาเฉลี่ย: ${formatMoney(avgPrice, !Number.isInteger(avgPrice))} / จาน`,
      `ยอดรวมทั้งหมด: ${formatMoney(totalPrice)}`,
    ];
    const summaryText = lines.join('\n');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(summaryText)
        .then(() => showToast('คัดลอกสรุปรายการสั่งอาหารแล้ว'))
        .catch(() => fallbackCopy(summaryText));
    } else {
      fallbackCopy(summaryText);
    }
  }

  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      showToast('คัดลอกสรุปรายการสั่งอาหารแล้ว');
    } catch (e) {
      showToast('ไม่สามารถคัดลอกได้อัตโนมัติ');
    }
    textarea.remove();
  }

  // Event Listeners
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  menuSearch.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    clearSearchBtn.classList.toggle('hidden', searchQuery.length === 0);
    renderMenuGrid();
  });

  clearSearchBtn.addEventListener('click', () => {
    searchQuery = '';
    menuSearch.value = '';
    clearSearchBtn.classList.add('hidden');
    menuSearch.focus();
    renderMenuGrid();
  });

  goToCustomFromSearch.addEventListener('click', () => {
    const prefill = searchQuery.trim();
    switchTab('custom');
    if (prefill) {
      customNameInput.value = prefill;
      customPriceInput.focus();
    } else {
      customNameInput.focus();
    }
  });

  categoryPills.addEventListener('click', (e) => {
    const pill = e.target.closest('.category-pill');
    if (!pill) return;
    selectedCategory = pill.dataset.category;
    renderCategories();
    renderMenuGrid();
  });

  menuGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const action = btn.dataset.action;
    if (action === 'add-menu') {
      const menu = getAllMenus().find((m) => m.id === btn.dataset.menuId);
      if (menu) {
        addToOrder(menu, 1);
        showToast(`เพิ่ม "${menu.name}" ลงรายการแล้ว`);
      }
    } else if (action === 'inc-menu') {
      updateOrderQty(btn.dataset.orderId, 1);
    } else if (action === 'dec-menu') {
      updateOrderQty(btn.dataset.orderId, -1);
    } else if (action === 'edit-custom-menu') {
      startEditCustomMenu(btn.dataset.menuId);
    } else if (action === 'delete-custom-menu') {
      deleteSavedCustomMenu(btn.dataset.menuId);
    }
  });

  customQtyMinus.addEventListener('click', () => {
    const current = parseInt(customQtyInput.value, 10) || 1;
    customQtyInput.value = String(Math.max(1, current - 1));
  });

  customQtyPlus.addEventListener('click', () => {
    const current = parseInt(customQtyInput.value, 10) || 1;
    customQtyInput.value = String(Math.min(999, current + 1));
  });

  customMenuForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const { isValid, name, price, qty, category } = validateCustomForm();
    if (!isValid) return;

    if (editingMenuId) {
      updateCustomMenuRecord(editingMenuId, name, price, category);
      cancelEditCustomMenu();
      renderAll();
      showToast(`บันทึกการแก้ไข "${name}" แล้ว`);
      return;
    }

    let menuRecord = {
      id: `custom-order-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      price,
      category,
      isCustom: true,
    };

    if (saveToMenuCheckbox.checked) {
      menuRecord = saveCustomMenuRecord(name, price, category);
    }

    addToOrder(menuRecord, qty);
    showToast(`เพิ่ม "${name}" (${qty} จาน) ลงรายการแล้ว`);
    resetCustomForm();
  });

  cancelEditBtn.addEventListener('click', () => {
    cancelEditCustomMenu();
  });

  saveOnlyToMenuBtn.addEventListener('click', () => {
    const { isValid, name, price, category } = validateCustomForm();
    if (!isValid) return;

    saveCustomMenuRecord(name, price, category);
    renderAll();
    showToast(`บันทึก "${name}" เก็บไว้ในเมนูแล้ว`);
    resetCustomForm();
  });

  savedCustomList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const menuId = btn.dataset.menuId;
    if (btn.dataset.action === 'quick-order-custom') {
      const menu = customMenus.find((m) => m.id === menuId);
      if (menu) {
        addToOrder(menu, 1);
        showToast(`เพิ่ม "${menu.name}" ลงรายการแล้ว`);
      }
    } else if (btn.dataset.action === 'edit-custom-menu') {
      startEditCustomMenu(menuId);
    } else if (btn.dataset.action === 'delete-custom-menu') {
      deleteSavedCustomMenu(menuId);
    }
  });

  orderList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const orderId = btn.dataset.orderId;
    const action = btn.dataset.action;

    if (action === 'inc-order') {
      updateOrderQty(orderId, 1);
    } else if (action === 'dec-order') {
      updateOrderQty(orderId, -1);
    } else if (action === 'remove-order') {
      removeOrderItem(orderId);
    }
  });

  clearOrderBtn.addEventListener('click', clearAllOrder);
  copyOrderBtn.addEventListener('click', copyOrderSummary);

  scrollToOrderBtn.addEventListener('click', () => {
    orderSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Init
  loadFromStorage();
  renderAll();
})();
