document.querySelector('[data-load-trailer]').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const frame = document.createElement('iframe');
  frame.title = document.getElementById('trailer-title').textContent + ' · Primal Surge';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.src = 'https://www.youtube-nocookie.com/embed/JwHOAs3MlUg?autoplay=0&playsinline=1&rel=0';
  event.currentTarget.replaceWith(frame);
  frame.focus();
});
