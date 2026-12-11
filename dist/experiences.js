const roadButtons = [...document.querySelectorAll('[data-road-stop]')];
const roadCards = [...document.querySelectorAll('[data-road-card]')];
roadButtons.forEach((button, selected) => {
  button.addEventListener('click', () => {
    roadButtons.forEach((stop, index) => {
      stop.setAttribute('aria-pressed', String(selected === index));
      roadCards[index].hidden = selected !== index;
    });
  });
});

const board = document.querySelector('[data-timelines]');
if (board) {
  const slider = board.querySelector('#timeline-position');
  const value = board.querySelector('#timeline-value');
  const note = board.querySelector('.timeline-note');
  const clues = [...board.querySelectorAll('[data-timeline-clue]')];
  const observations = {
    warm: 'A · Derazadagi iliq yorug‘lik Maxning e’tiborini tashqariga tortadi.',
    cold: 'B · Sovuq tusda oynadagi aks va xona ichidagi soyalar birinchi bo‘lib ko‘zga tashlanadi.'
  };

  function setSplit() {
    const position = Number(slider.value);
    board.style.setProperty('--split', `${position}%`);
    value.textContent = `A ${position}% · B ${100 - position}%`;
    slider.setAttribute('aria-valuetext', `A chizig‘i ${position} foiz. B chizig‘i ${100 - position} foiz.`);
  }

  slider.addEventListener('input', setSplit);
  clues.forEach(button => button.addEventListener('click', () => {
    const side = button.dataset.timelineClue;
    clues.forEach(clue => clue.setAttribute('aria-pressed', String(clue === button)));
    slider.value = side === 'warm' ? '75' : '25';
    note.textContent = observations[side];
    setSplit();
  }));
  setSplit();
}

const records = [...document.querySelectorAll('[data-record-select]')];
if (records.length) {
  const deck = document.querySelector('#record-shelf [data-record-player]');
  const title = document.querySelector('#record-title');
  const count = document.querySelector('#record-count');
  const disk = document.querySelector('#record-disk-art');
  const play = document.querySelector('#record-play');

  function selectRecord(button, syncFilter = true) {
    const group = button.dataset.recordSelect;
    records.forEach(record => record.setAttribute('aria-pressed', String(record === button)));
    title.textContent = button.querySelector('strong').textContent;
    count.textContent = `${button.dataset.count} ta trek`;
    play.dataset.playGroup = group;
    deck.dataset.recordPlayer = group;
    deck.classList.toggle('record-spinning', document.body.dataset.playingGroup === group);
    disk.src = button.querySelector('img').src;
    if (syncFilter) {
      document.querySelector(`[data-music-filter="${group}"]`)?.click();
    }
  }

  records.forEach(button => button.addEventListener('click', () => selectRecord(button)));
  document.querySelector('.music-filters')?.addEventListener('click', event => {
    const filter = event.target.closest('[data-music-filter]');
    const button = records.find(record => record.dataset.recordSelect === filter?.dataset.musicFilter);
    if (button) selectRecord(button, false);
  });
  const requested = new URLSearchParams(location.search).get('game');
  const initial = records.find(record => record.dataset.recordSelect === requested);
  if (initial) selectRecord(initial, false);
}
