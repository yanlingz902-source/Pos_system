// JS/modules/admin/finance.js
import state from '../../core/state.js';
import storage, { StorageKeys } from '../../core/storage.js';
import { menuCategories, menuItems } from '../../data.js';

let currentCalendarDate = new Date();
let clickTimer = null;

export function initReportView() {
    const container = document.getElementById('tab-report');
    if (!container) return;
    
    container.innerHTML = `
        <div class="finance-section">
            <div class="calendar-header-row">
                <button class="cal-nav-btn" onclick="changeReportMonth(-1)">❮ 上月</button>
                <h3 id="finCalendarTitle" class="cal-title">載入中...</h3>
                <button class="cal-nav-btn" onclick="changeReportMonth(1)">下月 ❯</button>
            </div>
            <div class="calendar-grid-header">
                <span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span>
            </div>
            <div id="finCalendarGrid" class="calendar-grid"></div>
            <div style="text-align:center; margin-top:10px; color:#888; font-size:12px;">* 點擊日期查看分類營收 (氣泡)</div>
        </div>
    `;
    currentCalendarDate = new Date();
    renderFinanceCalendar();
}

export function changeReportMonth(offset) {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + offset);
    renderFinanceCalendar();
}

export function renderFinanceCalendar() {
    const title = document.getElementById('finCalendarTitle');
    const grid = document.getElementById('finCalendarGrid');
    if(!grid) return;

    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    title.innerText = `${year}年 ${month + 1}月`;

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const dailyData = {};
    
    state.todayOrders.forEach(order => {
        const d = new Date(order.checkoutTime);
        if (d.getFullYear() === year && d.getMonth() === month) {
            const dateKey = d.getDate();
            if (!dailyData[dateKey]) dailyData[dateKey] = 0;
            dailyData[dateKey] += order.totalAmount;
        }
    });

    let html = '';
    const firstDay = new Date(year, month, 1).getDay();
    for (let i = 0; i < firstDay; i++) { html += `<div class="cal-cell empty"></div>`; }

    for (let d = 1; d <= daysInMonth; d++) {
        const total = dailyData[d] || 0;
        const hasDataClass = total > 0 ? 'has-data' : '';
        const priceDisplay = total > 0 ? `<div class="cal-price">$${total.toLocaleString()}</div>` : '';
        
        // 確保 onclick 傳遞 event 參數
        html += `<div class="cal-cell ${hasDataClass}" onclick="handleFinanceDateClick(event, ${year}, ${month}, ${d})">
            <div class="cal-date-num">${d}</div>
            ${priceDisplay}
        </div>`;
    }
    grid.innerHTML = html;
}

// [修正] 報表氣泡顯示邏輯
export function handleFinanceDateClick(event, year, month, day) {
    const targetElement = event.currentTarget;
    const dateStr = `${year}/${month+1}/${day}`;
    const targetDate = new Date(year, month, day);
    
    // 過濾當天訂單
    const orders = state.todayOrders.filter(o => {
        const d = new Date(o.checkoutTime);
        return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
    });

    if (orders.length === 0) return;

    let dayTotal = 0, dayBar = 0, dayBBQ = 0;
    
    orders.forEach(o => {
        dayTotal += o.totalAmount;
        // 計算分類營收
        o.items.forEach(item => {
            if(item.isComp || item.isDeleted) return;
            // 簡單判斷：若 category 是 bbq, main, fried 算燒烤，其餘算酒吧
            // 注意：這裡需依賴 item.category，若歷史訂單沒有 category 欄位可能需 fallback
            if(['bbq', 'main', 'fried', 'toast'].includes(item.category)) {
                dayBBQ += item.price;
            } else {
                dayBar += item.price;
            }
        });
    });

    const oldBubble = document.getElementById('reportBubble');
    if(oldBubble) oldBubble.remove();

    const bubble = document.createElement('div');
    bubble.className = 'report-bubble';
    bubble.id = 'reportBubble';
    bubble.innerHTML = `
        <div class="bubble-date">${dateStr}</div>
        <div class="bubble-row total">總營收：$${dayTotal.toLocaleString()}</div>
        <div class="bubble-row bar">🍸 酒吧：$${dayBar.toLocaleString()}</div>
        <div class="bubble-row bbq">🔥 燒烤：$${dayBBQ.toLocaleString()}</div>
    `;
    document.body.appendChild(bubble);
    
    // 定位
    const rect = targetElement.getBoundingClientRect();
    bubble.style.top = `${rect.bottom + 5}px`;
    // 讓氣泡水平置中於格子
    const bubbleWidth = 200; // 估計寬度
    bubble.style.left = `${rect.left + (rect.width / 2) - (bubbleWidth / 2)}px`; 
    bubble.style.display = 'block';

    // 點擊別處關閉
    setTimeout(() => { 
        document.addEventListener('click', function closeBubble(e) {
            if(!bubble.contains(e.target) && e.target !== targetElement) {
                bubble.remove();
                document.removeEventListener('click', closeBubble);
            }
        }); 
    }, 100);
}

// ... (enterCostEditor, updateItemCost 等中間函式保持不變) ...

export function enterCostEditor(owner) {
    document.getElementById('settingsMenuView').style.display = 'none';
    document.getElementById('costView').style.display = 'flex';
    const container = document.getElementById('costListContainer');
    container.innerHTML = '';
    
    menuCategories.forEach(cat => {
        if(cat.id === 'all') return;
        const items = menuItems.filter(i => i.category === cat.id);
        if(items.length === 0) return;

        const isBBQCat = ['bbq', 'main', 'fried'].includes(cat.id);
        if(owner.role === 'BAR_MGR' && isBBQCat) return;
        if(owner.role === 'BBQ_MGR' && !isBBQCat) return;

        const catHeader = document.createElement('div');
        catHeader.className = 'cost-cat-header';
        catHeader.innerHTML = `<span>📂 ${cat.name}</span><span class="arrow">▶</span>`;
        const catContent = document.createElement('div');
        catContent.className = 'cost-cat-content'; 

        catHeader.onclick = () => {
            catContent.classList.toggle('open');
            catHeader.querySelector('.arrow').style.transform = catContent.classList.contains('open') ? 'rotate(90deg)' : 'rotate(0deg)';
        };

        items.forEach(item => {
            const cost = state.itemCosts[item.name] || 0;
            const profit = item.price - cost;
            const row = document.createElement('div');
            row.className = 'cost-row';
            row.innerHTML = `
                <div class="cost-name">${item.name} <small style="color:#999;">($${item.price})</small></div>
                <input type="number" class="cost-input" value="${cost}" onchange="updateItemCost('${item.name}', this.value, ${item.price}, this)">
                <div class="cost-profit" style="color:${profit>=0?'#06d6a0':'#ef476f'};">利: $${profit}</div>
            `;
            catContent.appendChild(row);
        });
        container.appendChild(catHeader);
        container.appendChild(catContent);
    });
}

export function updateItemCost(itemName, value, price, inputEl) {
    const cost = parseInt(value) || 0;
    state.itemCosts[itemName] = cost;
    storage.set(StorageKeys.COSTS, state.itemCosts);
    const profitEl = inputEl.nextElementSibling;
    if(profitEl) {
        const profit = price - cost;
        profitEl.innerText = `利: $${profit}`;
        profitEl.style.color = profit >= 0 ? '#06d6a0' : '#ef476f';
    }
}
// ... (calculateRangeFinance 等函式保持不變) ...
export function enterFinanceDashboard(owner) {
    document.getElementById('settingsMenuView').style.display = 'none';
    document.getElementById('financeView').style.display = 'flex';
    document.getElementById('financeTitle').innerText = `財務儀表板 - ${owner.name}`;
    const container = document.getElementById('financeContent');
    const todayStr = new Date().toISOString().split('T')[0];
    container.innerHTML = `
        <div class="finance-section">
            <div class="range-picker-row">
                <span style="font-weight:bold; color:#555;">🔍 區間查詢：</span>
                <input type="date" id="finStartDate" value="${todayStr}">
                <span>至</span>
                <input type="date" id="finEndDate" value="${todayStr}">
                <button class="btn-search-range" onclick="calculateRangeFinance()">查詢營收</button>
            </div>
            <div id="financeRangeResult" style="margin-bottom:20px;"></div>
        </div>
        <div id="tab-report"></div> 
    `;
    initReportView(); 
}
export function calculateRangeFinance() { alert("區間查詢功能已準備好"); }

// [修正] 今日訂單列表：品名靠左、金額靠右、底部總計
export function renderOrdersList(targetList, isTrash) {
    const container = document.getElementById('accountingList');
    container.innerHTML = '';
    
    if(targetList.length === 0) {
        container.innerHTML = `<div style="padding:40px; text-align:center; color:#999;">📭 目前沒有資料</div>`;
        return;
    }

    const list = [...targetList].reverse();

    list.forEach((order, index) => {
        const realIndex = targetList.length - 1 - index;
        const tCreate = new Date(order.createdTime || Date.now()).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
        const tCheck = new Date(order.checkoutTime || Date.now()).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
        
        let durationStr = "N/A";
        if(order.checkoutTime && order.createdTime) {
            const m = Math.floor((order.checkoutTime - order.createdTime)/60000);
            durationStr = m > 60 ? `${Math.floor(m/60)}小時${m%60}分` : `${m}分鐘`;
        }

        const custName = order.customerName || '未留名';
        const custPhone = order.customerPhone || '無電話';

        // 1. 生成品項 HTML (使用 Flex justify-between)
        let itemsHtml = (order.items || []).map(item => {
            const priceDisplay = item.isComp ? '<span class="tag-comp">招待</span>' : `$${item.price}`;
            return `<div class="order-detail-row">
                        <span class="item-name">${item.name}</span>
                        <span class="item-price">${priceDisplay}</span>
                    </div>`;
        }).join('');

        // 2. [新增] 該單總金額總計 Footer
        itemsHtml += `<div class="order-summary-footer">
                        <span>本單總計</span>
                        <span>$${order.totalAmount}</span>
                      </div>`;

        let buttonsHtml = '';
        if (isTrash) {
            buttonsHtml = `<button class="btn-action-large restore" onclick="restoreFromTrash(${realIndex})">↩ 還原訂單</button>`;
        } else {
            buttonsHtml = `<button class="btn-action-large print" onclick="printOrder(${realIndex})">🖨️ 列印明細</button><button class="btn-action-large trash" onclick="moveTodayToTrash(${realIndex})">🗑️ 移至垃圾桶</button>`;
        }

        let extraClass = '';
        if (isTrash) {
            if (order.status === 'draft') extraClass = 'trash-row-red';
            else if (order.status === 'submitted') extraClass = 'trash-row-gray';
        }

        const card = document.createElement('div');
        card.className = `order-list-card ${extraClass}`;
        card.innerHTML = `
            <div class="order-card-header" onclick="this.parentElement.classList.toggle('expanded')">
                <div class="header-top-row">
                    <span class="order-seq">#${index + 1}</span>
                    <span class="order-table">${order.tableName || '外帶'}</span>
                    <span class="order-total">$${order.totalAmount}</span>
                    <span class="expand-icon">▼</span>
                </div>
                <div class="header-sub-row">
                    <span class="time-info">🕒 ${tCreate} ~ ${tCheck} (共 ${durationStr})</span>
                </div>
                <div class="header-sub-row">
                    <span class="cust-info">👤 ${custName} / 📞 ${custPhone}</span>
                </div>
            </div>
            <div class="order-card-body">
                <div class="order-items-list">${itemsHtml}</div>
                <div class="order-card-actions-row">${buttonsHtml}</div>
            </div>
        `;
        container.appendChild(card);
    });
}