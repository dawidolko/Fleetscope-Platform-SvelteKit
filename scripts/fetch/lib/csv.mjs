/*
 * Parser for the monthly CEPiK statistics published as CSV on dane.gov.pl.
 *
 * The files changed shape over the years: Windows-1250 or UTF-8, a pipe,
 * semicolon or comma as the separator, months named "2014.01" or "styczeń",
 * an optional TERYT column, and thousands written with a space. This module
 * reads all of them into one form: a label, an optional code and twelve
 * monthly values, where null means the month was not published yet.
 */
export function decodeText(bytes) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^\uFEFF/, '');
  } catch {
    return new TextDecoder('windows-1250').decode(bytes);
  }
}

function detectSeparator(headerLine) {
  const counts = ['|', ';', ',', '\t'].map((separator) => [
    separator,
    headerLine.split(separator).length,
  ]);
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0][0];
}

function parseNumber(cell) {
  const cleaned = String(cell ?? '').replace(/[\s\u00a0"]/g, '');
  if (cleaned === '') return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : Number.NaN;
}

export function parseMonthlyTable(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.replace(/[|;,\t\s]/g, '') !== '');
  if (lines.length < 2) throw new Error('The table has no data rows.');
  const separator = detectSeparator(lines[0]);
  const header = lines[0].split(separator).map((cell) => cell.trim());
  const codeColumn = header.findIndex((cell) => /^teryt$/i.test(cell));
  const firstMonth = codeColumn === -1 ? 1 : codeColumn + 1;
  const monthCount = Math.min(12, header.slice(firstMonth).filter((cell) => cell !== '').length);
  if (monthCount !== 12) throw new Error(`Expected 12 month columns, found ${monthCount}.`);

  const rows = lines.slice(1).map((line) => {
    const cells = line.split(separator);
    const values = [];
    for (let month = 0; month < 12; month += 1) {
      const value = parseNumber(cells[firstMonth + month]);
      if (Number.isNaN(value)) {
        throw new Error(`Not a number in row "${cells[0]}", month ${month + 1}.`);
      }
      values.push(value);
    }
    return {
      label: cells[0].trim(),
      code: codeColumn === -1 ? null : cells[codeColumn].trim(),
      values,
    };
  });

  const published = Array.from({ length: 12 }, (_, month) =>
    rows.some((row) => row.values[month] !== null),
  );
  for (const row of rows) {
    row.values = row.values.map((value, month) => (published[month] ? (value ?? 0) : null));
  }
  return { rows, publishedMonths: published.filter(Boolean).length };
}
