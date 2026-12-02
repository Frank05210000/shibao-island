/* 柴寶島 map — 3D hex map shim (real implementation in js/map3d.js) */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});

  const pending = {
    initArgs: null,
    focusQueue: [],
    refreshCount: 0
  };

  SB.map = {
    _shim: true,
    _pending: pending,
    init(mapWrapEl, hudEl) {
      pending.initArgs = [mapWrapEl, hudEl];
      // 3D 地圖是 ES module：直接雙擊 html（file://）時瀏覽器會擋下，畫面只剩一片海。
      // 幾秒後仍是 shim 就顯示提示，告訴使用者改用本機伺服器或線上版開啟。
      setTimeout(() => {
        if (!SB.map || !SB.map._shim || !mapWrapEl || mapWrapEl.querySelector('.map-fallback')) return;
        const isFile = location.protocol === 'file:';
        const box = document.createElement('div');
        box.className = 'map-fallback';
        box.style.cssText = 'position:absolute;inset:auto 16px 50% 16px;transform:translateY(50%);z-index:5;' +
          'background:#fff;border-radius:16px;padding:16px 18px;box-shadow:0 8px 24px rgba(0,0,0,.18);' +
          'font-size:14px;line-height:1.6;color:#333;text-align:center';
        box.innerHTML = isFile
          ? '<b>3D 地圖需要用網址開啟</b><br>直接雙擊 html 檔時瀏覽器會擋下地圖程式。<br>' +
            '請在專案資料夾執行 <code>python3 serve.py</code>，再開 <code>http://localhost:8791/app</code>'
          : '<b>3D 地圖載入失敗</b><br>請重新整理頁面再試一次。';
        if (getComputedStyle(mapWrapEl).position === 'static') mapWrapEl.style.position = 'relative';
        mapWrapEl.appendChild(box);
      }, 4000);
    },
    focus(id) {
      pending.focusQueue.push(id);
    },
    refresh() {
      pending.refreshCount++;
    }
  };
})();
