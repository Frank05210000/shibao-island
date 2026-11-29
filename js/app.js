/* 柴寶島 boot (host-owned) */
(function () {
  'use strict';
  const SB = window.SB;
  const call = (obj, fn, ...a) => { try { return obj && typeof obj[fn] === 'function' ? obj[fn](...a) : undefined; } catch (e) { console.error(e); } };

  SB.app = SB.app || {};

  let currentTab = 'island';

  SB.app.goTab = function (name) {
    if (name === 'more') {
      if (SB.demo && typeof SB.demo.openMenu === 'function') {
        SB.demo.openMenu();
      }
      return;
    }

    currentTab = name;

    // Update tab bar buttons .on and aria-current
    SB.$$('#tabbar button').forEach((b) => {
      const match = b.dataset.tab === name;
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
    const bkFinance = SB.$('#bk-finance');

    if (name === 'island') {
      if (mapWrap) mapWrap.style.display = '';
      if (hud) hud.style.display = '';
      if (dock) dock.style.display = '';
      if (bkHome) bkHome.hidden = true;
      if (bkOffers) bkOffers.hidden = true;
      if (bkFinance) bkFinance.hidden = true;

      SB.emit('nav', { island: (SB.state && SB.state.current) || 'home' });
    } else {
      // Hide map, hud, dock and mascot speech
      if (mapWrap) mapWrap.style.display = 'none';
      if (hud) hud.style.display = 'none';
      if (dock) dock.style.display = 'none';
      if (say) say.classList.remove('on');

      if (bkHome) bkHome.hidden = (name !== 'home');
      if (bkOffers) bkOffers.hidden = (name !== 'offers');
      if (bkFinance) bkFinance.hidden = (name !== 'finance');

      if (SB.bank && typeof SB.bank.render === 'function') {
        SB.bank.render(name);
      }
    }
  };

  // e財寶 tab bar click handler
  SB.$$('#tabbar button').forEach((b) => b.addEventListener('click', () => {
    SB.app.goTab(b.dataset.tab);
  }));

  // dev helpers: ?reset=1 clears progress; ?demo=1 fills sample progress
  const q = new URLSearchParams(location.search);
  if (q.has('reset')) SB.reset();

  call(SB.map, 'init', SB.$('#map-wrap'), SB.$('#hud'));
  call(SB.learn, 'init', SB.$('#dock'));
  if (SB.bank && typeof SB.bank.init === 'function') SB.bank.init();

  if (q.has('tab')) {
    SB.app.goTab(q.get('tab'));
  }

  setTimeout(() => {
    if (currentTab === 'island') {
      if (!SB.state.onboarded) call(SB.learn, 'onboarding');
      else {
        const n = SB.state.profile.name;
        SB.say(`${n ? n + '，' : ''}歡迎回到柴寶島！今天想去哪座島呢？`, 'wave');
      }
    }
  }, 400);
})();
