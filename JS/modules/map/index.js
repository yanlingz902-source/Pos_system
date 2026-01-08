// JS/modules/map/index.js
import state, { getTableData } from '../../core/state.js';
import { openOrderingPage } from '../pos/order.js'; 
import { getTableName } from '../../core/utils.js';

const bubbleOverlay = document.getElementById('bubbleOverlay');
const bubbleBox = document.getElementById('bubbleBox');

// [新增] 觸控搬移模式的狀態
let touchSelectedState = null; // { key, batchIndex, iconElement }

// --- 點擊桌子事件 ---
export function handleTableClick(event, key, name) {
    event.stopPropagation();

    // 1. 觸控搬移邏輯：如果正處於「搬移模式」，點擊桌子即為「放置」
    if (touchSelectedState) {
        if (touchSelectedState.key !== key) {
            // 執行搬移
            moveBatchToTable(touchSelectedState.key, key, touchSelectedState.batchIndex);
            
            // 提示成功並清除狀態
            showToast(`已移動至 ${name}`);
            clearTouchSelection();
        } else {
            // 點擊原本的桌子 = 取消選取
            clearTouchSelection();
        }
        return; // 結束，不開啟點餐頁
    }

    state.currentKey = key;
    const data = getTableData(key);
    
    const nameInput = document.getElementById('customerName');
    const phoneInput = document.getElementById('customerPhone');
    if(nameInput) nameInput.value = data.customerName || "";
    if(phoneInput) phoneInput.value = data.customerPhone || "";

    // 2. [關鍵修正] 判斷桌況邏輯
    // 只要有 "送出的訂單 (batches)" 或 "草稿 (draftMap裡有東西)"，就必須開氣泡
    const hasBatches = data.batches.length > 0;
    const hasDrafts = data.draftMap && Object.keys(data.draftMap).length > 0;

    // 只有在「完全空白」時，才直接進入點餐頁
    if (!hasBatches && !hasDrafts) { 
        openOrderingPage(name, -1);
    } else { 
        openBubble(event, key, name);
    }
}

export function updateCustomerInfo() {
    const data = getTableData(state.currentKey);
    const nameInput = document.getElementById('customerName');
    const phoneInput = document.getElementById('customerPhone');
    if(nameInput) data.customerName = nameInput.value;
    if(phoneInput) data.customerPhone = phoneInput.value;
}

// --- 氣泡視窗 ---
export function openBubble(event, key, name) {
    state.currentKey = key;
    const data = getTableData(key);
    
    // 預設預覽邏輯：如果有草稿，優先看草稿；否則看第一張單
    if (data.draftMap['-1'] && data.draftMap['-1'].length > 0) {
        state.currentPreviewBatchIndex = -1;
    } else {
        state.currentPreviewBatchIndex = (data.batches.length > 0) ? 0 : -1;
    }

    const titleEl = document.getElementById('bubbleTitle');
    if(titleEl) titleEl.innerText = name;
    
    renderBubbleHeaderIcons(data);
    renderBubbleList(data, state.currentPreviewBatchIndex);

    if(event && bubbleBox && bubbleOverlay) {
        const rect = event.currentTarget.getBoundingClientRect();
        let top = rect.top;
        let left = rect.right + 10;
        
        // 邊界檢查 (防止氣泡超出螢幕)
        if (left + 340 > window.innerWidth) left = rect.left - 350;
        if (top + 300 > window.innerHeight) top = window.innerHeight - 320;
        
        bubbleBox.style.top = `${top}px`;
        bubbleBox.style.left = `${left}px`;
        bubbleOverlay.style.display = 'block';
    }
}

export function openOrderingPageFromBubble() {
    const title = document.getElementById('bubbleTitle').innerText;
    // [修正] 使用當前預覽的 index 進入，避免進入錯誤訂單
    openOrderingPage(title, state.currentPreviewBatchIndex); 
}

function renderBubbleHeaderIcons(data) {
    const container = document.getElementById('bubbleHeaderIcons');
    if(!container) return;
    container.innerHTML = '';
    let orderCounter = 1;

    data.batches.forEach((batch, index) => {
        const icon = document.createElement('div');
        let statusClass = batch.status;
        
        if (data.draftMap[index] && data.draftMap[index].length > 0) {
            statusClass = 'has-draft';
        }

        icon.className = `order-icon ${statusClass}`;
        if(index === state.currentPreviewBatchIndex) icon.classList.add('active-preview');
        icon.innerText = orderCounter++; 
        
        // 單擊：預覽或進入點餐
        icon.onclick = (e) => { 
            e.stopPropagation();
            if (state.currentPreviewBatchIndex === index) {
                openOrderingPage(document.getElementById('bubbleTitle').innerText, index);
            } else {
                previewBatch(index); 
            }
        };

        // [新增] 雙擊：觸發搬移模式 (解決 iPad 無法 Drag 的問題)
        icon.ondblclick = (e) => {
            e.stopPropagation();
            if(batch.status === 'paid') {
                alert("已結帳訂單不可搬移");
                return;
            }
            enterTouchMoveMode(state.currentKey, index, icon);
        };
        
        // 保留原有的 Drag 邏輯 (給電腦版用)
        if(batch.status === 'submitted' || batch.status === 'paid' || batch.status === 'draft') {
            icon.draggable = true;
            icon.ondragstart = (e) => dragIcon(e, state.currentKey, index);
            if(batch.status === 'submitted') {
                icon.ondragover = (e) => allowDrop(e);
                icon.ondrop = (e) => dropOnIcon(e, state.currentKey, index);
            }
        }
        container.appendChild(icon);
    });

    // 處理 Draft Icon (暫存單)
    if (data.draftMap['-1'] && data.draftMap['-1'].length > 0) {
        const icon = document.createElement('div');
        icon.className = 'order-icon draft'; 
        if(state.currentPreviewBatchIndex === -1) icon.classList.add('active-preview');
        icon.innerText = orderCounter; 
        
        icon.onclick = (e) => {
            e.stopPropagation();
            if (state.currentPreviewBatchIndex === -1) {
                openOrderingPage(document.getElementById('bubbleTitle').innerText, -1); 
            } else {
                previewBatch(-1);
            }
        };
        // Draft 暫不支援雙擊搬移
        icon.ondblclick = (e) => {
            e.stopPropagation();
            alert("目前僅支援已送出訂單(灰/藍)進行搬移");
        };
        container.appendChild(icon);
    }
}

// [新增] 進入搬移模式
function enterTouchMoveMode(key, index, iconElement) {
    touchSelectedState = { key, index, iconElement };
    
    // 視覺標記
    iconElement.style.border = "3px dashed #ffff00";
    iconElement.style.transform = "scale(1.2)";
    iconElement.style.zIndex = "1000";

    showToast("📍 已選取訂單，請點擊「目標桌子」以移動");
    
    // 隱藏氣泡，露出地圖
    if(bubbleOverlay) bubbleOverlay.style.display = 'none';
}

// [新增] 清除搬移模式
function clearTouchSelection() {
    touchSelectedState = null;
    const toast = document.getElementById('pos-toast');
    if(toast) toast.remove();
    updateTableStatusStyle(); // 重繪以移除樣式
}

// [新增] 簡易 Toast 提示
function showToast(msg) {
    const old = document.getElementById('pos-toast');
    if(old) old.remove();
    
    const div = document.createElement('div');
    div.id = 'pos-toast';
    div.style.cssText = "position:fixed; top:20px; left:50%; transform:translateX(-50%); background:rgba(0,0,0,0.8); color:white; padding:12px 24px; border-radius:30px; z-index:9999; font-weight:bold; font-size:16px; box-shadow: 0 4px 10px rgba(0,0,0,0.3);";
    div.innerText = msg;
    document.body.appendChild(div);
    setTimeout(() => { if(div) div.remove(); }, 3000);
}

function previewBatch(index) {
    state.currentPreviewBatchIndex = index;
    const data = getTableData(state.currentKey);
    renderBubbleHeaderIcons(data);
    renderBubbleList(data, index);
}

function renderBubbleList(data, filterIndex) {
    const container = document.getElementById('bubbleList');
    if(!container) return;
    container.innerHTML = '';
    
    if (filterIndex === -1) {
        if (data.draftMap['-1']) {
            data.draftMap['-1'].forEach(item => createBubbleRow(container, item, true));
        }
    } 
    else if (filterIndex !== null && data.batches[filterIndex]) {
        const batch = data.batches[filterIndex];
        const isDraftBatch = (batch.status === 'draft');
        batch.items.forEach(item => createBubbleRow(container, item, isDraftBatch));
        if (data.draftMap[filterIndex]) {
            data.draftMap[filterIndex].forEach(item => createBubbleRow(container, item, true));
        }
    }

    if (container.innerHTML === '') {
        container.innerHTML = '<div style="color:#999; text-align:center;">無內容或請選擇訂單</div>';
    }
}

function createBubbleRow(container, item, isNew) {
    const div = document.createElement('div');
    div.className = `bubble-row ${item.type || ''}`;
    if (item.isDeleted) div.classList.add('deleted');
    
    let displayName = item.name;
    let displayPrice = `$${item.price}`;
    
    if (item.isComp) {
        displayName += ' (招待)';
        displayPrice = '$0';
    }
    
    if (isNew) {
        div.style.color = '#ed7d31';
        div.innerHTML = `<span>(未送) ${displayName}</span><span>${displayPrice}</span>`;
    } else {
        const paidMark = item.isPaid ? ' <span style="color:#2196f3; font-size:12px;">(已結)</span>' : '';
        div.innerHTML = `<span>${displayName}${paidMark}</span><span>${displayPrice}</span>`;
    }
    container.appendChild(div);
}

if(bubbleOverlay) {
    bubbleOverlay.addEventListener('click', (e) => {
        if (e.target === bubbleOverlay) {
            bubbleOverlay.style.display = 'none';
            // 如果取消氣泡時正處於搬移模式，也一併取消
            if(touchSelectedState) clearTouchSelection();
            updateTableStatusStyle();
        }
    });
}

// --- 拖曳功能 ---
export function allowDrop(event) { 
    event.preventDefault(); 
    if(event.target.classList.contains('side-btn')) {
        event.target.classList.add('drag-over');
    }
}

document.addEventListener('dragleave', (event) => {
    if(event.target.classList.contains('side-btn')) {
        event.target.classList.remove('drag-over');
    }
});

// [重要] 完整的入帳與刪除邏輯
export function dropOnSidebar(event, actionType) { 
    event.preventDefault();
    if(event.target.classList.contains('side-btn')) {
        event.target.classList.remove('drag-over');
    }

    const type = event.dataTransfer.getData("type");
    const originKey = event.dataTransfer.getData("originKey");
    const batchIndex = parseInt(event.dataTransfer.getData("batchIndex"));
    
    // 入帳功能
    if (actionType === 'accounting') { 
        if (type !== "icon") return;
        const data = getTableData(originKey);
        const batch = data.batches[batchIndex];
        
        if (batch.status === 'paid') {
            if(confirm("確定要將此已結帳訂單歸檔並清除桌位顯示嗎？")) {
                localStorage.setItem('pos_sales_history', JSON.stringify(state.todayOrders));
                data.batches.splice(batchIndex, 1);
                if(data.batches.length === 0 && Object.keys(data.draftMap).length === 0) {
                    data.startTime = null;
                }
                updateTableIcons(originKey);
            }
        } else {
            alert("請先進行「結帳」(變藍色) 後，再拖曳至入帳歸檔。");
        }
        return;
    }

    // 刪除功能
    if (actionType === 'trash') {
        if (type !== "icon") return;
        const data = getTableData(originKey);
        const batch = data.batches[batchIndex];

        if (batch.status === 'draft' || batch.status === 'submitted' || batch.status === 'paid') {
             let msg = `⚠️ 確定要刪除 ${originKey} 的這筆訂單嗎？\n(包含 ${batch.items.length} 個品項)`;
             if(batch.status === 'paid') msg += "\n注意：這是已結帳訂單，通常建議使用「入帳」歸檔。";

             if(confirm(msg)) {
                 let total = 0;
                 batch.items.forEach(i => { if(!i.isDeleted) total += (i.isComp ? 0 : i.price); });

                 const trashRecord = {
                     tableName: getTableName(originKey),
                     customerName: data.customerName || '',
                     customerPhone: data.customerPhone || '',
                     totalAmount: total,
                     items: batch.items,
                     status: batch.status, 
                     createdTime: batch.createdTime || Date.now(),
                     checkoutTime: Date.now(),
                     deletedTime: Date.now()
                 };

                 state.globalTrash.push(trashRecord);
                 localStorage.setItem('pos_trash', JSON.stringify(state.globalTrash));

                 data.batches.splice(batchIndex, 1);
                 if(data.batches.length === 0 && Object.keys(data.draftMap).length === 0) {
                     data.startTime = null;
                 }
                 updateTableIcons(originKey);
                 if(bubbleOverlay) bubbleOverlay.style.display = 'none';
             }
        }
    }
}

export function dragIcon(event, originKey, batchIndex) {
    event.dataTransfer.setData("type", "icon");
    event.dataTransfer.setData("originKey", originKey);
    event.dataTransfer.setData("batchIndex", batchIndex);
}

export function dropOnTable(event, targetKey) {
    event.preventDefault();
    const type = event.dataTransfer.getData("type");
    const originKey = event.dataTransfer.getData("originKey");
    const batchIndex = parseInt(event.dataTransfer.getData("batchIndex"));
    if (type === "icon" && originKey && originKey !== targetKey) {
        moveBatchToTable(originKey, targetKey, batchIndex);
    }
}

export function dropOnIcon(event, targetKey, targetBatchIndex) {
    event.preventDefault();
    event.stopPropagation();
    const type = event.dataTransfer.getData("type");
    const originKey = event.dataTransfer.getData("originKey");
    const sourceBatchIndex = parseInt(event.dataTransfer.getData("batchIndex"));
    if (type === "icon") {
        setTimeout(() => {
            mergeBatches(originKey, targetKey, sourceBatchIndex, targetBatchIndex);
        }, 300); 
    }
}

export function moveBatchToTable(originKey, targetKey, batchIndex) {
    const srcData = getTableData(originKey);
    const destData = getTableData(targetKey);
    const batchToMove = srcData.batches[batchIndex];
    srcData.batches.splice(batchIndex, 1);
    destData.batches.push(batchToMove);
    if(!destData.startTime && srcData.startTime) destData.startTime = srcData.startTime;
    if(srcData.batches.length === 0) srcData.startTime = null;
    updateTableIcons(originKey);
    updateTableIcons(targetKey);
}

function mergeBatches(originKey, targetKey, sourceIndex, targetIndex) {
    if(originKey === targetKey && sourceIndex === targetIndex) return;
    if (!confirm(`確定要將 ${originKey} 的訂單合併到 ${targetKey} 嗎？`)) return;

    const srcData = getTableData(originKey);
    const destData = getTableData(targetKey);
    if(!srcData.batches[sourceIndex] || !destData.batches[targetIndex]) return;
    
    const sourceBatch = srcData.batches[sourceIndex];
    const targetBatch = destData.batches[targetIndex];
    targetBatch.items = targetBatch.items.concat(sourceBatch.items);
    srcData.batches.splice(sourceIndex, 1);
    updateTableIcons(originKey);
    if(originKey !== targetKey) updateTableIcons(targetKey);
    
    if(bubbleOverlay && bubbleOverlay.style.display === 'block') {
        state.currentPreviewBatchIndex = 0; 
        openBubble(null, state.currentKey, document.getElementById('bubbleTitle').innerText);
    }
}

export function updateTableStatusStyle() { 
    if(state.currentKey) updateTableIcons(state.currentKey); 
}

export function updateTableIcons(key) {
    if(!key) return; 
    const data = getTableData(key);
    const tableEl = document.getElementById(key);
    if(!tableEl) return;
    
    let iconContainer = document.getElementById('icons-' + key);
    if(!iconContainer && key.includes('bar-')) {
        iconContainer = document.querySelector(`#${key} .bar-icons`);
    }

    if (iconContainer) {
        iconContainer.innerHTML = '';
        let orderCounter = 1;
        let hasDraft = false;
        let hasSubmitted = false;
        let hasPaid = false;

        data.batches.forEach((batch, index) => {
            const icon = document.createElement('div');
            let statusClass = batch.status;
            if (data.draftMap[index] && data.draftMap[index].length > 0) {
                statusClass = 'has-draft';
                hasDraft = true;
            } else if (batch.status === 'draft') {
                hasDraft = true;
            }

            icon.className = `order-icon ${statusClass}`;
            icon.innerText = orderCounter++; 
            
            // 單擊與雙擊事件綁定 (保持一致性)
            icon.onclick = (e) => {
                e.stopPropagation();
                if (state.currentPreviewBatchIndex === index) {
                    openOrderingPage(document.getElementById('bubbleTitle').innerText, index);
                } else {
                    previewBatch(index); 
                }
            };
            
            // 雙擊搬移
            icon.ondblclick = (e) => {
                e.stopPropagation();
                if(batch.status === 'paid') { alert("已結帳訂單不可搬移"); return; }
                enterTouchMoveMode(key, index, icon);
            };

            // Drag 支援
            if(batch.status === 'submitted' || batch.status === 'paid' || batch.status === 'draft') {
                if(batch.status === 'submitted') hasSubmitted = true;
                if(batch.status === 'paid') hasPaid = true;
                icon.draggable = true;
                icon.ondragstart = (e) => dragIcon(e, key, index);
                if(batch.status === 'submitted') {
                    icon.ondragover = (e) => allowDrop(e);
                    icon.ondrop = (e) => dropOnIcon(e, key, index);
                }
            } 
            iconContainer.appendChild(icon);
        });

        if (data.draftMap['-1'] && data.draftMap['-1'].length > 0) {
            const icon = document.createElement('div');
            icon.className = 'order-icon draft';
            icon.innerText = orderCounter;
            iconContainer.appendChild(icon);
            hasDraft = true;
        }

        tableEl.classList.remove('status-red', 'status-gray', 'status-blue');
        if (hasDraft) tableEl.classList.add('status-red');
        else if (hasSubmitted) tableEl.classList.add('status-gray');
        else if (hasPaid) tableEl.classList.add('status-blue');
    }
}