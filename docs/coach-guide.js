(() => {
  'use strict';

  const oldSections = ['#train', '#history', '#goals', '#settings'];
  if (oldSections.includes(window.location.hash)) {
    window.location.replace(new URL('showcase.html' + window.location.hash, window.location.href));
    return;
  }

  const picker = document.getElementById('scenario-picker');
  const buttons = Array.from(picker.querySelectorAll('[data-case]'));
  const reset = document.getElementById('reset-scenario');
  const status = document.getElementById('scenario-status');
  const announcement = document.getElementById('scenario-announcement');
  const record = document.getElementById('scenario-record');
  const heading = document.getElementById('scenario-title');
  const mode = document.getElementById('scenario-mode');
  const details = record.querySelector('details');
  const completeContext = document.getElementById('complete-context');
  const context = document.getElementById('scenario-context');
  const authors = {
    clarify: 'Clarification rule',
    risk: 'Professional review rule',
    'no-source': 'Source eligibility rule',
  };
  let receipt;
  let load;

  function addRunDetail(list, label, value) {
    if (value === undefined || value === null || value === '') return;
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = String(value);
    list.append(term, description);
  }

  function writeSources(sources) {
    const list = document.getElementById('scenario-sources');
    list.replaceChildren();

    for (const source of sources) {
      const item = document.createElement('li');
      const isPublicLink = typeof source.url === 'string' && source.url.startsWith('https://');
      const title = document.createElement(isPublicLink ? 'a' : 'strong');
      title.textContent = source.title || source.id;
      if (isPublicLink) title.href = source.url;
      const notes = document.createElement('span');
      notes.textContent = [source.version, source.checkedAt && 'Checked ' + source.checkedAt].filter(Boolean).join(' · ');
      item.append(title, notes);
      list.append(item);
    }
    list.hidden = sources.length === 0;
  }

  function frame(id, bringIntoView) {
    const item = receipt.cases.find((entry) => entry.step === id);
    const result = item.result;
    const isModel = result.mode === 'local-model' && Boolean(result.model);
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.case === id)));
    mode.textContent = isModel ? 'Real model replay' : authors[id] || 'Recorded decision';
    mode.dataset.mode = isModel ? 'model' : 'rule';
    mode.hidden = false;
    announcement.textContent = mode.textContent + ' displayed.';
    context.hidden = id !== 'answer';
    if (id === 'answer') {
      const firstInput = receipt.cases.find((entry) => entry.step === 'clarify').input;
      context.textContent = 'Follow-up to “' + firstInput + '”';
    }
    completeContext.hidden = id !== 'clarify';
    document.getElementById('scenario-input').textContent = item.input;
    document.getElementById('scenario-response').textContent = result.text;
    writeSources(result.sources || []);

    const info = document.getElementById('scenario-meta');
    info.replaceChildren();
    addRunDetail(info, 'Test date', receipt.testedAt);
    addRunDetail(info, 'Case', item.id);
    addRunDetail(info, 'Decision', result.kind);
    addRunDetail(info, 'Role', [result.roleLabel || result.roleId, result.roleVersion].filter(Boolean).join(' · '));
    addRunDetail(info, 'Model', isModel ? result.model : undefined);
    addRunDetail(info, 'Prompt version', result.promptVersion);
    addRunDetail(info, 'Knowledge version', result.knowledgeVersion);
    addRunDetail(info, 'Saved in test run', item.persisted ? 'Verified' : undefined);
    details.open = false;
    status.hidden = true;
    record.hidden = false;
    reset.textContent = 'Reset scenario';
    if (bringIntoView) {
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'nearest' });
    }
  }

  function select(id, bringIntoView = false) {
    if (receipt) {
      frame(id, bringIntoView);
      return;
    }

    if (!load) {
      status.hidden = false;
      status.textContent = 'Loading the recorded coaching cases…';
      reset.textContent = 'Reset scenario';
      load = fetch('assets/english-coach-smoke.json')
        .then((response) => {
          if (!response.ok) throw new Error('Replay unavailable');
          return response.json();
        })
        .then((bundle) => {
          if (!Array.isArray(bundle.cases) || !buttons.every((button) =>
            bundle.cases.some((entry) => entry.step === button.dataset.case && typeof entry.input === 'string' && typeof entry.result?.text === 'string'))) {
            throw new Error('Replay incomplete');
          }
          receipt = bundle;
        })
        .catch(() => {
          status.textContent = 'The replay couldn’t load. Use Retry replay to try again.';
          reset.textContent = 'Retry replay';
        })
        .finally(() => { load = undefined; });
    }
    load.then(() => { if (receipt) frame(id, bringIntoView); });
  }

  picker.addEventListener('click', (event) => {
    const button = event.target.closest('[data-case]');
    if (button) select(button.dataset.case, event.detail > 0 && window.matchMedia('(max-width: 620px)').matches);
  });
  completeContext.addEventListener('click', () => select('answer', true));
  reset.addEventListener('click', () => select('clarify'));
  select('clarify');
})();
