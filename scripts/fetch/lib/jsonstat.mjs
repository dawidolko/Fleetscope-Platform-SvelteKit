/*
 * A small reader for the JSON-stat 2.0 responses of the Eurostat API.
 *
 * Eurostat returns one flat value array indexed by the product of all
 * dimensions. toRecords() turns it into plain records, one per published
 * value, with each dimension's code as a property, so the jobs can group the
 * numbers without knowing the dimension order.
 */
export function toRecords(dataset) {
  const ids = dataset.id;
  const sizes = dataset.size;
  const codes = ids.map((id) => {
    const index = dataset.dimension[id].category.index;
    const list = [];
    for (const [code, position] of Object.entries(index)) list[position] = code;
    return list;
  });
  const records = [];
  for (const [flat, value] of Object.entries(dataset.value ?? {})) {
    if (value === null || value === undefined) continue;
    let rest = Number(flat);
    const record = { value };
    for (let d = ids.length - 1; d >= 0; d -= 1) {
      record[ids[d]] = codes[d][rest % sizes[d]];
      rest = Math.floor(rest / sizes[d]);
    }
    records.push(record);
  }
  return records;
}

export function labels(dataset, dimension) {
  return dataset.dimension[dimension]?.category?.label ?? {};
}

export function nest(records, keys) {
  const root = {};
  for (const record of records) {
    let node = root;
    keys.slice(0, -1).forEach((key) => {
      node[record[key]] ??= {};
      node = node[record[key]];
    });
    node[record[keys.at(-1)]] = record.value;
  }
  return root;
}
