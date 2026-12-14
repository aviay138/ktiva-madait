(function () {
  var media = window.matchMedia('(max-width: 760px)');
  function init() {
    var bar = document.querySelector('.reader-tools');
    if (!bar) return;
    var observer = new MutationObserver(sync);
    function sync() {
      observer.disconnect();
      ['.sr-dock', '.themebtn', '.totop'].forEach(function (selector) {
        var control = document.querySelector(selector);
        var parent = media.matches ? bar : document.body;
        if (control && control.parentNode !== parent) parent.appendChild(control);
      });
      observer.observe(document.body, {childList:true});
    }
    media.addEventListener('change', sync);
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
