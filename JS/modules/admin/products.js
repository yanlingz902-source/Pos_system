// JS/modules/admin/products.js
import state from '../../core/state.js';
import storage, { StorageKeys } from '../../core/storage.js';
import { menuCategories, menuItems as defaultItems } from '../../data.js';

// 取得最新菜單 (優先讀取 storage)
function getMenuItems() {
    return storage.get(StorageKeys.MENU, defaultItems);
}

export function enterProductsEditor(owner) {
    document.getElementById('productShelfView').style.display = 'flex';
    renderProductShelf();
}

export function renderProductShelf() {
    const container = document.getElementById('shelfList'); // 需在 HTML 建立此 ID
    container.innerHTML = '';
    
    const items = getMenuItems();
    // 這裡實作渲染列表：顯示商品名稱、價格、上架/下架開關、編輯按鈕
    // ...
}

export function addNewProduct(productData) {
    const items = getMenuItems();
    items.push(productData);
    storage.set(StorageKeys.MENU, items);
    renderProductShelf();
}

export function toggleProductStatus(index) {
    const items = getMenuItems();
    // 假設我們在 item 裡加一個 isHidden 屬性
    items[index].isHidden = !items[index].isHidden;
    storage.set(StorageKeys.MENU, items);
    renderProductShelf();
}