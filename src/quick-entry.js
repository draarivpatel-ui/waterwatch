import { CHEMICALS } from './engine.js';

// The quick entry screens one typed sample. It writes a CSV row that carries
// only the three columns below, so every other reading stays unreported and is
// never replaced by zero.
const COLUMNS = Object.freeze([
  ['lead', 'lead_ppb'],
  ['nitrate', 'nitrate_mg_l_as_n'],
  ['pfoa', 'pfoa_ppt'],
]);

export const QUICK_ENTRY_FIELDS = Object.freeze(COLUMNS.map(([id, column]) => {
  const { label, unit, limit, kind } = CHEMICALS.find(item => item.id === id);
  return Object.freeze({ id, column, label, unit, limit, kind });
}));

export const QUICK_ENTRY_TAP = 'Quick entry';

const DECIMAL = /^[0-9]{1,9}(?:\.[0-9]{1,12})?$/;

// Returns { csv, errors }. csv is null when a field is neither blank nor an
// unsigned decimal, or when all three fields are blank. Each error uses the
// shape the import reporter already reads: { row, field, message }.
export function quickEntryCsv(input) {
  const cells = [];
  const errors = [];
  for (const { id, column, label, unit } of QUICK_ENTRY_FIELDS) {
    const raw = String(input?.[id] ?? '').trim();
    if (raw === '' || DECIMAL.test(raw)) {
      cells.push(raw);
      continue;
    }
    const shown = raw.length > 60 ? `${raw.slice(0, 60)}...` : raw;
    errors.push({
      row: 2,
      field: column,
      message: `"${shown}" is not a decimal value in ${unit} for ${label}. Use an unsigned value such as 12.4, or leave the field blank.`,
    });
  }
  if (errors.length === 0 && cells.every(cell => cell === '')) {
    errors.push({ row: 2, field: null, message: 'Enter at least one value, or pick a scenario above.' });
  }
  if (errors.length > 0) return { csv: null, errors };
  const header = ['tap', ...QUICK_ENTRY_FIELDS.map(field => field.column)];
  return { csv: `${header.join(',')}\n${QUICK_ENTRY_TAP},${cells.join(',')}`, errors };
}
