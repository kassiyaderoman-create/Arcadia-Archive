const episodeMood = {
  original: [
    [1, 'Blackwell Academy'], [3, 'Arcadia Bay'], [0, 'Max va Chloe'],
    [2, 'Maxning tergovi'], [4, 'Qirg‘oqdagi bo‘ron']
  ],
  before: [
    [0, 'Chloe va Rachel', 'warm'], [1, 'Blackwell teatri', 'amber'], [4, 'Chloe suratda', 'cool']
  ],
  farewell: [[0, 'Price oilasining uyi'], [0, 'Max va Chloe'], [0, 'Bolalik xotiralari']],
  captain: [[0, 'Chris Eriksen'], [2, 'Qorli hovli'], [3, 'Chris va Charles']],
  lis2: [[2, 'Seattle’dan chiqish'], [0, 'Qishki bekat'], [3, 'Safardagi lager'], [1, 'Sean va Daniel yo‘lda'], [4, 'Safarning yakuniy qismi']],
  true: [[1, 'Alex va Gabe'], [0, 'Haven Springs'], [4, 'Gabe Chen'], [3, 'Steph Gingrich'], [2, 'Alexning empatiyasi']],
  wavelengths: [[0, 'KRCT radiosi'], [1, 'Steph Gingrich'], [1, 'Haven Springs'], [0, 'Wavelengths']],
  remastered: [[0, 'Asl o‘yinning yangilangan nashri'], ['before-0', 'Chloe va Rachel'], ['farewell-0', 'Price oilasining uyi']],
  double: [[2, 'Caledon universiteti'], [0, 'Maxning ikkinchi vaqt chizig‘i'], [3, 'Snapping Turtle bari'], [1, 'Maxning tergovi'], [0, 'Parallel vaqtlar']],
  reunion: [[0, 'Max va Chloe'], [4, 'Caledondagi suhbat'], [1, 'Vaqtni ortga qaytarish']]
};

const locations = [
  {
    id: 'lighthouse', title: 'Mayoq', caption: 'Oregon qirg‘og‘i', photo: '/assets/hero.webp',
    note: 'Arcadia Bay qirg‘og‘idagi mayoq asl o‘yinning ochilishidagi bo‘ron bilan bog‘liq.',
    href: '/games/life-is-strange.html#episode-5', action: 'Polarized sahnasini ochish'
  },
  {
    id: 'blackwell', title: 'Blackwell Academy', caption: 'Fotografiya xonasi', photo: '/assets/archive/original-1.webp',
    note: 'Max bu yerda fotografiya o‘qiydi. Sinf uning kundalik hayotini ko‘rsatadi, akademiyaning o‘zi esa birinchi epizod voqealarining asosiy joylaridan biri.',
    href: '/games/life-is-strange.html#episode-1', action: 'Chrysalis sahnasini ochish'
  },
  {
    id: 'dorm', title: 'Maxning xonasi', caption: 'Blackwell yotoqxonasi', photo: '/assets/archive/original-2.webp',
    note: 'Maxning devoriga terilgan kichik Polaroidlar bir qarashda oddiy xotiralardek ko‘rinadi. Ular orqali uning kimlarga va nimalarga e’tibor berishini bilish mumkin.',
    href: '/#characters', action: 'Max va Blackwell albomini ko‘rish'
  },
  {
    id: 'junkyard', title: 'Chloe yashirinadigan joy', caption: 'Mashinalar qabristoni', photo: '/assets/archive/original-3.webp',
    note: 'Mashinalar qabristoni Chloe shahar shovqinidan uzoqlashadigan joylardan biri. Max bilan o‘tkazgan vaqti bu hududni ularning hikoyasiga bog‘laydi.',
    href: '/games/life-is-strange.html#episode-2', action: 'Out of Time sahnasini ochish'
  },
  {
    id: 'theater', title: 'Blackwell teatri', caption: 'Before the Storm', photo: '/assets/archive/before-1.webp',
    note: 'Blackwell sahnasida «The Tempest» spektakli tayyorlanadi. Bu joy Chloe va Rachelning yaqinlashishini ko‘rsatadigan ikkinchi epizodga olib boradi.',
    href: '/games/before-the-storm.html#episode-2', action: 'Brave New World sahnasini ochish'
  }
];

function chapterPicture(art, index) {
  const [frame] = episodeMood[art][index];
  return `/assets/archive/${typeof frame === 'number' ? `${art}-${frame}` : frame}.webp`;
}

export function episodeArchive(game, esc) {
  const before = game.art === 'before';
  return `<section class="section episode-archive archive-${game.art}" id="episodes" data-episode-archive aria-labelledby="episodes-heading">
    <div class="wrap">
      <header class="archive-heading">
        <div><p class="eyebrow"><span></span> ${esc(game.short)}</p><h2 id="episodes-heading">${esc(game.sectionLabel || 'Epizodlar')}<em>.</em></h2></div>
        <p>${before ? 'Chloe va Rachelning hikoyasini uchta konsert chiptasi orqali oching.' : 'O‘yin kadrini tanlab, unga bog‘langan bob yoki voqeani o‘qing.'}</p>
      </header>
      <div class="episode-layout">
        <label class="mobile-episode-picker" hidden>Epizodni tanlang
          <select data-episode-picker>${game.chapters.map(([chapter], index) => `<option value="${index}">${index + 1}. ${esc(chapter)}</option>`).join('')}</select>
        </label>
        <nav class="episode-reel" aria-label="${before ? 'Chloe’ning epizod chiptalari' : 'Voqeani tanlash'}">
          ${game.chapters.map(([chapter], index) => `<a class="reel-frame" href="#episode-${index + 1}" data-episode-tab${index === 0 ? ' aria-current="location"' : ''}>
            <img src="${chapterPicture(game.art, index)}" alt="" width="240" height="135" loading="lazy">
            <span><small>${String(index + 1).padStart(2, '0')}</small><strong>${esc(chapter)}</strong></span>
          </a>`).join('')}
        </nav>
        <div class="episode-panels" aria-live="polite">
          ${game.chapters.map(([chapter, summary], index) => {
            const [, mood, tint] = episodeMood[game.art][index];
            return `<article class="episode-scene" id="episode-${index + 1}" data-episode-panel data-tone="${tint || 'default'}" tabindex="-1" aria-labelledby="episode-title-${index + 1}">
              <img class="episode-frame" src="${chapterPicture(game.art, index)}" alt="" width="1100" height="620" loading="lazy" decoding="async">
              <div class="episode-caption">
                <p class="episode-place">${esc(mood)}</p><h3 id="episode-title-${index + 1}">${esc(chapter)}</h3>
                <p>${esc(summary)}</p>
              </div>
            </article>`;
          }).join('')}
        </div>
      </div>
    </div>
  </section>`;
}

export function locationBoard(esc) {
  return `<section class="section location-board" id="locations" data-location-board aria-labelledby="locations-heading">
    <div class="wrap">
      <header class="archive-heading"><div><p class="eyebrow"><span></span> Arcadia Bay</p><h2 id="locations-heading">Joylar <em>doskasi.</em></h2></div><p>Suratni tanlang. Har bir joy sizni o‘sha yerga bog‘liq epizod yoki yozuvga olib boradi.</p></header>
      <nav class="location-photos" aria-label="Arcadia Bay joylarini tanlash">
        ${locations.map(({id, title, photo}, i) => `<a class="location-photo" href="#location-${id}" data-location-tab style="--tilt:${[-3, 2, -1, 3, -2][i]}deg"${i === 0 ? ' aria-current="location"' : ''}>
          <img src="${photo}" alt="" width="300" height="185" loading="lazy"><strong>${esc(title)}</strong>
        </a>`).join('')}
      </nav>
      <div class="location-panels" aria-live="polite">
        ${locations.map(({id, title, caption, note, href, action}) => `<article class="location-note" id="location-${id}" data-location-panel tabindex="-1">
          <div><p class="episode-place">${esc(caption)}</p><h3>${esc(title)}</h3></div>
          <div><p>${esc(note)}</p><a class="button location-link" href="${href}">${esc(action)}</a></div>
        </article>`).join('')}
      </div>
    </div>
  </section>`;
}

export function backtalkScene() {
  return `<section class="scene-section backtalk-section" id="experience" aria-labelledby="experience-title">
    <div class="wrap backtalk-layout">
      <div class="backtalk-intro">
        <p class="eyebrow"><span></span> Before the Storm · Fan sahnasi</p>
        <h2 id="experience-title">Chloe nima deydi?</h2>
        <p>Chloe sahna ortidagi afishani ko‘rmoqchi. Qorovulning gapida javob uchun ishora bor. Bir javobni tanlang.</p>
      </div>
      <div class="backtalk-stage" data-backtalk>
        <img src="/assets/archive/before-3.webp" alt="" width="1100" height="620" loading="lazy">
        <div class="backtalk-dialogue">
          <p class="backtalk-speaker">Qorovul</p>
          <blockquote>«Ro‘yxatda isming yo‘q. Men bu yerda ish tartibiga qarayman.»</blockquote>
          <div class="backtalk-choices" aria-label="Chloe uchun javoblar">
            <button type="button" data-reply="order">«Unda tartib bo‘yicha kimdan so‘rashim kerak?»</button>
            <button type="button" data-reply="poster">«Bir daqiqa. Faqat afishaga qarab chiqaman.»</button>
            <button type="button" data-reply="leave">«Mayli. Rachelni tashqarida kutaman.»</button>
          </div>
          <p class="backtalk-outcome" role="status" tabindex="-1" hidden></p>
          <button class="button backtalk-retry" type="button" data-reply-reset hidden>Javobni qayta tanlash</button>
        </div>
      </div>
    </div>
  </section>`;
}
