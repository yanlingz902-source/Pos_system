// JS/modules/admin/system.js
import state from '../../core/state.js';
import storage, { StorageKeys } from '../../core/storage.js';

export function enterSystemSettings() {
    document.getElementById('systemSettingsView').style.display = 'flex';
    renderSystemSettings();
}

function renderSystemSettings() {
    // 渲染修改密碼介面
}

export function changeOwnerPassword(ownerId, newPwd) {
    // 更新密碼並存入 storage
    const owner = state.owners.find(o => o.id === ownerId);
    if(owner) {
        owner.pwd = newPwd;
        storage.set(StorageKeys.OWNERS, state.owners);
    }
}