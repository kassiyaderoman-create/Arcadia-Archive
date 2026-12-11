const reader = document.querySelector('#journal-reader');
const photo = document.querySelector('#journal-entry-image');
const category = document.querySelector('#journal-entry-category');
const title = document.querySelector('#journal-entry-title');
const note = document.querySelector('#journal-entry-note');
const link = document.querySelector('#journal-entry-link');
const rewind = document.querySelector('#journal-rewind');
const flash = document.querySelector('#journal-flash');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let selectedPhoto;
let rewinding = false;

function openPhoto(entry) {
  selectedPhoto = entry;
  const data = entry.dataset;
  photo.src = data.image;
  photo.alt = data.alt;
  category.textContent = data.category;
  title.textContent = data.title;
  note.textContent = data.note;
  link.textContent = data.action;
  link.href = entry.href;

  // The brief highlight also works when the modal occupies the browser's top layer.
  reader.showModal();
  if (!motion.matches) {
    flash.animate([{opacity: 0}, {opacity: .52, offset: .24}, {opacity: 0}], {duration: 250});
    reader.animate([{filter: 'brightness(1.75)'}, {filter: 'brightness(1)'}], {duration: 260});
  }
}

function rewindPhoto() {
  if (!reader.open || rewinding) return;
  if (motion.matches) {
    reader.close();
    return;
  }

  rewinding = true;
  reader.classList.add('is-rewinding');
  const animation = reader.querySelector('.reader-sheet').getAnimations()[0];
  if (!animation) {
    reader.close();
    return;
  }
  animation.finished.catch(() => {}).then(() => reader.close());
}

document.querySelectorAll('[data-photo]').forEach(entry => {
  entry.setAttribute('aria-haspopup', 'dialog');
  entry.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.altKey || reader.open) return;
    event.preventDefault();
    openPhoto(entry);
  });
});

rewind.addEventListener('click', rewindPhoto);
reader.addEventListener('cancel', event => {
  event.preventDefault();
  rewindPhoto();
});
reader.addEventListener('click', event => {
  if (event.target !== reader) return;
  const { left, right, top, bottom } = reader.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) rewindPhoto();
});
reader.addEventListener('close', () => {
  reader.classList.remove('is-rewinding');
  rewinding = false;
  selectedPhoto?.focus({preventScroll: true});
});
link.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
      event.metaKey || event.shiftKey || event.altKey) return;
  reader.close();
});
