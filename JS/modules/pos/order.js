// JS/modules/pos/order.js
import state, { getTableData } from '../../core/state.js';
import { menuCategories, menuItems } from '../../data.js';
import storage, { StorageKeys } from '../../core/storage.js';
import { updateTableStatusStyle } from '../map/index.js'; 
import { initCheckoutSlider, closeCheckoutModal } from './checkout.js'; // 確保引用正確

// DOM 元素快取
const orderingPage = document.getElementById('orderingPage');
const orderPageList = document.getElementById('orderPageList');
const productGrid = document.getElementById('productGrid');
const totalAmountDisplay = document.getElementById('totalAmountDisplay');
const btnSubmitOrder = document.getElementById('btnSubmitOrder');
const checkoutSliderContainer = document.getElementById('checkoutSliderContainer');
const bubbleOverlay = document.getElementById('bubbleOverlay');

const itemActionModal = document.getElementById('itemActionModal');
const itemActionName = document.getElementById('itemActionName');
const optionModal = document.getElementById('optionModal');
const optionContainer = document.getElementById('optionContainer');
const optionSummary = document.getElementById('optionSummary');

// 點擊遮罩關閉邏輯
if(optionModal) optionModal.addEventListener('click', (e) => { if (e.target === optionModal) closeOptionModal(); });
if(itemActionModal) itemActionModal.addEventListener('click', (e) => { if (e.target === itemActionModal) closeItemActionModal(); });

// 取得動態菜單
function getMenuItems() {
    return storage.get(StorageKeys.MENU, menuItems);
}

export function openOrderingPage(tableName, batchIndex) {
    state.editingBatchIndex = (batchIndex === null) ? -1 : batchIndex;
    const data = getTableData(state.currentKey);
    
    // 初始化草稿區
    if (state.editingBatchIndex === -1) { 
        if (!data.draftMap['-1']) data.draftMap['-1'] = []; 
    } else { 
        if (!data.draftMap[state.editingBatchIndex]) data.draftMap[state.editingBatchIndex] = []; 
    }
    
    // UI 初始化
    document.getElementById('customerName').value = data.customerName || "";
    document.getElementById('customerPhone').value = data.customerPhone || "";
    if(bubbleOverlay) bubbleOverlay.style.display = 'none';
    orderingPage.style.display = 'flex';
    
    let titleText = tableName;
    if (state.editingBatchIndex === -1) titleText += " (新增)";
    else {
        const batch = data.batches[state.editingBatchIndex];
        titleText += (batch && batch.status === 'draft') ? " (草稿)" : ` (訂單 ${state.editingBatchIndex+1})`;
    }
    document.getElementById('orderPageTitle').innerText = titleText;
    
    btnSubmitOrder.style.display = 'block'; 
    btnSubmitOrder.innerText = "出單";
    checkoutSliderContainer.style.display = 'block'; 
    
    renderCategoryTabs();
    renderProductGrid('all');
    renderOrderPageList();
    startTimerUpdate();
    
    // 關鍵修復：每次開啟都重新初始化滑軌
    setTimeout(initCheckoutSlider, 100); 
}

export function closeOrderingPage() {
    const data = getTableData(state.currentKey);
    // 自動儲存草稿
    if (state.editingBatchIndex === -1) {
        const draftItems = data.draftMap['-1'];
        const validItems = draftItems ? draftItems.filter(i => !i.isDeleted) : [];
        if (validItems.length > 0) {
            const newBatch = { time: Date.now(), status: 'draft', items: validItems.map(item => ({...item, isNew: false, isPaid: false})), createdTime: Date.now() };
            data.batches.push(newBatch);
            if (!data.startTime) data.startTime = Date.now();
            delete data.draftMap['-1'];
        }
    }
    orderingPage.style.display = 'none';
    stopTimerUpdate();
    updateTableStatusStyle();
}

// 渲染分類 Tabs
function renderCategoryTabs() {
    const tabsContainer = document.querySelector('.category-tabs');
    tabsContainer.innerHTML = ''; 
    menuCategories.forEach(cat => {
        const btn = document.createElement('div');
        btn.className = 'cat-tab';
        if (cat.id === 'all') btn.classList.add('active'); 
        btn.innerText = cat.name;
        btn.onclick = () => {
            document.querySelectorAll('.cat-tab').forEach(el => el.classList.remove('active'));
            btn.classList.add('active');
            renderProductGrid(cat.id);
        };
        tabsContainer.appendChild(btn);
    });
}

// 渲染商品網格
function renderProductGrid(categoryFilter = 'all') {
    productGrid.innerHTML = '';
    const currentItems = getMenuItems();
    // 這裡可加入 hiddenItems 過濾邏輯
    
    if (categoryFilter === 'all') {
        for (let i = 1; i < menuCategories.length; i++) {
            const cat = menuCategories[i];
            const catItems = currentItems.filter(item => item.category === cat.id);
            if (catItems.length === 0) continue;
            
            const mainHeader = document.createElement('div');
            mainHeader.className = 'main-category-header';
            mainHeader.innerText = cat.name;
            productGrid.appendChild(mainHeader);
            
            renderItemsGroupedBySubcategory(catItems, productGrid);
        }
    } else {
        const filteredItems = currentItems.filter(item => item.category === categoryFilter);
        renderItemsGroupedBySubcategory(filteredItems, productGrid);
    }
}

function renderItemsGroupedBySubcategory(items, container) {
    const groups = new Map();
    const noSubCategoryItems = [];
    items.forEach(item => {
        if (item.subcategory) {
            if (!groups.has(item.subcategory)) groups.set(item.subcategory, []);
            groups.get(item.subcategory).push(item);
        } else {
            noSubCategoryItems.push(item);
        }
    });
    noSubCategoryItems.forEach(item => createProductCard(item, container));
    groups.forEach((groupItems, subcatName) => {
        const header = document.createElement('div');
        header.className = 'subcategory-header';
        header.innerText = subcatName;
        container.appendChild(header);
        groupItems.forEach(item => createProductCard(item, container));
    });
}

function createProductCard(item, container) {
    const div = document.createElement('div');
    div.className = 'product-card';
    div.innerHTML = `<div class="product-name">${item.name}</div><div class="product-price">$${item.price}</div>`;
    div.onclick = () => addItem(item);
    container.appendChild(div);
}

// 加入商品邏輯
export function addItem(item) {
    if (item.options && item.options.length > 0) {
        openOptionModal(item);
    } else {
        addToDraft(item);
    }
}

function addToDraft(item, selectedOptsStr = "") {
    const data = getTableData(state.currentKey);
    const displayName = selectedOptsStr ? `${item.name} (${selectedOptsStr})` : item.name;
    const newItem = { ...item, name: displayName, isDeleted: false, isNew: (state.editingBatchIndex >= 0), isPaid: false, isComp: false };
    if (!data.draftMap[state.editingBatchIndex]) data.draftMap[state.editingBatchIndex] = [];
    data.draftMap[state.editingBatchIndex].push(newItem);
    renderOrderPageList();
}

// 選項視窗相關
function openOptionModal(item) {
    state.pendingItem = item;
    state.currentOptions = {};
    document.getElementById('optionItemName').innerText = item.name;
    if(item.options) {
        item.options.forEach(opt => { 
            state.currentOptions[opt.name] = (opt.type !== 'input') ? opt.choices[0] : ""; 
        });
    }
    renderOptions(item.options);
    updateOptionSummary();
    optionModal.style.display = 'flex';
}
export function closeOptionModal() { optionModal.style.display = 'none'; state.pendingItem = null; }

function renderOptions(options) {
    optionContainer.innerHTML = '';
    options.forEach(opt => {
        const group = document.createElement('div');
        group.className = 'option-group';
        group.innerHTML = `<span class="option-title">${opt.name}</span>`;
        const choicesDiv = document.createElement('div');
        choicesDiv.className = 'option-choices';
        
        if (opt.type === 'input') {
            const input = document.createElement('input');
            input.className = 'option-custom-input'; input.placeholder = opt.placeholder || '';
            input.oninput = (e) => { state.currentOptions[opt.name] = e.target.value.trim(); updateOptionSummary(); };
            choicesDiv.appendChild(input);
        } else {
            opt.choices.forEach(choice => {
                const btn = document.createElement('button');
                btn.className = 'choice-btn';
                btn.innerText = choice;
                if (state.currentOptions[opt.name] === choice) btn.classList.add('selected');
                btn.onclick = () => { state.currentOptions[opt.name] = choice; renderOptions(options); updateOptionSummary(); };
                choicesDiv.appendChild(btn);
            });
        }
        group.appendChild(choicesDiv);
        optionContainer.appendChild(group);
    });
}
function updateOptionSummary() { optionSummary.innerText = `已選擇：${Object.values(state.currentOptions).filter(v => v).join(", ")}`; }

export function confirmOption() {
    if (!state.pendingItem) return;
    const selectedOptsStr = Object.values(state.currentOptions).filter(v => v).join(", ");
    addToDraft(state.pendingItem, selectedOptsStr);
    closeOptionModal();
}

// 關鍵修復：切換顯示模式
export function toggleOrderView() {
    state.orderViewMode = (state.orderViewMode === 'list') ? 'merged' : 'list';
    const btn = document.getElementById('toggleViewBtn');
    btn.innerText = (state.orderViewMode === 'list') ? '切換：合併顯示' : '切換：逐筆顯示';
    renderOrderPageList();
}

export function renderOrderPageList() {
    const data = getTableData(state.currentKey);
    orderPageList.innerHTML = '';
    let allItems = [];
    
    // 收集已送出的項目
    if (state.editingBatchIndex >= 0 && data.batches[state.editingBatchIndex]) {
        const batch = data.batches[state.editingBatchIndex];
        const isDraftBatch = (batch.status === 'draft');
        batch.items.forEach((item, index) => allItems.push({ ...item, listType: 'submitted', originalIndex: index, isDraftItem: isDraftBatch }));
    }
    // 收集草稿項目
    const currentDrafts = data.draftMap[state.editingBatchIndex] || [];
    currentDrafts.forEach((item, index) => allItems.push({ ...item, listType: 'draft', originalIndex: index, isNew: true }));

    // 計算總金額
    let total = 0;
    allItems.forEach(item => { if (!item.isDeleted && !item.isPaid) total += item.isComp ? 0 : item.price; });

    // 根據模式渲染
    if (state.orderViewMode === 'merged') renderMergedList(allItems);
    else renderNormalList(allItems);
    
    totalAmountDisplay.innerText = `小計：$${total}`;
}

function renderMergedList(allItems) {
    let mergedMap = {};
    allItems.forEach(item => {
        if (item.isDeleted) return; 
        const key = item.name + '-' + item.price + '-' + item.isComp + '-' + item.isPaid;
        if (!mergedMap[key]) mergedMap[key] = { ...item, count: 0 };
        mergedMap[key].count++;
    });
    Object.values(mergedMap).forEach(group => {
        const div = document.createElement('div');
        let classStr = 'order-item-card';
        if (group.isPaid) classStr += ' paid-item';
        else if (group.isNew || group.isDraftItem) classStr += ' new-item';
        else if (group.isComp) classStr += ' comp-item';
        else classStr += ' submitted-item';
        div.className = classStr;
        div.innerHTML = `<span>${group.name} <b>x${group.count}</b></span><span>$${(group.isComp ? 0 : group.price) * group.count}</span>`;
        div.style.cursor = 'default';
        orderPageList.appendChild(div);
    });
}

function renderNormalList(allItems) {
    allItems.forEach(item => {
        const div = document.createElement('div');
        let classStr = 'order-item-card';
        if (item.isDeleted) classStr += ' deleted';
        else if (item.isPaid) classStr += ' paid-item';
        else if (item.isNew || item.isDraftItem) classStr += ' new-item';
        else if (item.isComp) classStr += ' comp-item';
        else classStr += ' submitted-item';
        div.className = classStr;
        let priceText = item.isComp ? `<span style="text-decoration:line-through; color:green;">$0</span> (招待)` : `$${item.price}`;
        div.innerHTML = `<span>${item.name}</span><div class="item-right-side"><div class="price-display">${priceText}</div><div class="action-buttons"><button class="btn-inline-action btn-inline-treat" onclick="performInlineAction(event, 'comp', '${item.listType}', ${item.originalIndex})">${item.isComp ? '取消招待' : '招待'}</button><button class="btn-inline-action btn-inline-del" onclick="performInlineAction(event, 'delete', '${item.listType}', ${item.originalIndex})">${item.isDeleted ? '恢復' : '刪除'}</button></div></div>`;
        if (!item.isPaid) div.onclick = (e) => { if(e.target.tagName !== 'BUTTON') { document.querySelectorAll('.order-item-card.show-actions').forEach(el => { if(el !== div) el.classList.remove('show-actions'); }); div.classList.toggle('show-actions'); }};
        orderPageList.appendChild(div);
    });
}

export function performInlineAction(event, action, listType, index) {
    event.stopPropagation();
    const data = getTableData(state.currentKey);
    let targetItem;
    if (listType === 'submitted') targetItem = data.batches[state.editingBatchIndex].items[index];
    else if (listType === 'draft') targetItem = data.draftMap[state.editingBatchIndex][index];
    if (targetItem) {
        if (action === 'delete') targetItem.isDeleted = !targetItem.isDeleted;
        else if (action === 'comp') targetItem.isComp = !targetItem.isComp;
    }
    renderOrderPageList();
}

export function submitOrder() {
    const data = getTableData(state.currentKey);
    const currentDrafts = data.draftMap[state.editingBatchIndex] || [];
    const validItems = currentDrafts.filter(i => !i.isDeleted);
    const processedItems = validItems.map(item => ({...item, isNew: false, isPaid: false}));
    if (state.editingBatchIndex >= 0) {
        data.batches[state.editingBatchIndex].items = data.batches[state.editingBatchIndex].items.concat(processedItems);
        data.batches[state.editingBatchIndex].status = 'submitted'; 
    } else {
        if (validItems.length === 0) { delete data.draftMap[state.editingBatchIndex]; closeOrderingPage(); return; }
        const newBatch = { time: Date.now(), status: 'submitted', items: processedItems, createdTime: Date.now() };
        data.batches.push(newBatch);
        if (!data.startTime) data.startTime = Date.now();
    }
    delete data.draftMap[state.editingBatchIndex];
    orderingPage.style.display = 'none';
    updateTableStatusStyle();
}

export function openItemActionModal(listType, index, itemName) { 
    state.actionTarget = { listType, index };
    itemActionName.innerText = itemName;
    itemActionModal.style.display = 'flex';
}
export function closeItemActionModal() { itemActionModal.style.display = 'none'; }
export function confirmItemAction(action) { 
    const data = getTableData(state.currentKey);
    let targetItem;
    if (state.actionTarget.listType === 'submitted') targetItem = data.batches[state.editingBatchIndex].items[state.actionTarget.index];
    else if (state.actionTarget.listType === 'draft') targetItem = data.draftMap[state.editingBatchIndex][state.actionTarget.index];
    if (targetItem) {
        if (action === 'delete') targetItem.isDeleted = !targetItem.isDeleted;
        else if (action === 'comp') targetItem.isComp = !targetItem.isComp;
    }
    closeItemActionModal();
    renderOrderPageList();
}

// Timer Logic
function startTimerUpdate() { updateTimerDisplay(); state.timerInterval = setInterval(updateTimerDisplay, 1000); }
function stopTimerUpdate() { if (state.timerInterval) clearInterval(state.timerInterval); }
function updateTimerDisplay() {
    const data = getTableData(state.currentKey);
    const display = document.getElementById('orderTimer');
    if (!data.startTime) { display.innerText = "00:00"; return; }
    const now = Date.now();
    const diff = Math.floor((now - data.startTime) / 1000);
    const mm = Math.floor(diff / 60).toString().padStart(2, '0');
    const ss = (diff % 60).toString().padStart(2, '0');
    display.innerText = `${mm}:${ss}`;
}