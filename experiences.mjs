const roadStops = [
  ['Seattle', 'Seattle’dan boshlangan safar', 'lis2-2'],
  ['Beaver Creek', 'Qishki bekat', 'lis2-0'],
  ['Kaliforniya', 'Yo‘l bo‘yidagi lager', 'lis2-3'],
  ['Nevada', 'Cho‘lga burilish', 'lis2-1'],
  ['Chegara', 'Safarning oxirgi bekati', 'lis2-2']
];

const recordStyles = {
  original: ['original-0', '#d79770'],
  before: ['before-0', '#b85873'],
  captain: ['captain-0', '#9cbcc9'],
  lis2: ['lis2-0', '#bda16a'],
  true: ['true-0', '#ad8fd9'],
  double: ['double-0', '#a6bdff'],
  reunion: ['reunion-0', '#d5939b']
};

export function gameExperience(game, {esc, image}) {
  if (game.art === 'lis2') return `<section class="scene-section road-section" id="experience" aria-labelledby="experience-title">
    <div class="wrap scene-frame">
      <div><p class="eyebrow"><span></span> Sean va Daniel</p><h2 id="experience-title">Yo‘l kundaligi.</h2><p>Bekatni tanlang. O‘sha qismning otkritkasi, qisqa tavsifi va epizod havolasi ochiladi.</p></div>
      <div class="road-atlas">
        <ol class="road-path" aria-label="Safar bekatlari">${roadStops.map(([place], i) => `<li><button type="button" data-road-stop="${i}" aria-pressed="${i === 0}" aria-controls="road-card-${i}"><span>${i + 1}</span>${place}</button></li>`).join('')}</ol>
        ${roadStops.map(([place, tagline, photo], i) => `<article class="road-postcard" id="road-card-${i}" data-road-card${i === 0 ? '' : ' hidden'}>
          <figure>${image(photo, '', 'width="900" height="515" loading="lazy"')}<figcaption>${place} · Bobga oid o‘yin kadri</figcaption></figure>
          <div><p class="scene-kicker">${esc(tagline)}</p><h3>${esc(game.chapters[i][0])}</h3><p>${esc(game.chapters[i][1])}</p><a class="button scene-button" href="#episode-${i + 1}">Epizodni ochish</a></div>
        </article>`).join('')}
      </div>
    </div>
  </section>`;

  if (game.art === 'true') return `<section class="scene-section vinyl-section local-vinyl" id="experience" aria-labelledby="experience-title">
    <div class="wrap scene-frame vinyl-feature">
      <div><p class="eyebrow"><span></span> Haven Springs</p><h2 id="experience-title">Rocky Mountain Record Traders.</h2><p>True Colors va Wavelengths kuylarini Alex va Stephning sahifasidan tinglang.</p>
        <div class="actions"><button type="button" class="button solid" data-play-group="true">Plastinkani qo‘yish</button><a class="button outline" href="/soundtrack.html?game=true#record-shelf">Plastinkalar javoni</a></div>
      </div>
      <div class="vinyl-turntable" data-record-player="true" aria-hidden="true"><span class="radio-disc">${image('true-0', '', 'width="100" height="100" loading="lazy"')}</span><i></i></div>
    </div>
  </section>`;

  if (game.art === 'double') return `<section class="scene-section timeline-section" id="experience" aria-labelledby="experience-title">
    <div class="wrap scene-frame">
      <div><p class="eyebrow"><span></span> Caledon · Fan talqini</p><h2 id="experience-title">Bir kadr, ikki vaqt.</h2><p>Chegarani surib bitta kadrning ikki talqinini ko‘ring. Ikki tugma kadrning iliq va sovuq tuslarini ajratib ko‘rsatadi.</p></div>
      <div class="timeline-board" data-timelines>
        <div class="timeline-picture">
          ${image('double-0','Caledondagi Max, Double Exposure o‘yinidan', 'class="timeline-cold" width="1100" height="620" loading="lazy"')}
          ${image('double-0','', 'class="timeline-warm" width="1100" height="620" loading="lazy"')}
          <div class="timeline-line" aria-hidden="true"></div>
          <button type="button" class="timeline-clue timeline-clue-warm" data-timeline-clue="warm" aria-pressed="false">A · Iliq tus</button>
          <button type="button" class="timeline-clue timeline-clue-cold" data-timeline-clue="cold" aria-pressed="false">B · Sovuq tus</button>
        </div>
        <div class="timeline-controls"><label for="timeline-position">Ikki vaqt orasidagi chegara</label><input id="timeline-position" type="range" min="0" max="100" value="50"><span id="timeline-value">A 50% · B 50%</span></div>
        <p class="timeline-note" role="status">Taqqoslash uchun A yoki B rangini tanlang.</p>
      </div>
    </div>
  </section>`;

  return '';
}

export function recordShelf(music, {esc, image}) {
  const first = music[0];
  return `<section class="scene-section vinyl-section" id="record-shelf" aria-labelledby="record-heading">
    <div class="wrap scene-frame">
      <div><p class="eyebrow"><span></span> Arcadia Radio</p><h2 id="record-heading">Plastinkalar javoni.</h2><p>Muqovani tanlang va ignani tushiring. Radio shu o‘yinning treklarini navbat bilan qo‘yadi.</p></div>
      <div class="record-display">
        <div class="vinyl-turntable" data-record-player="${first.id}" aria-hidden="true"><span class="radio-disc">${image(recordStyles[first.id][0], '', 'id="record-disk-art" width="100" height="100" loading="lazy"')}</span><i></i></div>
        <div class="record-current"><p class="scene-kicker">Tanlangan to‘plam</p><h3 id="record-title">${esc(first.name)}</h3><p id="record-count">${first.tracks.length} ta trek</p>
          <div class="actions"><button class="button solid" type="button" id="record-play" data-play-group="${first.id}">Plastinkani qo‘yish</button><a href="#tracklist" class="button outline">Tanlangan treklar</a></div>
        </div>
      </div>
      <div class="record-sleeves" aria-label="Saundtrek to‘plamlari">
        ${music.map((group, i) => {
          const [art, color] = recordStyles[group.id];
          return `<button type="button" class="record-sleeve" data-record-select="${group.id}" data-count="${group.tracks.length}" aria-pressed="${i === 0}" style="--sleeve-color:${color}">
            ${image(art, '', 'width="210" height="210" loading="lazy"')}<strong>${esc(group.name)}</strong>
          </button>`;
        }).join('')}
      </div>
    </div>
  </section>`;
}
