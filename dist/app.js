const header = document.querySelector('#header');
const progress = document.querySelector('.reading-progress');
const hero = document.querySelector('.masthead, .game-hero');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let scrollQueued = false;

function renderScroll() {
  const scrollable = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${scrollable ? Math.max(0, Math.min(1, scrollY / scrollable)) : 0})`;
  header.classList.toggle('scrolled', scrollY > 32);
  if (hero && !reducedMotion.matches && scrollY <= hero.offsetHeight + innerHeight) {
    hero.style.setProperty('--hero-scroll', `${Math.min(scrollY * .18, 130)}px`);
  }
  scrollQueued = false;
}

function queueScroll() {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(renderScroll);
}

window.addEventListener('scroll', queueScroll, { passive: true });
window.addEventListener('resize', queueScroll);
document.addEventListener('toggle', queueScroll, true);
renderScroll();

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  document.documentElement.classList.add('has-motion');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add('visible');
      observer.unobserve(target);
    });
  }, { threshold: .11 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
}
reducedMotion.addEventListener('change', event => {
  if (event.matches) document.documentElement.classList.remove('has-motion');
});

const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');

function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Menyuni yopish' : 'Menyuni ochish');
}

menu.addEventListener('click', () => showMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('pointerdown', event => {
  if (nav.classList.contains('open') && !nav.contains(event.target) && !menu.contains(event.target)) showMenu(false);
});
matchMedia('(max-width: 740px)').addEventListener('change', event => {
  if (!event.matches) showMenu(false);
});
nav.addEventListener('click' , event => {
  if (event.target.closest('a')) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});

const slider = document.querySelector('[data-slider]');
if (slider) {
  const slides = [...slider.querySelectorAll('[data-slide]')];
  const controls = [...slider.querySelectorAll('[data-slide-to]')];
  function showSlide(selected) {
    slides.forEach((slide, index) => {
      const active = index === selected;
      slide.classList.toggle('active', active);
      slide.inert = !active;
      slide.setAttribute('aria-hidden', String(!active));
      controls[index].setAttribute('aria-pressed', String(active));
    });
    const tint = slides[selected].style.getPropertyValue('--slide-tint');
    slider.style.setProperty('--accent', tint);
  }
  controls.forEach((button, index) => {
    button.addEventListener('click', () => showSlide(index));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + controls.length) % controls.length;
      showSlide(next);
      controls[next].focus();
    });
  });
}

const gameFilters = [...document.querySelectorAll('[data-filter]')];
const gameCards = [...document.querySelectorAll('.games-grid [data-category]')];
gameFilters.forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.filter;
  gameFilters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  gameCards.forEach(card => { card.hidden = filter !== 'all' && filter !== card.dataset.category; });
  queueScroll();
}));

const panel = document.querySelector('#radio');
const radioToggle = document.querySelector('[data-player-toggle]');
const audio = document.querySelector('#music');
const playButton = document.querySelector('#play-track');
const volume = document.querySelector('#volume');
const status = document.querySelector('#player-status');
const trackTitle = document.querySelector('#track-title');
const trackArtist = document.querySelector('#track-artist');

const defaultStatus = 'Rasmiy audio parchalar navbat bilan ijro etiladi.';
const stateKey = 'arcadia-radio-v2';
let catalogPromise;
let catalog = [];
let queue = [];
let current = 0;
let queueGroup = 'all';
let requestId = 0;
let spotifyDialog = null;
let resumeAfterVideo = false;
let state = {};
try { state = JSON.parse(sessionStorage.getItem(stateKey)) || {}; } catch {}

function loadCatalog() {
  catalogPromise ??= fetch('/music.json').then(response => {
    if (!response.ok) throw new Error('music catalog');
    return response.json();
  }).then(data => {
    catalog = data;
    return data;
  }).catch(error => {
    catalogPromise = undefined;
    throw error;
  });
  return catalogPromise;
}

function saveRadio() {
  try {
    sessionStorage.setItem(stateKey, JSON.stringify({
      group: queueGroup, track: queue[current]?.key, time: audio.currentTime,
      playing: !audio.paused, volume: volume.value, open: !panel.hidden
    }));
  } catch {}
}

function togglePanel(open) {
  panel.hidden = !open;
  radioToggle.setAttribute('aria-expanded', String(open));
  if (queue.length) saveRadio();
}

function setPlaybackLabel() {
  const playing = !audio.paused;
  document.body.classList.toggle('is-playing', playing);
  const active = queue[current]?.key;
  const playingGroup = playing ? active?.split(':')[0] ?? '' : '';
  document.body.dataset.playingGroup = playingGroup;
  document.querySelectorAll('[data-record-player]').forEach(record => {
    record.classList.toggle('record-spinning', record.dataset.recordPlayer === playingGroup);
  });
  playButton.setAttribute('aria-label', playing ? 'Pauza' : 'Ijro etish');
  playButton.textContent = playing ? 'Ⅱ' : '▶';
  document.querySelectorAll('[data-track]').forEach(button => {
    button.closest('li').classList.toggle('is-current', button.dataset.track === active);
  });
}

function setQueue(group = 'all', selected) {
  queueGroup = group;
  queue = catalog.flatMap(collection => {
    if (group !== 'all' && collection.id !== group) return [];
    return collection.tracks.map((track, index) => ({ ...track, key: `${collection.id}:${index}` }))
      .filter(track => track.preview);
  });
  current = Math.max(0, queue.findIndex(track => track.key === selected));
}

async function playAt(index, { start = true, offset = 0 } = {}) {
  if (!queue.length) return;
  const playRequest = ++requestId;
  current = (index + queue.length) % queue.length;
  const track = queue[current];
  trackTitle.textContent = track.title;
  trackArtist.textContent = track.artist;
  status.textContent = defaultStatus;
  if (audio.getAttribute('src') !== track.preview) audio.src = track.preview;
  if (offset > 0) audio.currentTime = offset;
  setPlaybackLabel();
  if (!start) return;
  try {
    await audio.play();
  } catch (error) {
    if (playRequest !== requestId) return;
    if (error.name === 'NotAllowedError') {
      status.textContent = 'Musiqani davom ettirish uchun ijro tugmasini bosing.';
    } else if (error.name !== 'AbortError') {
      status.textContent = 'Bu parcha yuklanmadi. Keyingi trekni tanlashingiz mumkin.';
    }
  }
  if (playRequest === requestId) {
    setPlaybackLabel();
    saveRadio();
  }
}

function setVolume(value) {
  volume.value = value;
  audio.volume = Number(volume.value) / 100;
}

const requestedMusicGroup = new URLSearchParams(location.search).get('game');
setVolume(state.volume ?? 32);
audio.addEventListener('playing', setPlaybackLabel);
audio.addEventListener('pause', () => {
  setPlaybackLabel();
  saveRadio();
});
audio.addEventListener('ended', () => { void playAt(current + 1); });
volume.addEventListener('input', () => {
  setVolume(volume.value);
  if (queue.length) saveRadio();
});
window.addEventListener('pagehide', () => {
  if (queue.length) saveRadio();
});

async function prepareRadio() {
  try {
    await loadCatalog();
    if (queue.length) return true;
    const hasSelectedGroup = catalog.some(group => group.id === state.group);
    setQueue(hasSelectedGroup ? state.group : 'all', state.track);
    await playAt(current, {start:false, offset:state.time || 0});
    return true;
  } catch {
    status.textContent = 'Treklar yuklanmadi. Yana bir bor urinib ko‘ring.';
    return false;
  }
}

if (state.open || state.playing) {
  togglePanel(Boolean(state.open));
  void prepareRadio().then(loaded => {
    if (loaded && state.playing) void playAt(current, {offset:state.time || 0});
  });
}

radioToggle.addEventListener('click', () => {
  const open = panel.hidden;
  togglePanel(open);
  if (open) void prepareRadio();
});
panel.querySelector('.close-radio').addEventListener('click', () => {
  togglePanel(false);
  radioToggle.focus();
});
playButton.addEventListener('click', async () => {
  if (!audio.paused) {
    ++requestId;
    audio.pause();
  } else if (await prepareRadio()) {
    void playAt(current);
  }
});
document.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', async () => {
  if (await prepareRadio()) void playAt(current + Number(button.dataset.step));
}));

document.querySelectorAll('[data-play-group]').forEach(button => button.addEventListener('click', async () => {
  const group = button.dataset.playGroup;
  togglePanel(true);
  if (!await prepareRadio()) return;
  if (queueGroup !== group) setQueue(group);
  void playAt(current);
}));

const search = document.querySelector('#track-search');
if (search) {
  const buttons = [...document.querySelectorAll('[data-music-filter]')];
  const groups = [...document.querySelectorAll('[data-music-group]')];
  const results = document.querySelector('#track-results');
  let filter = buttons.some(button => button.dataset.musicFilter === requestedMusicGroup) ? requestedMusicGroup : 'all';

  function filterTracks() {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.musicFilter === filter)));
    groups.forEach(group => {
      let count = 0;
      group.querySelectorAll('[data-track-row]').forEach(row => {
        row.hidden = !row.dataset.search.includes(query);
        if (!row.hidden) count++;
      });
      group.hidden = (filter !== 'all' && filter !== group.dataset.musicGroup) || count === 0;
      if (!group.hidden) visible += count;
    });
    results.textContent = visible ? `${visible} ta trek` : 'Mos trek topilmadi.';
    queueScroll();
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.musicFilter;
    filterTracks();
  }));
  search.addEventListener('input', filterTracks);
  filterTracks();

  document.querySelector('[data-start-radio]').addEventListener('click', async () => {
    togglePanel(true);
    if (!await prepareRadio()) return;
    setQueue(filter);
    void playAt(current);
  });
  document.querySelectorAll('[data-track]').forEach(button => button.addEventListener('click', async () => {
    togglePanel(true);
    if (!await prepareRadio()) return;
    setQueue(button.dataset.track.split(':')[0], button.dataset.track);
    void playAt(current);
  }));

  spotifyDialog = document.querySelector('#spotify-player');
  const spotifyEmbed = document.querySelector('#spotify-frame');
  document.querySelectorAll('[data-spotify]').forEach(button => button.addEventListener('click', () => {
    audio.pause();
    const iframe = document.createElement('iframe');
    iframe.src = `https://open.spotify.com/embed/${button.dataset.spotify}`;
    iframe.title = button.getAttribute('aria-label');
    iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    spotifyEmbed.replaceChildren(iframe);
    spotifyDialog.showModal();
  }));
  spotifyDialog.addEventListener('close', () => spotifyEmbed.replaceChildren());
}

const trailer = document.querySelector('#trailer');
const video = document.querySelector('#video');
const trailerLink = document.querySelector('#trailer-link');
const lightbox = document.querySelector('#lightbox');
const largeImage = document.querySelector('#large-image');
const caption = document.querySelector('#caption');
const count = document.querySelector('#count');
let shots = [];
let shotIndex = 0;

document.querySelectorAll('[data-trailer]').forEach(button => button.addEventListener('click', () => {
  resumeAfterVideo = !audio.paused;
  audio.pause();
  const localSource = button.dataset.localVideo;
  const player = document.createElement(localSource ? 'video' : 'iframe');
  if (localSource) {
    player.src = localSource;
    player.controls = true;
    player.playsInline = true;
    player.poster = '/assets/scene-01.webp';
    player.setAttribute('aria-label', 'Life is Strange rasmiy treyleri');
  } else {
    player.src = `https://www.youtube-nocookie.com/embed/${button.dataset.trailer}?autoplay=1`;
    player.title = 'Life is Strange rasmiy treyleri';
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
  }
  trailerLink.href = `https://www.youtube.com/watch?v=${button.dataset.trailer}`;
  video.replaceChildren(player);
  trailer.showModal();
  if (localSource) void player.play().catch(() => {});
}));

trailer.addEventListener('close', () => {
  video.replaceChildren();
  if (resumeAfterVideo) void playAt(current);
  resumeAfterVideo = false;
});

function showShot(index) {
  shotIndex = (index + shots.length) % shots.length;
  const shot = shots[shotIndex];
  const image = shot.querySelector('img');
  largeImage.src = image.src;
  largeImage.alt = image.alt;
  caption.textContent = shot.querySelector('span').textContent;
  count.textContent = `${shotIndex + 1} / ${shots.length}`;
  document.querySelector('#previous').disabled = shots.length < 2;
  document.querySelector('#next').disabled = shots.length < 2;
}

document.querySelectorAll('[data-gallery-set]').forEach(set => {
  const frames = [...set.querySelectorAll('[data-gallery]')];
  frames.forEach((frame, index) => frame.addEventListener('click', () => {
    shots = frames;
    showShot(index);
    lightbox.showModal();
  }));
});
document.querySelector('#previous').addEventListener('click', () => showShot(shotIndex - 1));
document.querySelector('#next').addEventListener('click', () => showShot(shotIndex + 1));
let touchOrigin;
largeImage.addEventListener('touchstart', event => {
  const {clientX, clientY} = event.changedTouches[0];
  touchOrigin = {clientX, clientY};
}, {passive:true});
largeImage.addEventListener('touchend', event => {
  if (!touchOrigin) return;
  const touch = event.changedTouches[0];
  const x = touch.clientX - touchOrigin.clientX;
  const y = touch.clientY - touchOrigin.clientY;
  touchOrigin = null;
  if (Math.abs(x) > 42 && Math.abs(x) > Math.abs(y) * 1.4) showShot(shotIndex + (x < 0 ? 1 : -1));
}, {passive:true});
lightbox.addEventListener('keydown' , event => {
  if (event.key === 'ArrowLeft') showShot(shotIndex - 1);
  if (event.key === 'ArrowRight') showShot(shotIndex + 1);
});
document.querySelectorAll('[data-close]').forEach(button => {
  button.addEventListener('click', () => button.closest('dialog').close());
});
[trailer, lightbox, spotifyDialog].filter(Boolean).forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});

const editableCopy = [...document.querySelectorAll('[data-site-copy], [data-game-tagline]')];
if (editableCopy.length) {
  fetch('/api/site-content').then(response => response.ok ? response.json() : {}).then(copy => {
    editableCopy.forEach(element => {
      const value = element.dataset.siteCopy
        ? copy[element.dataset.siteCopy]
        : copy.gameTaglines?.[element.dataset.gameTagline];
      if (typeof value === 'string' && value) element.textContent = value;
    });
  }).catch(() => {});
}
