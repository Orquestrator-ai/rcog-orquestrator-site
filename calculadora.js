// Catálogo da calculadora educacional. Referência de pontuação: RCOG 37a,
// posicionamento de setembro de 2026, Apêndice I, páginas 3 e 4.
export const groups = [
  {
    id: 'perfil',
    title: 'Perfil no início da avaliação',
    factors: [
      { id: 'pre-01-08', label: 'IMC no início do pré-natal', points: null },
      { id: 'pre-01-07', label: 'Mais de 35 anos de idade', points: 1 },
      { id: 'pre-01-09', label: 'Paridade de três ou mais', points: 1 },
      { id: 'pre-01-10', label: 'Tabagismo atual', points: 1 },
      { id: 'pre-01-11', label: 'Varizes de grande calibre', points: 1 },
    ],
  },
  {
    id: 'historico',
    title: 'História trombótica e condições clínicas',
    factors: [
      { id: 'pre-01-02', label: 'Um episódio de TEV atribuído a cirurgia de grande porte', points: 3 },
      { id: 'pre-01-01', label: 'Outros antecedentes pessoais de TEV',
        detail: 'Inclui episódio único sem relação com cirurgia de grande porte, ou dois ou mais episódios prévios.', points: 4 },
      { id: 'pre-01-05', label: 'TEV em familiar de primeiro grau',
        detail: 'O episódio na família foi espontâneo ou associado ao uso de estrogênio.', points: 1 },
      { id: 'pre-01-03', label: 'Trombofilia de alto risco já identificada', points: 3 },
      { id: 'pre-01-06', label: 'Trombofilia de baixo risco já identificada',
        detail: 'Aplica-se quando não houve TEV pessoal prévio.', points: 1 },
      { id: 'pre-01-04', label: 'Comorbidade relevante ou uso atual de drogas por via intravenosa',
        detail: 'Exemplos clínicos incluem doença falciforme, câncer, síndrome nefrótica, insuficiência cardíaca, diabetes tipo 1 com nefropatia, lúpus sistêmico ativo, poliartropatia inflamatória e doença inflamatória intestinal. Este conjunto pontua uma vez.', points: 3 },
    ],
  },
  {
    id: 'gravidez',
    title: 'Características desta gestação',
    factors: [
      { id: 'pre-02-03', label: 'Gestação de dois ou mais fetos', points: 1 },
      { id: 'pre-02-02', label: 'Concepção por reprodução assistida, incluindo FIV',
        detail: 'Conta durante a avaliação pré-natal.', points: 1 },
      { id: 'pre-03-03', label: 'Síndrome de hiperestimulação ovariana', points: 4 },
      { id: 'pre-03-02', label: 'Hiperêmese gravídica', points: 3 },
      { id: 'pre-02-01', label: 'Pré-eclâmpsia nesta gestação', points: 1 },
    ],
  },
  {
    id: 'intercorrencias',
    title: 'Mobilidade, infecção e cirurgia',
    factors: [
      { id: 'pre-03-05', label: 'Desidratação ou imobilidade',
        detail: 'Mesmo quando ambas estão presentes, a contribuição é uma só.', points: 4 },
      { id: 'pre-03-04', label: 'Infecção sistêmica em curso',
        detail: 'A infecção exige antibiótico intravenoso ou internação hospitalar.', points: 4 },
      { id: 'pre-03-01', label: 'Cirurgia durante a gravidez ou o puerpério',
        detail: 'O reparo imediato do períneo não pontua neste item.', points: 4 },
    ],
  },
  {
    id: 'nascimento',
    title: 'Trabalho de parto e nascimento',
    factors: [
      { id: 'pre-02-07', label: 'Trabalho de parto com duração superior a 24 horas', points: 1 },
      { id: 'pre-02-06', label: 'Parto vaginal instrumental de plano médio ou com rotação', points: 1 },
      { id: 'pre-02-05', label: 'Cesárea eletiva', points: 1 },
      { id: 'pre-02-04', label: 'Cesárea realizada durante o trabalho de parto', points: 2 },
      { id: 'pre-02-08', label: 'Hemorragia após o parto',
        detail: 'Perda superior a um litro ou necessidade de transfusão.', points: 1 },
      { id: 'pre-02-10', label: 'Natimorto nesta gestação', points: 1 },
      { id: 'pre-02-09', label: 'Nascimento antes de completar 37 semanas nesta gestação', points: 1 },
    ],
  },
];

export const bmiBands = [
  { points: 1, label: '30 a menos de 40 kg/m²' },
  { points: 2, label: '40 a menos de 50 kg/m²' },
  { points: 4, label: '50 kg/m² ou mais' },
];

const catalog = new Map(groups.flatMap(group => group.factors.map(factor => [factor.id, factor])));
const bmi = 'pre-01-08';
const assistedReproduction = 'pre-02-02';
const previousVTE = ['pre-01-01', 'pre-01-02'];
const lowRiskThrombophilia = 'pre-01-06';
const birthOutcomes = new Set(['pre-02-04', 'pre-02-05', 'pre-02-06', 'pre-02-08', 'pre-02-09', 'pre-02-10']);
const alternatives = [
  previousVTE,
  ['pre-01-03', lowRiskThrombophilia],
  ['pre-02-04', 'pre-02-05'],
];

export function createAssessment() {
  const selected = new Set();
  let phase = 'gestacao';
  let bmiPoints = 0;

  function restrictionFor(id) {
    if (phase === 'gestacao' && birthOutcomes.has(id)) return 'Disponível após o parto.';
    if (phase === 'puerperio' && id === assistedReproduction) return 'Disponível durante a gestação.';
    if (id === lowRiskThrombophilia && previousVTE.some(item => selected.has(item))) {
      return 'Este item só pontua na ausência de TEV pessoal prévio.';
    }
    return null;
  }

  function setFactor(id, enabled) {
    if (!catalog.has(id)) return;
    if (!enabled) {
      selected.delete(id);
      if (id === bmi) bmiPoints = 0;
      return;
    }
    if (restrictionFor(id)) return;
    const pair = alternatives.find(items => items.includes(id));
    if (pair) for (const item of pair) selected.delete(item);
    if (previousVTE.includes(id)) selected.delete(lowRiskThrombophilia);
    selected.add(id);
  }

  return {
    get phase() { return phase; },
    get bmiPoints() { return bmiPoints; },
    get bmiEnabled() { return selected.has(bmi); },
    get pendingBMI() { return selected.has(bmi) && bmiPoints === 0; },
    get total() {
      let sum = bmiPoints;
      for (const id of selected) sum += catalog.get(id).points ?? 0;
      return sum;
    },
    get confirmedTotal() { return this.pendingBMI ? null : this.total; },
    isSelected(id) { return selected.has(id); },
    restrictionFor,
    setFactor,
    setPhase(nextPhase) {
      if (nextPhase !== 'gestacao' && nextPhase !== 'puerperio') return;
      phase = nextPhase;
      for (const id of selected) {
        if (restrictionFor(id)) selected.delete(id);
      }
    },
    chooseBMI(points) {
      if (selected.has(bmi) && bmiBands.some(band => band.points === points)) bmiPoints = points;
    },
    reset() {
      selected.clear();
      phase = 'gestacao';
      bmiPoints = 0;
    },
  };
}
