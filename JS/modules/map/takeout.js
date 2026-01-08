// JS/modules/map/takeout.js
import state from '../../core/state.js';
import { openOrderingPage } from '../pos/order.js';

export function createTakeoutOrder() {
    // 產生一個虛擬的外帶桌號，例如 'takeout-timestamp'
    const fakeKey = `takeout-${Date.now()}`;
    state.currentKey = fakeKey;
    
    // 直接開啟點餐頁面
    openOrderingPage("外帶單", null);
}