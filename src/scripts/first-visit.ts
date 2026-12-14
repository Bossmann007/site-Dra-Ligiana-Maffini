const dialog = document.querySelector<HTMLDialogElement>('[data-first-visit-dialog]');

const query = <T extends HTMLElement>(root: ParentNode, selector: string): T => {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`first-visit: missing ${selector}`);
  return element;
};

if (dialog) {
  const steps = Array.from(dialog.querySelectorAll<HTMLElement>('[data-first-visit-step]'));
  const next = query<HTMLButtonElement>(dialog, '[data-first-visit-next]');
  const back = query<HTMLButtonElement>(dialog, '[data-first-visit-back]');
  const area = query<HTMLSelectElement>(dialog, '[data-first-visit-area]');
  const areaLabel = query<HTMLElement>(dialog, '[data-first-visit-area-label]');
  const error = query<HTMLElement>(dialog, '[data-first-visit-error]');
  const quick = query<HTMLElement>(dialog, '[data-first-visit-quick]');
  const progress = query<HTMLElement>(dialog, '[data-first-visit-progress]');
  const bar = query<HTMLElement>(dialog, '[data-first-visit-bar]');
  const read = query<HTMLAnchorElement>(dialog, '[data-first-visit-read]');
  const readLabel = query<HTMLElement>(read, '[data-first-visit-read-label]');
  const language = dialog.querySelector<HTMLSelectElement>('[data-first-visit-language]');
  let activeStep = 0;

  const showStep = (index: number) => {
    activeStep = index;
    steps.forEach((step, stepIndex) => { step.hidden = stepIndex !== index; });
    back.hidden = index === 0;
    next.hidden = index === steps.length - 1;
    quick.hidden = index === steps.length - 1;
    progress.textContent = `${String(index + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}`;
    bar.style.width = `${((index + 1) / steps.length) * 100}%`;
    if (index === steps.length - 1) {
      const purpose = selectedPurpose();
      const source = purpose?.value === 'area' ? area.selectedOptions[0] : purpose;
      const href = source?.dataset.href;
      read.hidden = !href;
      if (href) {
        read.href = href;
        readLabel.textContent = source?.dataset.label ?? source?.textContent ?? '';
      }
    }
    steps[index]?.querySelector<HTMLElement>('[data-step-heading], select')?.focus();
  };

  const selectedPurpose = () => dialog.querySelector<HTMLInputElement>('[data-first-visit-purpose]:checked');
  dialog.querySelectorAll<HTMLInputElement>('[data-first-visit-purpose]').forEach((choice) => {
    choice.addEventListener('change', () => {
      const wantsArea = choice.value === 'area';
      area.hidden = !wantsArea;
      area.disabled = !wantsArea;
      areaLabel.hidden = !wantsArea;
      error.hidden = true;
    });
  });

  const chosenLang = () => language?.selectedOptions[0]?.dataset.lang;
  next.addEventListener('click', () => {
    if (activeStep === 0 && language && chosenLang() !== dialog.dataset.locale) {
      window.location.href = language.value;
      return;
    }
    if (activeStep === 1 && (!selectedPurpose() || (selectedPurpose()?.value === 'area' && !area.value))) {
      error.textContent = selectedPurpose()?.value === 'area' ? area.options[0]?.textContent ?? '' : dialog.querySelector('h3')?.textContent ?? '';
      error.hidden = false;
      (selectedPurpose()?.value === 'area' ? area : dialog.querySelector<HTMLInputElement>('[data-first-visit-purpose]'))?.focus();
      return;
    }
    showStep(Math.min(activeStep + 1, steps.length - 1));
  });
  back.addEventListener('click', () => showStep(Math.max(activeStep - 1, 0)));
  dialog.querySelector<HTMLButtonElement>('[data-first-visit-close]')?.addEventListener('click', () => dialog.close());
  dialog.querySelector<HTMLSelectElement>('[data-first-visit-language]')?.addEventListener('change', (event) => {
    window.location.href = (event.currentTarget as HTMLSelectElement).value;
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (window.location.hash === '#primeira-consulta') history.replaceState(null, '', window.location.pathname + window.location.search);
  });
  dialog.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement;
    if (event.key === 'Enter' && !next.hidden && target.matches('input[type="radio"], select')) {
      event.preventDefault();
      next.click();
    }
  });
  const openDialog = (startStep = 0) => {
    if (dialog.open) return;
    showStep(startStep);
    if (language && document.documentElement.lang === 'pt-BR') language.selectedIndex = 0;
    dialog.showModal();
    if (startStep === 0) language?.focus();
  };
  document.querySelectorAll<HTMLAnchorElement>('[data-first-visit-open]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      const next = new URL(window.location.href);
      next.hash = 'primeira-consulta';
      history.pushState(null, '', `${next.pathname}${next.search}${next.hash}`);
      openDialog();
    });
  });
  const openFromHash = () => {
    if (window.location.hash === '#primeira-consulta') openDialog();
  };
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
}

const banner = document.querySelector<HTMLElement>('[data-first-visit-banner]');
const seenKey = 'sitelili-first-visit';
const markSeen = () => {
  try { localStorage.setItem(seenKey, '1'); } catch { /* storage blocked */ }
  if (banner) banner.hidden = true;
};
dialog?.addEventListener('close', markSeen);
if (banner) {
  let seen = true;
  try { seen = localStorage.getItem(seenKey) === '1'; } catch { /* storage blocked: never show */ }
  banner.querySelector('[data-first-visit-banner-close]')?.addEventListener('click', markSeen);
  banner.querySelector('[data-first-visit-banner-start]')?.addEventListener('click', markSeen);
  if (!seen && !dialog?.open) banner.hidden = false;
}
