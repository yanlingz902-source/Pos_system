// JS/modules/map/index.js
import state, { getTableData } from '../../core/state.js';
import { openOrderingPage } from '../pos/order.js'; 
import { getTableName } from '../../core/utils.js';

const bubbleOverlay = document.getElementById('bubbleOverlay');
const bubbleBox = document.getElementById('bubbleBox');

let touchSelectedState = null; 

// --- 點擊桌子事件 ---
export function handleTableClick(event, key, name) {
    event.stopPropagation();

    // 1. 雙擊模式判斷 (保留作為備用方案)
    if (touchSelectedState) {
        if (touchSelectedState.key !== key) {
            moveBatchToTable(touchSelectedState.key, key, touchSelectedState.batchIndex);
            showToast(`已移動至 ${name}`);
            clearTouchSelection();
        } else {
            clearTouchSelection();
        }
        return; 
    }

    state.currentKey = key;
    const data = getTableData(key);
    
    const nameInput = document.getElementById('customerName');
    const phoneInput = document.getElementById('customerPhone');
    if(nameInput) nameInput.value = data.customerName || "";
    if(phoneInput) phoneInput.value = data.customerPhone || "";

    const hasDrafts = Object.keys(data.draftMap).length > 0;
    const isEmpty = data.batches.length === 0 && !hasDrafts;

    if (isEmpty) { 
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
        if (left + 340 > window.innerWidth) left = rect.left - 350;
        if (top + 300 > window.innerHeight) top = window.innerHeight - 320;
        bubbleBox.style.top = `${top}px`;
        bubbleBox.style.left = `${left}px`;
        bubbleOverlay.style.display = 'block';
    }
}

export function openOrderingPageFromBubble() {
    const title = document.getElementById('bubbleTitle').innerText;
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
        if (data.draftMap[index] && data.draftMap[index].length > 0) statusClass = 'has-draft';

        icon.className = `order-icon ${statusClass}`;
        if(index === state.currentPreviewBatchIndex) icon.classList.add('active-preview');
        icon.innerText = orderCounter++; 
        
        // 點擊事件
        icon.onclick = (e) => { 
            e.stopPropagation();
            if (state.currentPreviewBatchIndex === index) {
                openOrderingPage(document.getElementById('bubbleTitle').innerText, index);
            } else {
                previewBatch(index); 
            }
        };

        // 雙擊事件 (備用)
        icon.ondblclick = (e) => {
            e.stopPropagation();
            if(batch.status === 'paid') { alert("已結帳不可搬移"); return; }
            enterTouchMoveMode(state.currentKey, index, icon);
        };
        
        // 電腦版拖曳
        if(batch.status === 'submitted' || batch.status === 'paid' || batch.status === 'draft') {
            icon.draggable = true;
            icon.ondragstart = (e) => dragIcon(e, state.currentKey, index);
            if(batch.status === 'submitted') {
                icon.ondragover = (e) => allowDrop(e);
                icon.ondrop = (e) => dropOnIcon(e, state.currentKey, index);
            }
            
            // [新增] iPad 觸控模擬拖曳 (Touch Drag)
            enableTouchDrag(icon, state.currentKey, index);
        }
        container.appendChild(icon);
    });

    // Draft Icon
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
        container.appendChild(icon);
    }
}

// [核心功能] 啟用 iPad 觸控拖曳 (Touch Drag Polyfill)
function enableTouchDrag(element, originKey, batchIndex) {
    let isDragging = false;
    let clone = null;
    let startX, startY;
    let rect;

    element.addEventListener('touchstart', (e) => {
        // 如果是已結帳，禁止拖曳
        const data = getTableData(originKey);
        if(data.batches[batchIndex] && data.batches[batchIndex].status === 'paid') return;

        isDragging = true;
        rect = element.getBoundingClientRect();
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        
        // 建立分身 (Clone) 跟隨手指
        clone = element.cloneNode(true);
        clone.style.position = 'fixed';
        clone.style.zIndex = '9999';
        clone.style.opacity = '0.8';
        clone.style.pointerEvents = 'none'; // 讓手指能穿透分身偵測到底下的桌子
        clone.style.left = `${rect.left}px`;
        clone.style.top = `${rect.top}px`;
        clone.style.width = `${rect.width}px`;
        clone.style.height = `${rect.height}px`;
        document.body.appendChild(clone);
    }, { passive: false });

    element.addEventListener('touchmove', (e) => {
        if (!isDragging || !clone) return;
        e.preventDefault(); // 防止畫面捲動

        const touch = e.touches[0];
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;

        clone.style.transform = `translate(${dx}px, ${dy}px)`;
        
        // 視覺回饋：偵測底下的桌子
        // 暫時隱藏氣泡以便偵測
        if(bubbleOverlay) bubbleOverlay.style.display = 'none';
    }, { passive: false });

    element.addEventListener('touchend', (e) => {
        if (!isDragging || !clone) return;
        isDragging = false;
        
        // 偵測手指放開位置的元素
        const touch = e.changedTouches[0];
        // 先暫時隱藏 clone 以便 elementFromPoint 能抓到底下的東西
        clone.style.display = 'none'; 
        const targetEl = document.elementFromPoint(touch.clientX, touch.clientY);
        
        // 尋找是否落在桌子或側邊欄按鈕上
        const tableCard = targetEl ? targetEl.closest('.table-card, .bar-table') : null;
        const sideBtn = targetEl ? targetEl.closest('.side-btn') : null;

        if (tableCard) {
            const targetKey = tableCard.id;
            if (targetKey && targetKey !== originKey) {
                moveBatchToTable(originKey, targetKey, batchIndex);
                showToast(`已拖曳至 ${getTableName(targetKey)}`);
            }
        } 
        else if (sideBtn) {
            if (sideBtn.id === 'btn-accounting') dropOnSidebarDirect('accounting', originKey, batchIndex);
            if (sideBtn.id === 'btn-delete') dropOnSidebarDirect('trash', originKey, batchIndex);
        }
        else {
            // 如果沒拖到目標，恢復氣泡顯示
            if(bubbleOverlay) bubbleOverlay.style.display = 'block';
        }

        // 清理
        clone.remove();
        clone = null;
    });
}

// 輔助函式：給 Touch Drag 用的直接呼叫版
function dropOnSidebarDirect(actionType, originKey, batchIndex) {
    // 這裡重用原本 dropOnSidebar 的邏輯，但參數結構稍有不同
    const data = getTableData(originKey);
    const batch = data.batches[batchIndex];

    if (actionType === 'accounting') { 
        if (batch.status === 'paid') {
            if(confirm("確定入帳歸檔？")) {
                localStorage.setItem('pos_sales_history', JSON.stringify(state.todayOrders));
                data.batches.splice(batchIndex, 1);
                if(data.batches.length === 0 && Object.keys(data.draftMap).length === 0) data.startTime = null;
                updateTableIcons(originKey);
                if(bubbleOverlay) bubbleOverlay.style.display = 'none';
            }
        } else {
            alert("請先結帳");
            if(bubbleOverlay) bubbleOverlay.style.display = 'block';
        }
    }
    if (actionType === 'trash') {
        if(confirm(`確定刪除此訂單？`)) {
             // 簡化版刪除邏輯
             const trashRecord = {
                 tableName: getTableName(originKey),
                 totalAmount: 0, // 需補算
                 items: batch.items,
                 status: batch.status,
                 deletedTime: Date.now()
             };
             state.globalTrash.push(trashRecord);
             localStorage.setItem('pos_trash', JSON.stringify(state.globalTrash));
             data.batches.splice(batchIndex, 1);
             if(data.batches.length === 0 && Object.keys(data.draftMap).length === 0) data.startTime = null;
             updateTableIcons(originKey);
             if(bubbleOverlay) bubbleOverlay.style.display = 'none';
        } else {
            if(bubbleOverlay) bubbleOverlay.style.display = 'block';
        }
    }
}

// ... (以下保留原本的 Touch Move (雙擊模式) 相關函式作為備用) ...
function enterTouchMoveMode(key, index, iconElement) {
    touchSelectedState = { key, index, iconElement };
    iconElement.style.border = "3px dashed #ffff00";
    iconElement.style.transform = "scale(1.2)";
    iconElement.style.zIndex = "1000";
    showToast("📍 已選取訂單，請點擊「目標桌子」以移動");
    if(bubbleOverlay) bubbleOverlay.style.display = 'none';
}

function clearTouchSelection() {
    touchSelectedState = null;
    const toast = document.getElementById('pos-toast');
    if(toast) toast.remove();
    updateTableStatusStyle(); 
}

function showToast(msg) {
    const old = document.getElementById('pos-toast');
    if(old) old.remove();
    const div = document.createElement('div');
    div.id = 'pos-toast';
    div.style.cssText = "position:fixed; top:20px; left:50%; transform:translateX(-50%); background:rgba(0,0,0,0.8); color:white; padding:12px 24px; border-radius:30px; z-index:9999; font-weight:bold; font-size:16px; box-shadow: 0 4px 10px rgba(0,0,0,0.3); pointer-events: none;";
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
            if(touchSelectedState) clearTouchSelection();
            updateTableStatusStyle();
        }
    });
}

// --- 電腦版拖曳功能 (HTML5 Drag) ---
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

export function dropOnSidebar(event, actionType) { 
    event.preventDefault();
    if(event.target.classList.contains('side-btn')) {
        event.target.classList.remove('drag-over');
    }

    const type = event.dataTransfer.getData("type");
    const originKey = event.dataTransfer.getData("originKey");
    const batchIndex = parseInt(event.dataTransfer.getData("batchIndex"));
    dropOnSidebarDirect(actionType, originKey, batchIndex); // 重用邏輯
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
            
            icon.onclick = (e) => {
                e.stopPropagation();
                if (state.currentPreviewBatchIndex === index) {
                    openOrderingPage(document.getElementById('bubbleTitle').innerText, index);
                } else {
                    previewBatch(index); 
                }
            };
            
            // [iPad] 雙擊搬移 (備用)
            icon.ondblclick = (e) => {
                e.stopPropagation();
                if(batch.status === 'paid') { alert("已結帳訂單不可搬移"); return; }
                enterTouchMoveMode(key, index, icon);
            };

            // 電腦 Drag 支援 + iPad 模擬 Drag
            if(batch.status === 'submitted' || batch.status === 'paid' || batch.status === 'draft') {
                if(batch.status === 'submitted') hasSubmitted = true;
                if(batch.status === 'paid') hasPaid = true;
                
                // 電腦版 HTML5 Drag
                icon.draggable = true;
                icon.ondragstart = (e) => dragIcon(e, key, index);
                if(batch.status === 'submitted') {
                    icon.ondragover = (e) => allowDrop(e);
                    icon.ondrop = (e) => dropOnIcon(e, key, index);
                }

                // [iPad] 啟用模擬拖曳
                enableTouchDrag(icon, key, index);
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