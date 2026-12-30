/*
 * Polish counties (powiaty) as the CEPiK records name them.
 *
 * The register's records carry 335 county names, while Poland has 380
 * counties: 45 land counties around a city have no record of their own. They
 * are listed here with the TERYT code of that city, so the outlines draw the
 * two as one area. The names in the records are the official ones in capitals;
 * countyKey() joins them with the outlines, and countyLabel() gives the name
 * a reader sees.
 */
export const JOINED_COUNTIES = {
  '0206': '0261',
  '0209': '0262',
  '0221': '0265',
  '0223': '0264',
  '0403': '0461',
  '0406': '0462',
  '0415': '0463',
  '0418': '0464',
  '0601': '0661',
  '0603': '0662',
  '0609': '0663',
  '0620': '0664',
  '0801': '0861',
  '0809': '0862',
  1006: '1061',
  1010: '1062',
  1015: '1063',
  1206: '1261',
  1210: '1262',
  1216: '1263',
  1415: '1461',
  1419: '1462',
  1425: '1463',
  1426: '1464',
  1609: '1661',
  1807: '1861',
  1813: '1862',
  1816: '1863',
  1820: '1864',
  2002: '2061',
  2007: '2062',
  2012: '2063',
  2212: '2263',
  2402: '2461',
  2404: '2464',
  2405: '2466',
  2412: '2473',
  2604: '2661',
  2804: '2861',
  2814: '2862',
  3007: '3061',
  3010: '3062',
  3013: '3063',
  3021: '3064',
  3209: '3261',
};

export function countyLabel(officialName) {
  const name = officialName.replace(/^powiat /, '');
  return name.charAt(0).toLocaleUpperCase('pl') + name.slice(1);
}

export function countyKey(voivodeship, name) {
  return `${voivodeship}|${String(name).toLocaleUpperCase('pl')}`;
}
