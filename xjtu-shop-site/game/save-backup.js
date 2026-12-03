export const maxSaveBackupBytes = 2 * 1024 * 1024;

const format = 'flip-archive-save';
const version = 1;

export function encodeSaveBackup(records) {
  return JSON.stringify({ format, version, records });
}

function isSaveValue(value) {
  if (typeof value !== 'string' || /[^A-Za-z0-9_.,:+{}\[\]"-]/.test(value)) return false;
  if (!/[{}\[\]"]/.test(value)) return Math.abs(Number(value)) !== Infinity;
  if (!value.startsWith('{') && !value.startsWith('[')) return false;

  try {
    JSON.parse(value, (_, item) => {
      if (typeof item === 'number' && !Number.isFinite(item)) throw new RangeError('Invalid save number');
      return item;
    });
    return true;
  } catch {
    return false;
  }
}

export function parseSaveBackup(raw, isGameKey) {
  if (typeof raw !== 'string' || raw.length > maxSaveBackupBytes
    || new TextEncoder().encode(raw).length > maxSaveBackupBytes) return null;

  let backup;
  try {
    backup = JSON.parse(raw);
  } catch {
    return null;
  }

  if (backup?.format !== format || backup.version !== version) return null;
  const { records } = backup;
  if (!records || typeof records !== 'object' || Array.isArray(records)) return null;
  return Object.entries(records).every(([key, value]) => isGameKey(key) && isSaveValue(value)) ? records : null;
}

export function readSaveRecords(storage, isGameKey) {
  const entries = [];
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key === null || !isGameKey(key)) continue;
    const value = storage.getItem(key);
    if (value !== null) entries.push([key, value]);
  }
  return Object.fromEntries(entries);
}

export function replaceSaveRecords(storage, records, isGameKey) {
  const previous = new Map(Object.entries(readSaveRecords(storage, isGameKey)));
  const next = new Map();
  for (const [key, value] of Object.entries(records)) {
    if (!isGameKey(key)) throw new TypeError('Unknown save key');
    if (typeof value !== 'string') throw new TypeError('Expected a string save value');
    next.set(key, value);
  }

  const changed = [...new Set([...previous.keys(), ...next.keys()])]
    .filter((key) => previous.get(key) !== next.get(key));
  const attempted = new Set();

  try {
    for (const key of changed) {
      if (!previous.has(key)) continue;
      storage.removeItem(key);
      attempted.add(key);
    }
    for (const key of changed) {
      if (!next.has(key)) continue;
      storage.setItem(key, next.get(key));
      attempted.add(key);
    }
  } catch (error) {
    const errors = [error];
    for (const key of attempted) {
      try {
        storage.removeItem(key);
      } catch (rollbackError) {
        errors.push(rollbackError);
      }
    }
    for (const key of attempted) {
      if (!previous.has(key)) continue;
      try {
        storage.setItem(key, previous.get(key));
      } catch (rollbackError) {
        errors.push(rollbackError);
      }
    }
    if (errors.length > 1) throw new AggregateError(errors, 'Save replacement and rollback failed');
    throw error;
  }
}
