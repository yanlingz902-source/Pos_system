// JS/modules/pos/checkout.js
import state, { getTableData } from '../../core/state.js';
import { getTableName } from '../../core/utils.js';
import { closeOrderingPage, renderOrderPageList } from './order.js';

const checkoutModal = document.getElementById('checkoutModal');
const checkoutItemsList = document.getElementById('checkoutItemsList');

// --- [核心修改] 滑動結帳 (支援 Mouse + Touch + 視覺回饋) ---
export function initCheckoutSlider() {
    const knob = document.getElementById('checkoutKnob');
    const track = document.querySelector('.checkout-slider-track'); 
    if(!knob || !track) return;
    
    // 移除舊監聽 (Clone Node 技巧)
    const newKnob = knob.cloneNode(true);
    knob.parentNode.replaceChild(newKnob, knob);
    
    // 初始狀態
    newKnob.style.transform = `translateX(0px)`;
    track.style.background = '#ddd'; 
    newKnob.style.backgroundColor = '#ed7d31';

    let isDragging = false;
    let startX = 0;
    const maxDist = 240; // 滑軌最大長度 (可依 CSS調整)

    // 統一取得 X 座標
    const getX = (e) => e.changedTouches ? e.changedTouches[0].clientX : e.clientX;

    // 開始拖曳
    const startDrag = (e) => {
        isDragging = true;
        startX = getX(e);
        newKnob.style.transition = 'none'; // 拖曳時移除延遲，反應更即時
    };

    // 雙擊：開啟進階選項
    newKnob.ondblclick = (e) => { 
        e.stopPropagation(); 
        ensureBatchExistsAndAction('modal'); 
    };

    // 綁定事件 (Mouse + Touch)
    newKnob.addEventListener('mousedown', startDrag);
    newKnob.addEventListener('touchstart', startDrag, { passive: false });

    // 結束拖曳
    const endDrag = () => {
        if (!isDragging) return;
        isDragging = false;
        newKnob.style.transition = 'transform 0.2s, background-color 0.2s'; // 恢復動畫

        // 讀取當前位置
        const currentTransform = newKnob.style.transform;
        const currentX = parseInt(currentTransform.replace('translateX(', '').replace('px)', '')) || 0;

        // 判斷是否超過門檻 (例如 200px)
        if (currentX > 200) { 
            ensureBatchExistsAndAction('direct'); 
        } 
        
        // 回彈歸零
        newKnob.style.transform = `translateX(0px)`;
        track.style.background = '#ddd'; 
        newKnob.style.backgroundColor = '#ed7d31';
    };

    document.addEventListener('mouseup', endDrag);
    document.addEventListener('touchend', endDrag);
    
    // 拖曳過程
    const onMove = (e) => {
        if (!isDragging) return;
        let moveX = getX(e) - startX;
        
        // 邊界限制
        if (moveX < 0) moveX = 0; 
        if (moveX > maxDist) moveX = maxDist; 
        
        // 1. 移動滑塊
        newKnob.style.transform = `translateX(${moveX}px)`;

        // 2. 視覺回饋：計算百分比 (0 ~ 1)
        const percent = moveX / maxDist;
        
        // 背景：隨進度由灰變橘
        track.style.background = `linear-gradient(90deg, rgba(237, 125, 49, 0.4) ${percent * 100}%, #ddd 0%)`;
        
        // 按鈕：快到底時變紅，提示「即將結帳」
        if (percent > 0.8) {
            newKnob.style.backgroundColor = '#d32f2f'; 
        } else {
            newKnob.style.backgroundColor = '#ed7d31';
        }
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('touchmove', (e) => { 
        if(isDragging) e.preventDefault(); // 防止手機畫面跟著捲動
        onMove(e); 
    }, { passive: false });
}

// --- 輔助邏輯 (保持原有功能) ---
function ensureBatchExistsAndAction(actionType) {
    const data = getTableData(state.currentKey);
    // 如果是新單，自動轉為 Submitted Batch
    if (state.editingBatchIndex === -1) {
        const currentDrafts = data.draftMap['-1'] || [];
        if (currentDrafts.length === 0) return;
        
        const newBatch = { 
            time: Date.now(), 
            status: 'submitted', 
            items: currentDrafts.map(item => ({...item, isNew: false, isPaid: false})), 
            createdTime: Date.now() 
        };
        data.batches.push(newBatch);
        if (!data.startTime) data.startTime = Date.now();
        delete data.draftMap['-1'];
        state.editingBatchIndex = data.batches.length - 1;
    }

    if (actionType === 'direct') {
        performDirectCheckout();
    } else {
        openCheckoutModal();
    }
}

function performDirectCheckout() {
    const data = getTableData(state.currentKey);
    const batch = data.batches[state.editingBatchIndex];
    if(!batch) return;

    const unpaidItems = batch.items.filter(item => !item.isDeleted && !item.isPaid);
    
    if (unpaidItems.length === 0) {
        alert("沒有需要結帳的項目！");
        return;
    }

    // 簡單震動回饋 (Android only)
    if(navigator.vibrate) navigator.vibrate(50);

    if(!confirm(`確定要直接全額結帳嗎？\n共 ${unpaidItems.length} 個品項`)) return;

    let total = 0;
    unpaidItems.forEach(item => {
        item.isPaid = true;
        total += item.isComp ? 0 : item.price;
    });

    const record = {
        tableName: getTableName(state.currentKey),
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        items: JSON.parse(JSON.stringify(unpaidItems)),
        totalAmount: total,
        discount: 100,
        allowance: 0,
        createdTime: batch.createdTime,
        checkoutTime: Date.now()
    };
    
    state.todayOrders.push(record);
    state.globalRevenue += total;
    localStorage.setItem('pos_sales_history', JSON.stringify(state.todayOrders));

    batch.status = 'paid';

    alert(`結帳完成！金額：$${total}`);
    closeOrderingPage();
}

export function openCheckoutModal() {
    const data = getTableData(state.currentKey);
    const batch = data.batches[state.editingBatchIndex];
    if(!batch) return;

    checkoutModal.style.display = 'flex';
    state.checkoutSelectedIndices = []; 
    
    const sectionHeader = document.querySelector('.checkout-items-section h4');
    if(sectionHeader && !document.getElementById('btn-select-all')) {
        sectionHeader.innerHTML = '<span>選擇結帳品項 (拆單)</span>';
        sectionHeader.style.display = 'flex';
        sectionHeader.style.justifyContent = 'space-between';
        sectionHeader.style.alignItems = 'center';

        const btnAll = document.createElement('button');
        btnAll.id = 'btn-select-all';
        btnAll.className = 'btn-select-all';
        btnAll.innerText = '全選/取消';
        btnAll.onclick = toggleSelectAll;
        sectionHeader.appendChild(btnAll);
    }

    checkoutItemsList.innerHTML = '';
    batch.items.forEach((item, index) => {
        if (!item.isDeleted && !item.isPaid) {
            const div = document.createElement('div');
            div.className = 'checkout-item-row selected'; 
            div.dataset.index = index; 
            const priceText = item.isComp ? '$0 (招待)' : `$${item.price}`;
            div.innerHTML = `<span>${item.name}</span><span>${priceText}</span>`;
            div.onclick = () => toggleCheckoutItem(div, index);
            checkoutItemsList.appendChild(div);
            state.checkoutSelectedIndices.push(index);
        }
    });
    
    document.getElementById('checkoutDiscount').value = 100;
    document.getElementById('checkoutAllowance').value = 0;
    updateCheckoutTotal();
}

export function closeCheckoutModal() { checkoutModal.style.display = 'none'; }

export function toggleSelectAll() {
    const rows = document.querySelectorAll('.checkout-item-row');
    const allSelected = Array.from(rows).every(r => r.classList.contains('selected'));
    state.checkoutSelectedIndices = []; 

    rows.forEach(row => {
        const index = parseInt(row.dataset.index);
        if (allSelected) {
            row.classList.remove('selected');
        } else {
            row.classList.add('selected');
            state.checkoutSelectedIndices.push(index);
        }
    });
    updateCheckoutTotal();
}

export function toggleCheckoutItem(el, index) {
    if (el.classList.contains('selected')) {
        el.classList.remove('selected');
        state.checkoutSelectedIndices = state.checkoutSelectedIndices.filter(i => i !== index);
    } else {
        el.classList.add('selected');
        state.checkoutSelectedIndices.push(index);
    }
    updateCheckoutTotal();
}

export function updateCheckoutTotal() {
    const data = getTableData(state.currentKey);
    const batch = data.batches[state.editingBatchIndex];
    let subtotal = 0;
    state.checkoutSelectedIndices.forEach(idx => {
        const item = batch.items[idx];
        subtotal += item.isComp ? 0 : item.price;
    });
    
    const discount = parseInt(document.getElementById('checkoutDiscount').value) || 100;
    const allowance = parseInt(document.getElementById('checkoutAllowance').value) || 0;
    
    let final = Math.round(subtotal * (discount / 100)) - allowance;
    if (final < 0) final = 0;
    
    document.getElementById('checkoutSubtotal').innerText = `$${subtotal}`;
    document.getElementById('checkoutFinalTotal').innerText = `$${final}`;
}

export function confirmCheckoutPayment() {
    if (state.checkoutSelectedIndices.length === 0) {
        alert("請至少選擇一個品項"); return;
    }
    
    const data = getTableData(state.currentKey);
    const batch = data.batches[state.editingBatchIndex];
    const discount = parseInt(document.getElementById('checkoutDiscount').value) || 100;
    const allowance = parseInt(document.getElementById('checkoutAllowance').value) || 0;
    const finalAmount = parseInt(document.getElementById('checkoutFinalTotal').innerText.replace('$', ''));
    
    let paidItems = [];
    state.checkoutSelectedIndices.forEach(idx => {
        batch.items[idx].isPaid = true;
        paidItems.push(batch.items[idx]);
    });
    
    const record = {
        tableName: getTableName(state.currentKey),
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        items: JSON.parse(JSON.stringify(paidItems)),
        totalAmount: finalAmount,
        discount: discount,
        allowance: allowance,
        createdTime: batch.createdTime,
        checkoutTime: Date.now()
    };
    state.todayOrders.push(record);
    state.globalRevenue += finalAmount;
    localStorage.setItem('pos_sales_history', JSON.stringify(state.todayOrders));
    
    const allPaid = batch.items.every(i => i.isDeleted || i.isPaid);
    if (allPaid) {
        batch.status = 'paid';
        alert("訂單已結清！");
        closeCheckoutModal();
        closeOrderingPage();
    } else {
        alert("部分結帳完成！");
        closeCheckoutModal();
        renderOrderPageList(); 
    }
}