// JS/core/state.js
const state = {
    tablesData: {},
    globalTrash: [],
    globalRevenue: 0,
    todayOrders: JSON.parse(localStorage.getItem('pos_sales_history')) || [],
    
    // 管理員帳號 (Boss/Managers)
    owners: JSON.parse(localStorage.getItem('pos_owners')) || [
        { id: 'boss', name: '景偉', pwd: '0000', role: 'BOSS' },      
        { id: 'bar',  name: '小飛', pwd: '0001', role: 'BAR_MGR' },   
        { id: 'bbq',  name: '威志', pwd: '0002', role: 'BBQ_MGR' }    
    ],
    
    // [新增] 員工資料 (一般員工/工讀生)
    employees: JSON.parse(localStorage.getItem('pos_employees')) || [
        { id: 'e01', name: '工讀生A', password: '123', status: 'OFF_DUTY' },
        { id: 'e02', name: '工讀生B', password: '123', status: 'OFF_DUTY' }
    ],

    // [新增] 打卡紀錄
    attendanceRecords: JSON.parse(localStorage.getItem('pos_attendance_records')) || [],
    currentEmployee: null, // 當前操作打卡的員工
    clockTimer: null,

    // [新增] 訂位與外帶資料 (Phase 3 準備)
    reservations: JSON.parse(localStorage.getItem('pos_reservations')) || [],
    takeoutOrders: [], // 執行中的外帶單 (類似 tablesData 但不綁桌號)

    // 商品成本資料
    itemCosts: JSON.parse(localStorage.getItem('pos_item_costs')) || {},

    // UI 狀態 (Runtime Only)
    currentKey: '',
    editingBatchIndex: null,
    timerInterval: null,
    currentPreviewBatchIndex: null,
    orderViewMode: 'list', 
    pendingItem: null,
    currentOptions: {},
    checkoutSelectedIndices: [],
    actionTarget: { listType: null, index: null }
};

if (state.todayOrders.length > 0) {
    state.globalRevenue = state.todayOrders.reduce((acc, order) => acc + order.totalAmount, 0);
}

export default state;

export function getTableData(key) {
    if (!state.tablesData[key]) {
        state.tablesData[key] = { 
            batches: [], 
            draftMap: {}, 
            startTime: null,
            customerName: "",
            customerPhone: ""
        };
    }
    return state.tablesData[key];
}