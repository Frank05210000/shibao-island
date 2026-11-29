/* 柴寶島 boot (host-owned) */
(function () {
  'use strict';
  const SB = window.SB;
  const call = (obj, fn, ...a) => { try { return obj && typeof obj[fn] === 'function' ? obj[fn](...a) : undefined; } catch (e) { console.error(e); } };

  // e財寶 tab bar (mock — only 柴寶島 is live)
  SB.$$('#tabbar button').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.tab === 'island') { SB.emit('nav', { island: SB.state.current || 'home' }); return; }
    if (b.dataset.tab === 'more' && SB.demo && SB.demo.openMenu) { SB.demo.openMenu(); return; }
    SB.toast(`「${b.textContent.trim()}」是 e財寶 原有功能（原型示意）`, '📱');
  }));

  // dev helpers: ?reset=1 clears progress; ?demo=1 fills sample progress
  const q = new URLSearchParams(location.search);
  if (q.has('reset')) SB.reset();

  call(SB.map, 'init', SB.$('#map-wrap'), SB.$('#hud'));
  call(SB.learn, 'init', SB.$('#dock'));

  setTimeout(() => {
    if (!SB.state.onboarded) call(SB.learn, 'onboarding');
    else {
      const n = SB.state.profile.name;
      SB.say(`${n ? n + '，' : ''}歡迎回到柴寶島！今天想去哪座島呢？`, 'wave');
    }
  }, 400);
})();
