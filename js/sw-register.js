/* 註冊背景程式 sw.js：電腦版開站後在背景把全部素材存到這台電腦，展示時網路卡住也能跑。
 * 手機（掃 QR Code 進來）不預存，避免吃掉流量；但讀過的檔案一樣會存，網路卡住時用得到。
 * 頁面上有 #sw-status 就顯示進度。 */
(function () {
  'use strict';
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  const status = document.getElementById('sw-status');
  const show = (text) => { if (status) { status.textContent = text; status.hidden = false; } };

  navigator.serviceWorker.addEventListener('message', (e) => {
    const m = e.data || {};
    if (m.type !== 'precache') return;
    if (m.done < m.total) show('素材下載中 ' + m.done + ' / ' + m.total);
    else show(m.ok === false ? '部分素材沒存到，重新整理再試' : '✅ 素材已存好，網路卡住也能展示');
  });

  const big = matchMedia('(min-width: 900px)').matches && !(navigator.connection && navigator.connection.saveData);
  const start = () => {
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then((reg) => {
      if (big && reg.active) reg.active.postMessage('precache');
    }).catch(() => {});
  };
  // 等畫面先載完再開始，不跟第一次開頁搶網路
  if (document.readyState === 'complete') setTimeout(start, 1500);
  else window.addEventListener('load', () => setTimeout(start, 1500), { once: true });
})();
