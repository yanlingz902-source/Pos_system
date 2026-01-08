// JS/main.js

// 1. Map Modules
import * as mapModule from './modules/map/index.js';
import * as reservationModule from './modules/map/reservation.js';
import * as takeoutModule from './modules/map/takeout.js';

// 2. POS Modules
import * as orderModule from './modules/pos/order.js';
import * as checkoutModule from './modules/pos/checkout.js';

// 3. Admin Modules
import * as financeModule from './modules/admin/finance.js'; 
import * as staffModule from './modules/admin/staff.js';     
import * as systemModule from './modules/admin/system.js';   
import * as productsModule from './modules/admin/products.js'; 

// 4. Components
import * as modalModule from './modules/components/modal.js';

console.log("POS System Initialized (Refactored Version)");

// --- [優化] 公開 API 映射表 ---
// 這裡定義所有 HTML onclick 需要呼叫的函式
const AppExports = {
    // Map Area
    handleTableClick: mapModule.handleTableClick,
    updateCustomerInfo: mapModule.updateCustomerInfo,
    openOrderingPageFromBubble: mapModule.openOrderingPageFromBubble,
    allowDrop: mapModule.allowDrop,
    dropOnSidebar: mapModule.dropOnSidebar,
    dropOnTable: mapModule.dropOnTable,
    updateTableStatusStyle: mapModule.updateTableStatusStyle,

    // Reservation & Takeout
    openReservationModal: reservationModule.openReservationModal,
    createTakeoutOrder: takeoutModule.createTakeoutOrder,

    // Order Page
    closeOrderingPage: orderModule.closeOrderingPage,
    toggleOrderView: orderModule.toggleOrderView,
    submitOrder: orderModule.submitOrder,
    addItem: orderModule.addItem,
    performInlineAction: orderModule.performInlineAction,
    closeOptionModal: orderModule.closeOptionModal,
    confirmOption: orderModule.confirmOption,
    closeItemActionModal: orderModule.closeItemActionModal,
    confirmItemAction: orderModule.confirmItemAction,

    // Checkout
    openCheckoutModal: checkoutModule.openCheckoutModal, 
    closeCheckoutModal: checkoutModule.closeCheckoutModal,
    updateCheckoutTotal: checkoutModule.updateCheckoutTotal,
    confirmCheckoutPayment: checkoutModule.confirmCheckoutPayment,
    toggleSelectAll: checkoutModule.toggleSelectAll,
    toggleCheckoutItem: checkoutModule.toggleCheckoutItem,

    // Admin - Navigation
    openSettingsPage: staffModule.openSettingsPage,
    closeSettingsPage: staffModule.closeSettingsPage,
    backToSettingsMenu: staffModule.backToSettingsMenu,
    enterSettingsTab: staffModule.enterSettingsTab,
    switchSettingsTab: staffModule.switchSettingsTab,

    // Admin - Functions
    printOrder: staffModule.printOrder,
    moveTodayToTrash: staffModule.moveTodayToTrash,
    restoreFromTrash: staffModule.restoreFromTrash,
    openOwnerLogin: staffModule.openOwnerLogin,
    closeOwnerLoginModal: staffModule.closeOwnerLoginModal,
    selectOwner: staffModule.selectOwner,
    submitOwnerLogin: staffModule.submitOwnerLogin,
    changeOwnerPassword: systemModule.changeOwnerPassword,

    // Finance & Products
    changeReportMonth: financeModule.changeReportMonth,
    handleDateClick: financeModule.handleDateClick,
    handleFinanceDateClick: financeModule.handleFinanceDateClick,
    updateItemCost: financeModule.updateItemCost,
    calculateRangeFinance: financeModule.calculateRangeFinance,
    renderProductShelf: productsModule.renderProductShelf,
    toggleProductStatus: productsModule.toggleProductStatus,

    // Attendance
    openAttendanceView: staffModule.openAttendanceView,
    closeAttendanceView: staffModule.closeAttendanceView,
    handleEmpSelect: staffModule.handleEmpSelect,
    performClockAction: staffModule.performClockAction,
    logoutAttendance: staffModule.logoutAttendance,

    // Components
    closeModal: modalModule.closeModal
};

// --- [優化] 批次掛載到 Window ---
Object.keys(AppExports).forEach(key => {
    window[key] = AppExports[key];
});

// --- [優化] 防止 iOS Safari 雙擊縮放與過度捲動 ---
document.addEventListener('touchmove', function(event) {
    // 檢查是否在可捲動的區域內 (如菜單列表、報表內容)
    const isScrollable = event.target.closest('.order-items-container, .products-grid, .settings-content, .bubble-body, .checkout-items-section');
    
    // 如果不是在可捲動區域，且嘗試縮放，則阻止預設行為
    if (!isScrollable && event.scale !== 1) {
        event.preventDefault(); 
    }
}, { passive: false });