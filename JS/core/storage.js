// JS/core/storage.js

export const StorageKeys = {
    SALES: 'pos_sales_history',
    OWNERS: 'pos_owners',
    EMPLOYEES: 'pos_employees',
    COSTS: 'pos_item_costs',
    MENU: 'pos_menu_items',
    ATTENDANCE: 'pos_attendance_records',
    TRASH: 'pos_trash',
    SETTINGS: 'pos_settings'
};

export default {
    /**
     * 讀取資料
     * @param {string} key - StorageKeys
     * @param {any} defaultVal - 若無資料時的預設值
     */
    get(key, defaultVal) {
        try {
            const val = localStorage.getItem(key);
            return val ? JSON.parse(val) : defaultVal;
        } catch (e) {
            console.error(`[Storage] Read Error for ${key}:`, e);
            return defaultVal;
        }
    },
    
    /**
     * 寫入資料 (含錯誤捕獲)
     * @param {string} key 
     * @param {any} val 
     */
    set(key, val) {
        try {
            localStorage.setItem(key, JSON.stringify(val));
        } catch (e) {
            console.error(`[Storage] Write Error for ${key}:`, e);
            alert("⚠️ 系統警示：資料儲存失敗！可能是瀏覽器儲存空間已滿或處於無痕模式。");
        }
    },

    /**
     * 原子更新 (Transaction-like update)
     * 確保讀取最新資料後進行修改，再寫回
     * @param {string} key 
     * @param {function} callback - (currentData) => newData
     * @param {any} defaultVal 
     */
    update(key, callback, defaultVal = []) {
        try {
            const currentData = this.get(key, defaultVal);
            const newData = callback(currentData);
            this.set(key, newData);
            return true;
        } catch (e) {
            console.error(`[Storage] Transaction Error for ${key}:`, e);
            return false;
        }
    }
};