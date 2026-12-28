/* Titles that type themselves, like the name on the home page.
   Used by every project page: put data-type on a title. It types when the page opens, and again when it is clicked. */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function typeTitle(title) {
    if (still) return;
    if (!title._text) {
      /* first time: a box for the letters and the blinking block; screen readers always get the whole title */
      title._text = title.textContent.trim();
      title._letters = document.createElement('span');
      title._block = document.createElement('span');
      title._block.className = 'typeblock';
      title._letters.setAttribute('aria-hidden', 'true');
      title._block.setAttribute('aria-hidden', 'true');
      var whole = document.createElement('span');
      whole.className = 'typewhole';
      whole.textContent = title._text;
      title.textContent = '';
      title.append(whole, title._letters, title._block);
    }
    /* keep the full size while typing, so nothing around the title moves */
    title.style.minWidth = title.style.minHeight = '';
    title._letters.textContent = title._text;
    title._block.hidden = true;
    var size = title.getBoundingClientRect();
    title.style.minWidth = Math.floor(size.width) + 'px';
    title.style.minHeight = size.height + 'px';
    title._block.hidden = false;
    title._letters.textContent = '';

    var run = title._run = (title._run || 0) + 1, count = 0;   /* a new click stops the older run */
    (function step() {
      if (title._run !== run) return;
      if (count < title._text.length) {
        title._letters.textContent = title._text.slice(0, ++count);
        setTimeout(step, 60 + Math.random() * 45);
      } else setTimeout(function () {
        if (title._run !== run) return;
        title._block.hidden = true;
        title.removeAttribute('style');
      }, 700);
    })();
  }
  window.typeTitle = typeTitle;

  /* the bell on the hotel page: give it the class "ring" for a moment */
  function ring(bell) {
    bell.classList.remove('ring');
    void bell.getBoundingClientRect();                          /* lets the animation start again */
    bell.classList.add('ring');
    clearTimeout(bell._stop);
    bell._stop = setTimeout(function () { bell.classList.remove('ring'); }, 1300);
  }

  document.addEventListener('click', function (e) {
    var brand = e.target.closest('[data-brand]'), title = e.target.closest('[data-type]');
    if (brand) { ring(brand.querySelector('svg')); title = brand.querySelector('[data-type]'); }
    if (title) typeTitle(title);
  });
  document.querySelectorAll('[data-type]').forEach(typeTitle);
  document.querySelectorAll('[data-brand] svg').forEach(function (bell) { setTimeout(function () { ring(bell); }, 1500); });
})();
