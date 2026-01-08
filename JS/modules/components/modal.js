// JS/modules/components/modal.js
export function openModal(modalId) {
    const el = document.getElementById(modalId);
    if(el) {
        el.style.display = 'flex';
        // 點擊遮罩關閉 (通用邏輯)
        el.onclick = (e) => {
            if(e.target === el) closeModal(modalId);
        }
    }
}

export function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if(el) el.style.display = 'none';
}