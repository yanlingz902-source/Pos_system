// JS/core/utils.js
export function getTableName(key) {
    const el = document.getElementById(key);
    if(!el) return key; // 防呆
    
    if(key.includes('bar')) {
        return el.innerText.split(' ')[0]; // 取 "B1"
    }
    // 一般桌子取 .table-label
    const label = el.querySelector('.table-label');
    return label ? label.innerText : key;
}

// 產生簡易 ID
export function generateId() {
    return '_' + Math.random().toString(36).substr(2, 9);
}