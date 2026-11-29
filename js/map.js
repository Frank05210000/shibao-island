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
    },
    focus(id) {
      pending.focusQueue.push(id);
    },
    refresh() {
      pending.refreshCount++;
    }
  };
})();
