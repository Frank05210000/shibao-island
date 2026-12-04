/* 柴寶島 boot (host-owned) */
(function () {
  'use strict';
  const SB = window.SB;
  const call = (obj, fn, ...a) => { try { return obj && typeof obj[fn] === 'function' ? obj[fn](...a) : undefined; } catch (e) { console.error(e); } };

  SB.app = SB.app || {};

  let currentTab = 'home';
  // 柴寶島（馬拉松主頁）與活動頁都屬於「優惠」底下的活動，不佔導覽列
  const TAB_OWNER = { island: 'offers', event: 'offers' };
  SB.app.currentTab = () => currentTab;

  SB.app.goTab = function (name) {
    if (name === 'more') {
      if (SB.demo && typeof SB.demo.openMenu === 'function') {
        SB.demo.openMenu();
      }
      return;
    }

    if (SB.marathon && typeof SB.marathon.close === 'function') {
      SB.marathon.close();
    }

    currentTab = name;

    // Update tab bar buttons .on and aria-current
    const owner = TAB_OWNER[name] || name;
    SB.$$('#tabbar button').forEach((b) => {
      const match = b.dataset.tab === owner;
      b.classList.toggle('on', match);
      if (match) {
        b.setAttribute('aria-current', 'page');
      } else {
        b.removeAttribute('aria-current');
      }
    });

    const mapWrap = SB.$('#map-wrap');
    const hud = SB.$('#hud');
    const dock = SB.$('#dock');
    const say = SB.$('#sb-say');

    const bkHome = SB.$('#bk-home');
    const bkOffers = SB.$('#bk-offers');
    const bkPay = SB.$('#bk-pay');
    const bkFinance = SB.$('#bk-finance');
    const bkEvent = SB.$('#bk-event');
    const evCta = SB.$('#ev-cta');
    if (bkEvent) bkEvent.hidden = (name !== 'event');
    if (evCta) evCta.hidden = (name !== 'event');

    if (name === 'island') {
      if (bkHome) bkHome.hidden = true;
      if (bkOffers) bkOffers.hidden = true;
      if (bkPay) bkPay.hidden = true;
      if (bkFinance) bkFinance.hidden = true;
      if (SB.homeHub && typeof SB.homeHub.syncVisibility === 'function') {
        SB.homeHub.syncVisibility();
      } else {
        if (mapWrap) mapWrap.style.display = '';
        if (hud) hud.style.display = '';
        if (dock) dock.style.display = '';
        SB.emit('nav', { island: (SB.state && SB.state.current) || 'home' });
      }
    } else {
      // Hide hub, map, hud, dock and mascot speech
      const hubWrap = SB.$('#hub-wrap');
      if (hubWrap) hubWrap.hidden = true;
      if (mapWrap) mapWrap.style.display = 'none';
      if (hud) hud.style.display = 'none';
      if (dock) dock.style.display = 'none';
      if (say) say.classList.remove('on');
      if (SB.homeHub && typeof SB.homeHub.syncVisibility === 'function') SB.homeHub.syncVisibility();

      if (bkHome) bkHome.hidden = (name !== 'home');
      if (bkOffers) bkOffers.hidden = (name !== 'offers');
      if (bkPay) bkPay.hidden = (name !== 'pay');
      if (bkFinance) bkFinance.hidden = (name !== 'finance');

      if (name === 'event') {
        if (SB.campaign) SB.campaign.render();
        if (bkEvent) bkEvent.scrollTop = 0;
      } else if (SB.bank && typeof SB.bank.render === 'function') {
        SB.bank.render(name);
      }
    }
  };

  // e財寶 tab bar click handler
  SB.$$('#tabbar button').forEach((b) => b.addEventListener('click', () => {
    SB.app.goTab(b.dataset.tab);
  }));

  // dev helpers: ?reset=1 clears progress; ?mode=world starts directly in 3D world
  const q = new URLSearchParams(location.search);
  if (q.has('reset')) SB.reset();

  call(SB.map, 'init', SB.$('#map-wrap'), SB.$('#hud'));
  call(SB.learn, 'init', SB.$('#dock'));
  if (SB.bank && typeof SB.bank.init === 'function') SB.bank.init();
  call(SB.homeHub, 'init');
  call(SB.campaign, 'init');

  // 一打開就停在「優惠」頁，活動入口「發薪日儲蓄馬拉松」最先被看到；?tab=home 可指定其他分頁
  SB.app.goTab(q.get('tab') || 'offers');
  if (q.get('view') === 'marathon' && SB.marathon && typeof SB.marathon.open === 'function') {
    SB.marathon.open();
  }

  // Gentle greeting only when in 3D world mode; never block new users with a forced modal wall
  setTimeout(() => {
    if (currentTab === 'island' && SB.homeHub && SB.homeHub.getMode() === 'world') {
      const n = SB.state.profile.name;
      SB.say(`${n ? n + '，' : ''}歡迎來到 3D 柴寶群島！點選任何島嶼開始探索，按左上角「主頁」可回到主頁～`, 'wave');
    }
  }, 450);
})();
