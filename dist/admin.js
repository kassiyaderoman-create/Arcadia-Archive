const editor = document.querySelector('[data-editor-form]');
if (editor) {
  const fields = [...editor.querySelectorAll('textarea')];
  const status = editor.querySelector('[data-editor-status]');
  const preview = [...document.querySelectorAll('[data-preview-field]')];
  const initial = fields.map(field => field.value);
  let submitting = false;
  const dirty = () => editor.hasAttribute('data-has-draft') || fields.some((field, index) => field.value !== initial[index]);

  function render() {
    fields.forEach(field => {
      const counter = document.getElementById(`${field.id}-count`);
      if (counter) counter.value = `${field.value.length} / ${field.maxLength}`;
    });
    preview.forEach(element => {
      const field = fields.find(item => item.name === element.dataset.previewField);
      if (field) element.textContent = field.value;
    });
    status.textContent = dirty() ? 'Saqlanmagan o‘zgarishlar' : '';
  }

  editor.addEventListener('input', render);
  editor.addEventListener('submit', () => { submitting = true; });
  window.addEventListener('beforeunload', event => {
    if (!submitting && dirty()) {
      event.preventDefault();
      event.returnValue = true;
    }
  });
  window.addEventListener('pageshow', () => {
    submitting = false;
    render();
  });
  render();
}
