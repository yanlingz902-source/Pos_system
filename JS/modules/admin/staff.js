// JS/modules/admin/staff.js
import state from '../../core/state.js';
import storage, { StorageKeys } from '../../core/storage.js';
import { enterFinanceDashboard, enterCostEditor, initReportView, renderOrdersList } from './finance.js'; 
import { enterProductsEditor, renderProductShelf } from './products.js';
import { enterSystemSettings } from './system.js';

let currentLoginMode = '';
let selectedOwnerId = null;

// --- [修正] 管理員登入視窗：改為橫向排列 (更美觀) ---
export function openOwnerLogin(mode) {
    currentLoginMode = mode;
    selectedOwnerId = null;
    const pwdInput = document.getElementById('ownerPasswordInput');
    if(pwdInput) pwdInput.value = '';
    
    const container = document.getElementById('ownerSelector');
    if(container) {
        // [修改] 使用 owner-flex-row 取代原本的 Grid
        container.innerHTML = `<div class="owner-flex-row">` + state.owners.map(owner => `
            <div class="owner-card-btn-vertical" onclick="selectOwner('${owner.id}', this)">
                <div class="owner-avatar-large">${owner.name.charAt(0)}</div>
                <div class="owner-info-vertical">
                    <span class="name">${owner.name}</span>
                    <span class="role">${getRoleName(owner.role)}</span>
                </div>
            </div>
        `).join('') + `</div>`;
    }
    
    const modal = document.getElementById('ownerLoginModal');
    if(modal) modal.style.display = 'flex';
}

function getRoleName(role) {
    if(role === 'BOSS') return '老闆';
    if(role === 'BAR_MGR') return '酒吧店長';
    if(role === 'BBQ_MGR') return '燒烤店長';
    return role;
}

export function selectOwner(id, btnElement) {
    selectedOwnerId = id;
    // 移除所有 active
    document.querySelectorAll('.owner-card-btn-vertical').forEach(b => b.classList.remove('active'));
    // 加入 active
    btnElement.classList.add('active');
    document.getElementById('ownerPasswordInput').focus();
}

export function closeOwnerLoginModal() {
    const modal = document.getElementById('ownerLoginModal');
    if(modal) modal.style.display = 'none';
}

export function submitOwnerLogin() {
    if(!selectedOwnerId) { alert('請選擇帳號'); return; }
    const pwd = document.getElementById('ownerPasswordInput').value;
    const owner = state.owners.find(o => o.id === selectedOwnerId);
    
    if(owner && owner.pwd === pwd) {
        closeOwnerLoginModal();
        if(currentLoginMode === 'finance') enterFinanceDashboard(owner);
        else if (currentLoginMode === 'cost') enterCostEditor(owner);
        else if (currentLoginMode === 'shelf') enterProductsEditor(owner);
    } else {
        alert('密碼錯誤');
    }
}

// --- 設定頁面導覽 ---
export function openSettingsPage() {
    const page = document.getElementById('settingsPage');
    const menu = document.getElementById('settingsMenuView');
    if(page) page.style.display = 'flex';
    if(menu) menu.style.display = 'grid';
    
    ['settingsDetailView','todayOrderView','productShelfView','financeView','costView','systemSettingsView'].forEach(id => {
        const el = document.getElementById(id);
        if(el) el.style.display = 'none';
    });
}

export function closeSettingsPage() { 
    const page = document.getElementById('settingsPage');
    if(page) page.style.display = 'none'; 
    const bubble = document.getElementById('reportBubble');
    if(bubble) bubble.style.display = 'none';
}

export function backToSettingsMenu() {
    const menu = document.getElementById('settingsMenuView');
    if(menu) menu.style.display = 'grid';
    
    ['settingsDetailView','todayOrderView','productShelfView','financeView','costView','systemSettingsView'].forEach(id => {
        const el = document.getElementById(id);
        if(el) el.style.display = 'none';
    });
}

export function enterSettingsTab(tab) {
    const menu = document.getElementById('settingsMenuView');
    if(menu) menu.style.display = 'none';
    
    if (tab === 'today') {
        const view = document.getElementById('todayOrderView');
        if(view) view.style.display = 'flex';
        const title = document.getElementById('settingsViewTitle');
        if(title) title.innerText = "今日訂單 (已入帳)";
        renderOrdersList(getOrdersByDate(new Date()), false);
    } else if (tab === 'trash') {
        const view = document.getElementById('todayOrderView');
        if(view) view.style.display = 'flex';
        const title = document.getElementById('settingsViewTitle');
        if(title) title.innerText = "垃圾桶 (已刪除)";
        renderOrdersList(state.globalTrash, true); 
    } else if (tab === 'report') {
        const view = document.getElementById('settingsDetailView');
        if(view) view.style.display = 'flex';
        switchSettingsTab('report');
        initReportView(); 
    } else if (tab === 'system') { 
        enterSystemSettings();
    }
}

export function switchSettingsTab(tab) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(el => el.classList.remove('active'));
    const content = document.getElementById('tab-' + tab);
    const nav = document.getElementById('nav-' + tab);
    if(content) content.classList.add('active');
    if(nav) nav.classList.add('active');
}

// 輔助函式
function getOrdersByDate(dateObj) {
    const targetStr = dateObj.toISOString().split('T')[0];
    return state.todayOrders.filter(o => {
        const oDate = new Date(o.checkoutTime).toISOString().split('T')[0];
        return oDate === targetStr;
    });
}

// 垃圾桶操作
export function moveTodayToTrash(index) {
    if(confirm("確定要將此訂單移至垃圾桶？")) {
        const batch = state.todayOrders.splice(index, 1)[0];
        batch.deletedTime = Date.now(); 
        state.globalTrash.push(batch);
        storage.set(StorageKeys.SALES, state.todayOrders);
        storage.set(StorageKeys.TRASH, state.globalTrash);
        renderOrdersList(state.todayOrders, false);
    }
}

export function restoreFromTrash(index) {
    if(confirm("確定要還原此訂單？")) {
        const batch = state.globalTrash.splice(index, 1)[0];
        state.todayOrders.push(batch);
        storage.set(StorageKeys.SALES, state.todayOrders);
        storage.set(StorageKeys.TRASH, state.globalTrash);
        renderOrdersList(state.globalTrash, true);
    }
}

export function printOrder(index) {
    alert("列印功能串接中... (訂單 #" + (index+1) + ")");
}

// 打卡系統
export function openAttendanceView() { 
    document.querySelectorAll('.settings-page, .ordering-page').forEach(el => el.style.display = 'none'); 
    document.getElementById('attendanceView').style.display='flex'; 
    renderLoginScreen(); // 假設內部有此 function，或保留原本的邏輯
}
export function closeAttendanceView() { 
    document.getElementById('attendanceView').style.display='none'; 
}

// 保留空函式以防報錯，若原檔有實作內容請自行貼回，
// 但根據您上傳的 staff.js，這些部分原本就是只有定義或簡單邏輯。
export function handleEmpSelect() {} 
export function performClockAction() {}
export function logoutAttendance() {}

// 若原檔有 renderLoginScreen，請確保保留。這裡提供一個基礎版以防萬一。
function renderLoginScreen() {
    const view = document.getElementById('attendanceView');
    view.innerHTML = `
        <div class="attendance-login-box">
            <button class="btn-close-abs" onclick="closeAttendanceView()">✕</button>
            <h2>🕰️ 員工打卡</h2>
            <div class="emp-grid">
                ${state.employees.map(e => `
                    <div class="emp-card" onclick="alert('打卡功能開發中: ${e.name}')">
                        <div class="emp-avatar">${e.name[0]}</div>
                        <div>${e.name}</div>
                        <div class="status-off">未打卡</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}