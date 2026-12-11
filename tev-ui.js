import { groups, bmiBands, createAssessment } from './calculadora.js';

const score = createAssessment();
const root = document.documentElement;
const total = document.getElementById('total');
const scoreNote = document.getElementById('score-note');
const clear = document.getElementById('clear');
const app = document.getElementById('app');
const rows = new Map();
const bmiId = 'pre-01-08';
const bmiInputs = new Map();

function make(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function factorRow(factor) {
  const row = make('label', 'factor');
  const input = make('input');
  input.type = 'checkbox';
  input.dataset.factor = factor.id;
  const copy = make('span');
  const title = make('span', 'factor-title', factor.label);
  title.id = 'title-' + factor.id;
  input.setAttribute('aria-labelledby', title.id);
  copy.append(title);
  const descriptions = [];
  if (factor.detail) {
    const detail = make('span', 'factor-detail', factor.detail);
    detail.id = 'detail-' + factor.id;
    descriptions.push(detail.id);
    copy.append(detail);
  }
  const reason = make('span', 'reason');
  reason.id = 'reason-' + factor.id;
  copy.append(reason);
  const weight = make('span', 'weight');
  weight.id = 'weight-' + factor.id;
  input.setAttribute('aria-describedby', [...descriptions, weight.id, reason.id].join(' '));
  input.addEventListener('change', () => {
    score.setFactor(factor.id, input.checked);
    syncScore();
  });
  row.append(input, copy, weight);
  rows.set(factor.id, { row, input, reason, weight, factor });
  return row;
}

const bmiChoice = make('fieldset', 'bmi-choice');
bmiChoice.hidden = true;
bmiChoice.append(make('legend', '', 'Escolha a faixa de IMC'),
  make('p', 'bmi-hint', 'Use o IMC da primeira avaliação. Abaixo de 30 kg/m², desmarque este fator.'));
for (const band of bmiBands) {
  const option = make('label', 'bmi-option');
  option.dataset.weight = String(band.points);
  const input = make('input');
  input.type = 'radio';
  input.name = 'bmi';
  input.value = String(band.points);
  input.addEventListener('change', () => {
    score.chooseBMI(band.points);
    syncScore();
  });
  option.append(input, make('span', '', band.label), make('span', 'weight', '+' + band.points));
  bmiChoice.append(option);
  bmiInputs.set(band.points, input);
}

for (const group of groups) {
  const section = make('section', 'factor-group');
  const head = make('div', 'factor-heading');
  const title = make('h2', '', group.title);
  title.id = 'grupo-' + group.id;
  section.setAttribute('aria-labelledby', title.id);
  head.append(title, make('span', '', 'Pontos'));
  const card = make('div', 'card');
  for (const factor of group.factors) {
    card.append(factorRow(factor));
    if (factor.id === bmiId) card.append(bmiChoice);
  }
  section.append(head, card);
  app.append(section);
}

function syncScore() {
  for (const { row, input, reason, weight, factor } of rows.values()) {
    const restriction = score.restrictionFor(factor.id);
    input.checked = score.isSelected(factor.id);
    input.disabled = Boolean(restriction);
    row.dataset.disabled = String(input.disabled);
    const points = factor.points ?? score.bmiPoints;
    row.dataset.weight = String(points);
    weight.textContent = points ? String(points) : '1/2/4';
    reason.textContent = restriction ?? '';
    reason.hidden = !restriction;
  }
  for (const input of document.querySelectorAll('input[name="phase"]')) input.checked = input.value === score.phase;
  bmiChoice.hidden = !score.bmiEnabled;
  for (const [points, input] of bmiInputs) input.checked = points === score.bmiPoints;
  total.textContent = score.pendingBMI ? '—' : String(score.confirmedTotal);
  total.setAttribute('aria-label', score.pendingBMI ? 'Pontuação pendente. Escolha a faixa de IMC.' : 'Pontuação acumulada');
  scoreNote.hidden = !score.pendingBMI;
  clear.disabled = !score.pendingBMI && score.total === 0;
}

for (const input of document.querySelectorAll('input[name="phase"]')) {
  input.addEventListener('change', () => { score.setPhase(input.value); syncScore(); });
}
clear.addEventListener('click', () => { score.reset(); syncScore(); });

function configurePreference(name, attribute, key, initial) {
  const options = Array.from(document.querySelectorAll('input[name="' + name + '"]'));
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const selected = options.find(option => option.value === saved) ?? options.find(option => option.value === initial);
  selected.checked = true;
  root.dataset[attribute] = selected.value;
  for (const option of options) {
    option.addEventListener('change', () => {
      root.dataset[attribute] = option.value;
      try { localStorage.setItem(key, option.value); } catch {}
    });
  }
}

configurePreference('appearance', 'appearance', 'tev.aparencia', 'sistema');
configurePreference('table-theme', 'table', 'tev.tema', 'pontos');

const profile = document.getElementById('account-sheet');
const about = document.getElementById('about-sheet');
const sheetOpeners = new Map();
function openSheet(sheet, opener) {
  sheetOpeners.set(sheet, opener);
  opener.focus({ preventScroll: true });
  sheet.showModal();
}
document.getElementById('open-profile').addEventListener('click', event => {
  openSheet(profile, event.currentTarget);
  document.dispatchEvent(new CustomEvent('tev:perfil-aberto'));
});
for (const id of ['profile-method', 'open-method']) {
  document.getElementById(id).addEventListener('click', event => openSheet(about, event.currentTarget));
}
for (const sheet of [profile, about]) {
  sheet.addEventListener('close', () => {
    if (sheet.open) return;
    sheetOpeners.get(sheet)?.focus({ preventScroll: true });
    sheetOpeners.delete(sheet);
  });
  sheet.querySelector('[data-close]').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target !== sheet) return;
    const rect = sheet.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) sheet.close();
  });
}

const avatar = document.getElementById('tev-profile-avatar');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function respectMotion() {
  if (['assets/tev/pequi.svg', 'assets/tev/pequi.png'].includes(avatar.getAttribute('src'))) {
    const src = reducedMotion.matches ? 'assets/tev/pequi.png' : 'assets/tev/pequi.svg';
    if (avatar.getAttribute('src') !== src) avatar.setAttribute('src', src);
  }
}
respectMotion();
reducedMotion.addEventListener('change', respectMotion);
new MutationObserver(respectMotion).observe(avatar, { attributes: true, attributeFilter: ['src'] });
syncScore();
