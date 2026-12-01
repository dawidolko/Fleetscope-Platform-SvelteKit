/*
 * The sixteen Polish voivodeships: TERYT code, name, and how each maps to the
 * NUTS 2 regions Eurostat uses (Mazowieckie is split into two since 2018).
 * Shared by the fetch jobs and the site, so both agree on one set of codes.
 */
export const VOIVODESHIPS = [
  { code: '02', name: 'Dolnośląskie', nuts: ['PL51'] },
  { code: '04', name: 'Kujawsko-pomorskie', nuts: ['PL61'] },
  { code: '06', name: 'Lubelskie', nuts: ['PL81'] },
  { code: '08', name: 'Lubuskie', nuts: ['PL43'] },
  { code: '10', name: 'Łódzkie', nuts: ['PL71'] },
  { code: '12', name: 'Małopolskie', nuts: ['PL21'] },
  { code: '14', name: 'Mazowieckie', nuts: ['PL91', 'PL92'] },
  { code: '16', name: 'Opolskie', nuts: ['PL52'] },
  { code: '18', name: 'Podkarpackie', nuts: ['PL82'] },
  { code: '20', name: 'Podlaskie', nuts: ['PL84'] },
  { code: '22', name: 'Pomorskie', nuts: ['PL63'] },
  { code: '24', name: 'Śląskie', nuts: ['PL22'] },
  { code: '26', name: 'Świętokrzyskie', nuts: ['PL72'] },
  { code: '28', name: 'Warmińsko-mazurskie', nuts: ['PL62'] },
  { code: '30', name: 'Wielkopolskie', nuts: ['PL41'] },
  { code: '32', name: 'Zachodniopomorskie', nuts: ['PL42'] },
];

export function normalizeName(name) {
  return String(name)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/gi, 'l')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
}

const ALIASES = { WARMINSKIEMAZURSKIE: 'WARMINSKOMAZURSKIE' };

const BY_NAME = new Map(VOIVODESHIPS.map((v) => [normalizeName(v.name), v]));

export function findVoivodeship(label, code = null) {
  if (code) {
    const byCode = VOIVODESHIPS.find((v) => v.code === code.padStart(2, '0'));
    if (byCode) return byCode;
  }
  const key = normalizeName(label);
  return BY_NAME.get(ALIASES[key] ?? key) ?? null;
}
