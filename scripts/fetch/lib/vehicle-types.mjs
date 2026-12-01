/*
 * Stable identifiers for the vehicle types in the CEPiK statistics. The source
 * labels are Polish and have changed spelling over the years; the site uses
 * these ids and translates them in lang/*.json.
 */
import { normalizeName } from './regions.mjs';

const TYPES = [
  ['SAMOCHODOSOBOWY', 'passenger-car'],
  ['SAMOCHODCIEZAROWY', 'lorry'],
  ['MOTOCYKL', 'motorcycle'],
  ['MOTOROWER', 'moped'],
  ['AUTOBUS', 'bus'],
  ['CIAGNIKROLNICZY', 'agricultural-tractor'],
  ['CIAGNIKSAMOCHODOWY', 'road-tractor'],
  ['NACZEPACIEZAROWA', 'semi-trailer'],
  ['NACZEPASPECJALNA', 'special-semi-trailer'],
  ['PRZYCZEPACIEZAROWA', 'trailer'],
  ['PRZYCZCIEZAROWAROLNICZA', 'agricultural-trailer'],
  ['PRZYCZEPACIEZAROWAROLNICZA', 'agricultural-trailer'],
  ['PRZYCZCIEZROLNICZA', 'agricultural-trailer'],
  ['PRZYCZEPALEKKA', 'light-trailer'],
  ['PRZYCZEPASPECJALNA', 'special-trailer'],
  ['SAMOCHODOWYINNY', 'other-motor-vehicle'],
  ['SAMOCHODSPECJALNY', 'special-vehicle'],
  ['KOLEJKATURYSTYCZNA', 'tourist-train'],
  ['TROLEJBUS', 'trolleybus'],
];

const BY_KEY = new Map(TYPES);

export function vehicleTypeId(label) {
  const key = normalizeName(label);
  return BY_KEY.get(key) ?? null;
}
