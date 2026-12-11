import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gameExperience, recordShelf } from './experiences.mjs';
import { backtalkScene, episodeArchive, locationBoard } from './scene-archive.mjs';
import { defaultCopy } from './site-copy.mjs';

const games = JSON.parse(await readFile(new URL('./content/games.json', import.meta.url), 'utf8'));
const music = JSON.parse(await readFile(new URL('./content/music.json', import.meta.url), 'utf8'));
const dist = new URL('./dist/', import.meta.url);
const path = game => `/games/${game.id}.html`;
const asset = name => `/assets/archive/${name}.webp`;
const byId = id => games.find(game => game.id === id);
const esc = value => String(value).replace(/[&<>"']/g, symbol => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[symbol]);
const prose = paragraphs => paragraphs.map(text => `<p>${esc(text)}</p>`).join('');
const external = 'target="_blank" rel="noopener noreferrer"';
const trailerIds = {
  original: '-3YRo48r9ho', before: 'Dkqli_hi-2U', farewell: 'e514dSL6hRw',
  captain: 'NHu-MivPC4c', lis2: '1xYpXzqmk8Y', true: 'nTI0mxyfOyk', wavelengths: 'ylngoJCD25U',
  remastered: 'jY5neHkqT_Y', double: 'b9Qcyqbf1L8', reunion: 'XYeLYB4xANM'
};

const portraits = [
  ['max', 'Max Caulfield', 'Blackwell fotografi', 'Yotoqxonasidagi suratlar ortida Max o‘zini ancha erkin his qiladi. Arcadia Bayda vaqtni ortga qaytarish qobiliyati uning do‘stlari uchun qarorlar qabul qilishiga ta’sir qiladi.', 'life-is-strange'],
  ['chloe', 'Chloe Price', 'Arcadia Bayda ulg‘aygan', 'Chloe bolalikdagi dugonasi Max bilan qayta uchrashadi. U Rachelning qayerdaligini bilish uchun Max bilan Arcadia Bayni kezib chiqadi.', 'before-the-storm'],
  ['rachel', 'Rachel Amber', 'Blackwell teatri', 'Chloe bilan tanishganida Rachel Blackwell sahnasida o‘z o‘rnini topgan edi. Uning oilaviy savollari Before the Storm markazida, yo‘qolishi esa asl o‘yin tergovida turadi.', 'before-the-storm'],
  ['kate', 'Kate Marsh', 'Blackwell talabasi', 'Max Kate’ni Blackwelldagi fotografiya sinfidan taniydi. Boshqa talabalar orasida mish-mishlar tarqalganda, Maxning tinglashi va yordam berishga urinishi ularning munosabatida muhim o‘rin tutadi.', 'life-is-strange']
];

const scenes = {
  original: ['Max va Chloe', 'Blackwell fotografiya xonasi', 'Maxning foto devori', 'Mashinalar qabristoni', 'Arcadia Bay uzra bo‘ron'],
  before: ['Rachel va Chloe', 'Blackwell sahnasi', 'Rachel poezdda', 'Sahna ortidagi jamoa', 'Blackwell kiyinish xonasi'],
  farewell: ['Yosh Max va Chloe Price oilasining uyida'],
  captain: ['Chris Captain Spirit qiyofasida', 'Eriksen oilasining uyi', 'Qorli hovli', 'Chris va Charles', 'Chrisning xonasi'],
  lis2: ['Sean va Daniel qorli yo‘lda', 'O‘rmondagi lager', 'Daniel kuchini sinab ko‘radi', 'Lagerdagi musiqa', 'Daniel qishki manzarada'],
  true: ['Alex Chen', 'Alex va Gabe', 'Hislarni aks ettiruvchi aura', 'Steph Gingrich', 'Gabe Chen'],
  wavelengths: ['Wavelengths muqovasi', 'Steph Haven Springsda'],
  remastered: ['Max va Chloe quyosh botishida', 'Chloe Price', 'Max Blackwellda', 'Max va Chloe yaqindan', 'Chloe Arcadia Bayda'],
  double: ['Max parallel vaqt chizig‘ida', 'Qishki Caledon kampusi', 'Max, Moses va Safi', 'Snapping Turtle bari', 'Caledondagi mushuk'],
  reunion: ['Max va Chloe Caledonda', 'Max vaqtni qaytaradi', 'Chloe tunda', 'Kampus yo‘lagi', 'Chloe suhbat paytida']
};

function image(name, alt, extra = '') {
  return `<img src="${asset(name)}" alt="${esc(alt)}" ${extra}>`;
}

function layout({ title, description, body, selected = 'home', color = '#f5c88d', preload, className = '', journal = false, experience = false, sceneArchive = false }) {
  const nav = [
    ['archive', '/#archive', 'O‘yinlar'], ['characters', '/#characters', 'Personajlar'],
    ['media', '/#media', 'Media'], ['music', '/soundtrack.html', 'Saundtrek']
  ];
  return `<!doctype html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#16151b">
<title>${esc(title)} · Arcadia Archive</title>
${preload ? `<link rel="preload" as="image" href="${preload}">` : ''}
<link rel="stylesheet" href="/fonts.css">
<link rel="stylesheet" href="/style.css">
${journal ? '<link rel="stylesheet" href="/journal.css">\n' : ''}${className.includes('journal-home') ? '<script type="module" src="/journal.js"></script>\n' : ''}${experience ? '<link rel="stylesheet" href="/experiences.css">\n<script type="module" src="/experiences.js"></script>\n' : ''}${sceneArchive ? '<link rel="stylesheet" href="/scene-archive.css">\n<script type="module" src="/scene-archive.js"></script>\n' : ''}<script type="module" src="/app.js"></script>
<link rel="stylesheet" href="/mobile.css" media="(max-width: 780px)">
</head>
<body class="${className}" style="--accent:${color}">
<a class="skip" href="#content">Asosiy mazmunga o‘tish</a>
<div class="reading-progress" aria-hidden="true"></div>
<header class="header" id="header">
  <a class="logo" href="/" aria-label="Arcadia Archive bosh sahifasi"><span class="logo-mark" aria-hidden="true"></span><span>ARCADIA <b>ARCHIVE</b></span></a>
  <nav id="nav" class="header-nav" aria-label="Asosiy menyu">${nav.map(([id, href, label]) => `<a href="${href}"${selected === id && id === 'music' ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
  <div class="header-actions"><button class="radio-toggle" data-player-toggle aria-controls="radio" aria-expanded="false"><span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span> <span>Radio</span></button><button id="menu" class="menu-toggle" aria-controls="nav" aria-expanded="false" aria-label="Menyuni ochish"><span></span><span></span><b>Menyu</b></button></div>
</header>
${body}
<footer class="footer"><div class="wrap footer-inner"><div><a class="logo" href="/"><span class="logo-mark" aria-hidden="true"></span><span>ARCADIA <b>ARCHIVE</b></span></a><p>Life is Strange olamiga bag‘ishlangan o‘zbekcha fan-sayt.</p><small>O‘yin materiallari © Square Enix va tegishli huquq egalari. <a href="https://steamcommunity.com/sharedfiles/filedetails/?id=656832219" ${external}>Mayoq kadri manbasi</a>.</small></div><div class="footer-links"><a href="/#archive">O‘yinlar</a><a href="/soundtrack.html">Saundtrek</a><a href="https://lifeisstrange.square-enix-games.com/en-us" ${external}>Rasmiy sayt</a></div></div></footer>
<section class="radio-player" id="radio" aria-label="Arcadia Radio" hidden>
  <div class="radio-top"><span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span><strong>ARCADIA RADIO</strong><button class="icon close-radio" type="button" aria-label="Pleyerni yig‘ish">×</button></div>
  <div id="now-playing" class="now-playing" aria-live="polite"><strong id="track-title">Obstacles</strong><span id="track-artist">Syd Matters</span></div>
  <div class="radio-controls"><button class="icon" data-step="-1" aria-label="Oldingi trek">│◀</button><button id="play-track" class="player-play" aria-label="Ijro etish">▶</button><button class="icon" data-step="1" aria-label="Keyingi trek">▶│</button></div>
  <div class="radio-meta"><label for="volume">Ovoz</label> <input id="volume" type="range" min="0" max="100" value="32"><a href="/soundtrack.html">Treklar</a></div>
  <p id="player-status" class="player-status" role="status">Rasmiy audio parchalar navbat bilan ijro etiladi.</p>
  <audio id="music" preload="none"></audio>
</section>
<dialog class="modal" id="trailer" aria-labelledby="trailer-title"><div class="modal-head"><h2 id="trailer-title">Rasmiy treyler</h2><button class="icon" data-close aria-label="Treylerni yopish" autofocus>×</button></div><div id="video" class="video"></div><a class="text-link" id="trailer-link" ${external}>YouTube’da ochish</a></dialog>
<dialog class="modal" id="lightbox" aria-labelledby="caption"><div class="modal-head"><h2 id="caption">O‘yin kadri</h2><button class="icon" data-close aria-label="Galereyani yopish" autofocus>×</button></div><img id="large-image" alt=""><div class="modal-controls"><button class="button outline" id="previous">Oldingi</button><span id="count" aria-live="polite"></span><button class="button outline" id="next">Keyingi</button></div></dialog>
</body>
</html>`;
}

function gameCard(game) {
  return `<a class="game-card" data-category="${game.type}" href="${path(game)}" style="--card-color:${game.color}">
    <div class="game-cover">${image(`${game.art}-0`, '', 'loading="lazy" width="640" height="385"')}<span>${game.year}</span></div>
    <div class="game-name"><p>${game.label}</p><h3>${esc(game.short)}</h3><span class="game-place">${esc(game.place)}</span></div>
  </a>`;
}

function gallery(game, { start = 0, limit = Infinity } = {}) {
  return `<div class="shot-grid" data-gallery-set>${
    scenes[game.art].map((title, i) => ({title, i})).slice(start, start + limit).map(({title, i}) => `
    <button class="shot" data-gallery aria-label="${esc(title)} · kattalashtirish">
      ${image(`${game.art}-${i}`, title, 'loading="lazy" width="650" height="395"')}<span>${esc(title)}</span>
    </button>`).join('')
  }</div>`;
}

function trailerButton(game, text = 'Rasmiy treyler') {
  const id = trailerIds[game.art];
  if (!id) return `<a class="button outline" href="https://store.steampowered.com/app/${game.app}/" ${external}><span class="play-icon"></span> Steam’dagi video va media</a>`;
  return `<button class="button outline" data-trailer="${esc(id)}"${game.art === 'original' ? ' data-local-video="/assets/trailer.mp4"' : ''}><span class="play-icon" aria-hidden="true"></span> ${esc(text)}</button>`;
}

const portraitNotes = {
  max: 'Maxning suratlarini mayoq, yotoqxona va Blackwell sinfi orqali kuzatish mumkin.',
  chloe: 'Chloe haqida avvalgi voqealarni bilish uchun Before the Storm’dagi konsert chiptalarini oching.',
  rachel: 'Rachel bilan ilk uchrashuvni Before the Storm’ning «Awake» epizodidan boshlang.',
  kate: 'Kate’ning hikoyasi 2015-yilgi o‘yinning «Out of Time» epizodida davom etadi.'
};

const journalEntries = [
  {
    id: 'lighthouse', title: 'Arcadia Bay', label: 'Mayoq', category: 'Joylar',
    photo: '/assets/hero.webp', alt: 'Arcadia Bay mayog‘i va quyosh botayotgan qirg‘oq',
    href: '/games/life-is-strange.html#story', action: 'Arcadia Bay hikoyasini o‘qish',
    note: 'Mayoqdan butun qirg‘oq ko‘rinadi. Arcadia Bay va Maxning vaqtni ortga qaytarish qobiliyati bilan 2015-yilgi hikoyada tanishing.'
  },
  {
    id: 'blackwell', title: 'Blackwell Academy', label: 'Blackwell', category: 'Personajlar',
    photo: asset('original-1'), alt: 'Blackwell akademiyasining fotografiya xonasi',
    href: '/#characters', action: 'Personajlar albomini ochish',
    note: 'Max Arcadia Bayga fotografiyani o‘rganish uchun qaytadi. Blackwell albomida Max, Chloe, Rachel va Kate haqidagi yozuvlar bor.'
  },
  {
    id: 'chloe', title: 'Max va Chloe', label: 'Max va Chloe', category: '2015 epizodlari',
    photo: asset('original-0'), alt: 'Max va Chloe quyosh botishida',
    href: '/games/life-is-strange.html#episodes', action: 'Besh epizodni ko‘rish',
    note: 'Bu surat Max va Chloe’ning besh epizodli hikoyasiga olib boradi. Chrysalis’dan Polarized’gacha bo‘lgan qisqa tavsiflar yakunni oshkor qilmaydi.'
  },
  {
    id: 'radio', title: 'Arcadia Radio', label: 'Arcadia Radio', category: 'Saundtrek',
    photo: asset('original-2'), alt: 'Maxning Blackwelldagi xonasi va devordagi suratlari',
    href: '/soundtrack.html', action: 'Radioni ochish',
    note: 'Arcadia Baydan Haven Springsgacha: har bir o‘yin musiqasini saralang, qo‘shiqni toping yoki radioning treklarni ketma-ket ijro etishiga qo‘yib bering.'
  }
];

function journalDesk() {
  return `<section class="journal-desk" id="top" aria-labelledby="journal-heading">
  <div class="wrap desk-layout">
    <div class="journal-book">
      <p class="journal-label"><span></span> Life is Strange fan-arxivi</p>
      <h1 id="journal-heading">Life is <em>Strange</em></h1>
      <p class="journal-lead">Arcadia Bay, Oregon</p>
      <p class="journal-instructions" id="desk-instructions" data-site-copy="homeLead">${esc(defaultCopy.homeLead)}</p>
      <div class="actions"><a class="button solid desk-button" href="#start-here">Qayerdan boshlayman?</a>${trailerButton(byId('life-is-strange'), 'Treyler')}</div>
    </div>
    <div class="desk-photos" role="group" aria-label="Fotokundalikdagi suratlar va kasseta" aria-describedby="desk-instructions">
      ${journalEntries.map(entry => `<a class="desk-photo desk-${entry.id}" id="photo-${entry.id}" href="${entry.href}" data-photo data-title="${esc(entry.title)}" data-category="${esc(entry.category)}" data-note="${esc(entry.note)}" data-action="${esc(entry.action)}" data-image="${entry.photo}" data-alt="${esc(entry.alt)}">
        ${entry.id === 'radio'
          ? '<span class="cassette" aria-hidden="true"><i></i><i></i></span>'
          : `<span class="photo-tape" aria-hidden="true"></span><img src="${entry.photo}" alt="" width="420" height="275"${entry.id === 'lighthouse' ? ' fetchpriority="high"' : ''}>`}
        <span class="photo-caption"><strong>${esc(entry.label)}</strong><small>${esc(entry.category)}</small></span>
      </a>`).join('')}
    </div>
  </div>
</section>`;
}

function journalReader() {
  return `<dialog class="journal-reader" id="journal-reader" aria-labelledby="journal-entry-title">
  <div class="reader-sheet">
    <figure class="reader-photo">
      <img id="journal-entry-image" alt="">
    </figure>
    <div class="reader-copy">
      <p class="journal-label" id="journal-entry-category"></p>
      <h2 id="journal-entry-title"></h2>
      <p id="journal-entry-note"></p>
      <div class="reader-actions"><a class="button solid desk-button" id="journal-entry-link"></a><button class="reader-rewind" id="journal-rewind" type="button" autofocus>Yopish</button></div>
    </div>
  </div>
</dialog><div class="journal-flash" id="journal-flash" aria-hidden="true"></div>`;
}

function home() {
  const main = byId('life-is-strange');
  const body = `<main id="content">
${journalDesk()}
<section class="section first-steps" id="start-here" aria-labelledby="start-heading">
  <div class="wrap first-steps-layout">
    <figure>${image('original-0', 'Max va Chloe', 'loading="lazy" width="900" height="540"')}<figcaption>Max va Chloe · Life is Strange (2015)</figcaption></figure>
    <div><p class="eyebrow"><span></span> Seriyaga yangi kelganlar uchun</p><h2 id="start-heading" data-site-copy="startTitle">${esc(defaultCopy.startTitle)}</h2>
      <p data-site-copy="startDescription">${esc(defaultCopy.startDescription)}</p>
      <div class="actions"><a class="button solid" href="${path(main)}#story">Asl o‘yin bilan tanishing</a><a class="button outline" href="#archive">Barcha o‘yinlar</a></div>
    </div>
  </div>
</section>
${locationBoard(esc)}
<section class="catalog section" id="archive"><div class="wrap">
  <div class="section-heading reveal"><div><p class="eyebrow"><span></span> O‘yinlar</p><h2>Seriya <em>arxivi.</em></h2></div><p>Arcadia Bay, Haven Springs va Caledonga turli qahramonlarning nigohi bilan qarang. Har bir sahifada hikoya, boblar, kadrlar va saundtrek bor.</p></div>
  <div class="filters" aria-label="O‘yinlarni turiga qarab saralash"><button data-filter="all" aria-pressed="true">Barchasi</button><button data-filter="main" aria-pressed="false">Asosiy o‘yinlar</button><button data-filter="extra" aria-pressed="false">Bonuslar va nashrlar</button></div>
  <div class="games-grid">${games.map(gameCard).join('')}</div>
</div></section>
<section class="paper section" id="characters"><div class="wrap">
  <div class="section-heading reveal"><div><p class="eyebrow"><span></span> Blackwell arxivi</p><h2>Arcadia Bay <em>yuzlari.</em></h2></div><p>Max va Chloe qayta uchrashgan shaharda Rachel Amber va Kate Marshning hikoyalari ham voqealarning yo‘nalishini o‘zgartiradi.</p></div>
  <div class="portraits">${portraits.map(([file,name,label,about,game],i) => `<article class="portrait reveal" style="--tilt:${i % 2 ? 1 : -1}deg">${image(file, name, 'loading="lazy" width="620" height="700"')}<div class="portrait-caption"><small>${label}</small><h3>${name}</h3><p>${about}</p><details class="portrait-note"><summary>Surat orqasidagi yozuv</summary><p>${esc(portraitNotes[file])}</p></details><a class="text-link" href="${path(byId(game))}#characters">Hikoyasini o‘qish</a></div></article>`).join('')}</div>
</div></section>
<section class="story-feature section" id="story"><div class="wrap story-grid">
  <figure class="feature-image reveal">${image('original-2', 'Maxning foto devori', 'loading="lazy" width="850" height="480"')}<figcaption>Maxning xonasi · Blackwell Academy</figcaption></figure>
  <div class="reveal" id="episodes"><p class="eyebrow"><span></span> Life is Strange · 2015</p><h2>Arcadia Bayga <em>qaytish.</em></h2><p>Max, Chloe va besh epizodli asl hikoya. Maxning fotoapparati orqali shaharcha bilan tanishing va Chrysalis’dan Polarized’gacha bo‘lgan voqealarni o‘qing.</p><a class="button solid" href="${path(main)}#episodes">Asl o‘yin epizodlari</a></div>
</div></section>
<section class="media-section section" id="media"><div class="wrap">
  <div class="section-heading reveal"><div><p class="eyebrow"><span></span> Fotogalereya</p><h2>Arcadia Bay <em>kadrlari.</em></h2></div><p>Blackwell sinfidan boshlangan yo‘l. Kadr ustiga bosib, galereyani to‘liq o‘lchamda ko‘ring.</p></div>
  ${gallery(main, {start: 1, limit: 4})}
  <div class="actions media-actions">${trailerButton(main)}<a class="button outline" href="/soundtrack.html"><span class="music-note" aria-hidden="true">♫</span> Seriya saundtreklari</a></div>
</div></section>
<a class="radio-banner" href="/soundtrack.html"><div class="wrap"><div><p class="eyebrow">Saundtrek</p><h2>Arcadia <em>Radio.</em></h2><p>Qo‘shiq parchalarini navbat bilan tinglang yoki to‘liq pleylistni tanlang.</p></div><span class="radio-disc" aria-hidden="true"></span></div></a>
</main>${journalReader()}`;
  return layout({title:'Life is Strange bilan tanishing',description:'Life is Strange seriyasi bilan o‘zbek tilida tanishing. Birinchi o‘yin, treyler, personajlar va saundtrek.',body,preload:'/assets/hero.webp',className:'home-page journal-home',journal:true,experience:true,sceneArchive:true});
}

const pageThemes = {original: 'journal-game', before: 'poster-game', true: 'record-game'};

function originalCover(game) {
  return `<section class="journal-cover" id="top" aria-labelledby="journal-cover-title">
    <div class="wrap journal-spread">
      <div class="cover-entry">
        <a class="cover-crumb" href="/#top">Maxning fotokundaligi</a>
        <p class="journal-label"><span></span> Asl o‘yin · 2015</p>
        <h1 id="journal-cover-title">Life is <em>Strange</em></h1>
        <p class="cover-question" data-game-tagline="${game.id}">${esc(game.tagline)}</p>
        <div class="actions"><a class="button solid desk-button" href="#story">Hikoyani o‘qish</a>${trailerButton(game)}</div>
      </div>
      <figure class="cover-polaroid">${image('original-0', 'Max va Chloe kechki quyosh nurida', 'width="900" height="540" fetchpriority="high"')}<figcaption>Max va Chloe · Arcadia Bay</figcaption></figure>
    </div>
  </section>`;
}

function gamePage(game) {
  const gameIndex = games.indexOf(game);
  let detailMedia = game.art === 'farewell'
    ? '<a href="https://wallhaven.cc/w/m99gp8" target="_blank" rel="noopener noreferrer">Farewell kadri manbasi</a>'
    : `<a href="https://store.steampowered.com/app/${game.app}/" ${external}>Steam’dagi o‘yin materiallari</a>`;
  if (game.art === 'before') detailMedia += ' · <a href="https://store.steampowered.com/app/1265930/" target="_blank" rel="noopener noreferrer">Remastered kadri manbasi</a>';
  if (game.art === 'original') detailMedia += ' · <a href="https://1.bp.blogspot.com/-N58mpLRqEyg/VYXPfoVKjdI/AAAAAAAAARA/GjDekzOyyG4/s1600/Kate%2BMarsh.jpg" target="_blank" rel="noopener noreferrer">Kate portreti</a>';
  const related = game.related.map(id => byId(id));
  const experience = game.art === 'before' ? backtalkScene() : gameExperience(game, {esc, image});
  const body = `<main id="content">
  ${game.art === 'original' ? originalCover(game) : `<section class="game-hero" id="top" style="--game-photo:url('${asset(`${game.art}-0`)}')">
    <div class="game-backdrop" aria-hidden="true"></div><div class="game-hero-filter" aria-hidden="true"></div>
    <div class="wrap game-hero-inner"><a class="crumb" href="/#archive">O‘yinlar arxivi</a><div>
      <p class="eyebrow"><span></span> ${game.year} <span class="separator">/</span> ${game.label}</p>
      <h1>${esc(game.short)}</h1><p data-game-tagline="${game.id}">${esc(game.tagline)}</p><div class="actions"><a class="button solid" href="#story">Hikoyani o‘qish</a>${trailerButton(game)}</div>
    </div><span class="game-hero-location">${esc(game.place)}</span></div>
  </section>`}
  <nav class="chapter-nav" aria-label="O‘yin sahifasi bo‘limlari"><div class="wrap"><a href="#story">Hikoya</a>${experience ? '<a href="#experience">Interaktiv bo‘lim</a>' : ''}<a href="#characters">Personajlar</a><a href="#episodes">${esc(game.sectionLabel || 'Epizodlar')}</a><a href="#media">Media</a><a href="/soundtrack.html?game=${game.music}">Saundtrek</a></div></nav>
  <section class="section wrap game-story" id="story"><div class="reveal"><p class="eyebrow"><span></span> Hikoya</p><h2>${esc(game.short)}<em>.</em></h2><div class="reading">${prose(game.intro)}</div></div>
  <dl class="game-facts reveal"><div><dt>Nashr</dt><dd>${game.year}</dd></div><div><dt>Studiya</dt><dd>${esc(game.studio)}</dd></div><div><dt>Voqea joyi</dt><dd>${esc(game.place)}</dd></div><div><dt>Turi</dt><dd>${esc(game.label)}</dd></div></dl></section>${experience ? `\n  ${experience}` : ''}
  <section class="paper section" id="characters"><div class="wrap"><div class="section-heading reveal"><div><p class="eyebrow"><span></span> Personajlar</p><h2>Hikoya <em>qahramonlari.</em></h2></div></div>
  ${game.art === 'original' ? `<div class="portraits">${game.people.map(([name, about],i) => `<article class="portrait reveal" style="--tilt:${i % 2 ? 1 : -1}deg">${image(portraits[i][0],name,'loading="lazy" width="620" height="700"')}<div class="portrait-caption"><h3>${esc(name)}</h3><p>${esc(about)}</p></div></article>`).join('')}</div>` : `<div class="cast-grid">${game.people.map(([name, about]) => `<article class="cast-entry reveal"><h3>${esc(name)}</h3><p>${esc(about)}</p></article>`).join('')}</div>`}</div></section>
  <section class="section mechanics"><div class="wrap story-grid">
    <figure class="feature-image reveal">${image(`${game.art}-${scenes[game.art].length > 2 ? 2 : 0}`,scenes[game.art][scenes[game.art].length > 2 ? 2 : 0],'loading="lazy" width="900" height="525"')}<figcaption>${esc(game.short)} · ${esc(game.place)}</figcaption></figure>
    <div class="reveal"><p class="eyebrow"><span></span> O‘yin mexanikasi</p><h2>${esc(game.mechanic[0])}<em>.</em></h2><div class="reading">${prose(game.mechanic.slice(1))}</div></div></div></section>
  ${episodeArchive(game, esc)}
  <section class="section media-section" id="media"><div class="wrap"><div class="section-heading reveal"><div><p class="eyebrow"><span></span> Media</p><h2>O‘yin <em>kadrlari.</em></h2></div><p>${detailMedia}</p></div>
  ${gallery(game)}<div class="actions media-actions">${trailerButton(game)}<a class="button outline" href="/soundtrack.html?game=${game.music}">Saundtrekni ochish</a><a class="text-link steam" href="https://store.steampowered.com/app/${game.app}/" ${external}>Steam’da ko‘rish</a></div></div></section>
  <section class="section related"><div class="wrap"><div class="section-heading reveal"><div><p class="eyebrow"><span></span> Seriyadagi aloqalar</p><h2>Keyingi <em>bekat.</em></h2></div><p>${esc(game.connection)}</p></div><div class="related-grid">${related.map(gameCard).join('')}</div>
  <div class="pagination">${games[gameIndex-1] ? `<a href="${path(games[gameIndex-1])}"><small>Oldingi bo‘lim</small><strong>${esc(games[gameIndex-1].short)}</strong></a>` : '<a href="/#archive"><small>Bosh sahifa</small><strong>O‘yinlar arxivi</strong></a>'}${games[gameIndex+1] ? `<a href="${path(games[gameIndex+1])}"><small>Keyingi bo‘lim</small><strong>${esc(games[gameIndex+1].short)}</strong></a>` : '<a href="/#archive"><small>Bosh sahifa</small><strong>O‘yinlar arxivi</strong></a>'}</div></div></section>
  </main>`;
  return layout({title:game.title,description:game.tagline,body,selected:'archive',color:game.color,preload:asset(`${game.art}-0`),className:pageThemes[game.art] ? `game-page ${pageThemes[game.art]}` : 'game-page',journal:Boolean(pageThemes[game.art]),experience:Boolean(experience),sceneArchive:true});
}

function musicPage() {
  const body = `<main id="content" class="music-page">
<section class="music-hero"><div class="wrap music-hero-grid"><div>
  <p class="eyebrow"><span></span> Life is Strange saundtreklari</p><h1 class="display">ARCADIA<br><em>RADIO.</em></h1><p>O‘yinlardan olingan musiqalarni tanlang. Parcha tugagach, keyingi trek avtomatik boshlanadi.</p>
  <div class="actions"><button class="button solid" data-start-radio><span class="play-icon" aria-hidden="true"></span> Radioni yoqish</button><a href="#tracklist" class="button outline">Treklar ro‘yxati</a></div>
</div><span class="radio-disc" aria-hidden="true"></span></div></section>
${recordShelf(music, {esc, image})}
<section class="section track-section" id="tracklist"><div class="wrap">
  <div class="section-heading"><div><p class="eyebrow"><span></span> Treklar</p><h2>Saundtrek <em>arxivi.</em></h2></div><p>Saytdagi radio provayder taqdim etgan parchalarni ijro etadi. Qo‘shiq yoki pleylistni Spotify pleyeridan to‘liq versiyasi mavjudligini tekshirishingiz mumkin.</p></div>
  <div class="filters music-filters" aria-label="Saundtrekni o‘yin bo‘yicha saralash"><button data-music-filter="all" aria-pressed="true">Barchasi</button>${music.map(group => `<button data-music-filter="${group.id}" aria-pressed="false">${esc(group.name)}</button>`).join('')}</div>
  <div class="track-controls"><label for="track-search">Qo‘shiq yoki ijrochi</label><input id="track-search" type="search" placeholder="Trek qidirish"><span id="track-results" role="status"></span></div>
  <div class="track-browser">
    ${music.map(group => `<section class="track-group" data-music-group="${group.id}"><div class="track-group-head"><h3>${esc(group.name)}</h3><button class="text-link spotify-open" data-spotify="${group.playlist}" aria-label="${esc(group.name)} · Spotify pleyeri">Saytda ochish</button><a class="text-link" href="https://open.spotify.com/${group.playlist}" ${external}>${group.id === 'captain' ? 'Life is Strange 2 pleylisti' : 'Spotify pleylisti'}</a>${group.id === 'before' ? `<a class="text-link" href="https://open.spotify.com/album/6VQD3wPHGSoPfxYxHZ4rrk" ${external}>Daughter albomi</a>` : ''}</div>
      <ol>${group.tracks.map((track, i) => `<li class="track-row" data-track-row data-search="${esc(`${track.title} ${track.artist}`.toLowerCase())}"><button class="track-launch" data-track="${group.id}:${i}"${track.preview ? '' : ' disabled'} aria-label="${esc(`${track.title} · ${track.preview ? 'parchani ijro etish' : 'parcha mavjud emas'}`)}"><span aria-hidden="true">▶</span><span><strong>${esc(track.title)}</strong><small>${esc(track.artist)}</small></span></button><a href="https://open.spotify.com/track/${track.id}" ${external} aria-label="${esc(track.title)} trekini Spotify’da ochish">Spotify</a></li>`).join('')}</ol>
    </section>`).join('')}
  </div>
</div></section>
</main><dialog class="modal spotify-dialog" id="spotify-player" aria-labelledby="spotify-title"><div class="modal-head"><h2 id="spotify-title">Spotify pleyeri</h2><button class="icon" data-close aria-label="Spotify pleyerini yopish" autofocus>×</button></div><div id="spotify-frame"></div><p>To‘liq ijro mavjudligi Spotify hisobingiz va hududingizga bog‘liq.</p></dialog>`;
  return layout({title:'Arcadia Radio',description:'Life is Strange seriyasidagi qo‘shiqlar, musiqiy parchalar va Spotify pleylistlari.',body,selected:'music',color:'#c2e7a5',experience:true});
}

await mkdir(new URL('games/',dist),{recursive:true});
await Promise.all([
  writeFile(new URL('index.html',dist),home()),
  writeFile(new URL('soundtrack.html',dist),musicPage()),
  writeFile(new URL('music.json',dist),JSON.stringify(music)),
  ...games.map(game => writeFile(new URL(path(game).slice(1),dist),gamePage(game)))
]);
