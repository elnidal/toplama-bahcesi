/* Entry point: Initialize all 2nd-grade math modules and global keyboard routing */
(() => {
  'use strict';

  window.MathCore.init();
  window.AdditionModule.init();
  window.SubtractionModule.init();
  window.CurriculumModules.init();

  window.addEventListener('keydown', (e) => {
    if (window.MathCore.isModalOpen()) return;
    const topic = window.MathCore.getActiveTopic();
    if (topic === 'addition') {
      window.AdditionModule.handleKeydown(e);
    } else if (topic === 'subtraction') {
      window.SubtractionModule.handleKeydown(e);
    }
  });
})();
