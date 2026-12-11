function activateArchive(root, prefix) {
  const tabs = [...root.querySelectorAll(`[data-${prefix}-tab]`)];
  const panels = [...root.querySelectorAll(`[data-${prefix}-panel]`)];
  if (!tabs.length || panels.length !== tabs.length) return;

  const picker = root.querySelector('[data-episode-picker]');
  if (picker) picker.closest('label').hidden = false;
  let selected = -1;
  root.classList.add('archive-ready');
  function show(index) {
    if (index === selected || !panels[index]) return;
    selected = index;
    if (picker) picker.value = String(index);
    tabs.forEach((tab, position) => {
      const current = position === index;
      if (current) tab.setAttribute('aria-current', 'location');
      else tab.removeAttribute('aria-current');
      panels[position].hidden = !current;
    });
  }

  function syncFromAddress(scrollToPanel = true) {
    const index = tabs.findIndex(tab => tab.hash === location.hash);
    if (index < 0) {
      if (selected < 0 || !location.hash) show(0);
      return;
    }
    show(index);
    if (scrollToPanel) requestAnimationFrame(() => root.scrollIntoView({block: 'start', behavior: 'instant'}));
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', event => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(index);
      if (location.hash !== tab.hash) history.pushState(null, '', tab.hash);
    });
  });

  picker?.addEventListener('change', () => {
    const index = Number(picker.value);
    show(index);
    if (location.hash !== tabs[index].hash) history.pushState(null, '', tabs[index].hash);
  });
  window.addEventListener('hashchange' , () => syncFromAddress());
  window.addEventListener('popstate', () => syncFromAddress(false));
  syncFromAddress();
}

document.querySelectorAll('[data-episode-archive]').forEach(root => activateArchive(root, 'episode'));
document.querySelectorAll('[data-location-board]').forEach(root => activateArchive(root, 'location'));

const backtalk = document.querySelector('[data-backtalk]');
if (backtalk) {
  const options = backtalk.querySelector('.backtalk-choices');
  const outcome = backtalk.querySelector('.backtalk-outcome');
  const reset = backtalk.querySelector('[data-reply-reset]');
  const replies = {
    order: 'Qorovul: «Sahna menejeridan so‘ra. U hovlining narigi tomonida.» Chloe kerakli odamni topdi.',
    poster: 'Qorovul: «Afishani ertaga foyega osamiz.» Chloe bu kecha uni ko‘ra olmaydi.',
    leave: 'Chloe eshikdan qaytdi. Bu orada Rachel hovliga chiqib, uni kutib oldi.'
  };

  options.addEventListener('click', event => {
    const button = event.target.closest('[data-reply]');
    if (!button) return;
    outcome.textContent = replies[button.dataset.reply];
    backtalk.dataset.outcome = button.dataset.reply;
    options.hidden = true;
    outcome.hidden = false;
    reset.hidden = false;
    outcome.focus({preventScroll: true});
  });

  reset.addEventListener('click', () => {
    delete backtalk.dataset.outcome;
    outcome.hidden = true;
    reset.hidden = true;
    options.hidden = false;
    options.querySelector('button').focus({preventScroll: true});
  });
}
