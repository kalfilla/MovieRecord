// Executable design example, never reads or writes media.
export function preview(items, rule) {
  const { kind, system, maxAge, minScore, allow = [], deny = [] } = rule;
  if (!kind || !system || !Number.isFinite(maxAge)) throw Error('Invalid rule');
  return items
    .filter(
      (i) =>
        i.kind === kind &&
        !deny.includes(i.id) &&
        (allow.includes(i.id) ||
          (i.system === system &&
            Number.isFinite(i.age) &&
            i.age <= maxAge &&
            (minScore === undefined || (Number.isFinite(i.score) && i.score >= minScore)))),
    )
    .map((i) => i.id);
}
export function publish(ids) {
  return Object.freeze([...new Set(ids)]);
}
export function canRead(grants, id) {
  return grants.some((snapshot) => snapshot.includes(id));
}
export function names(items, folders = true) {
  const used = new Set();
  return items.map(({ title, year, extension }) => {
    if (
      !title ||
      /[<>:"/\\|?*\x00-\x1f]/.test(title) ||
      !Number.isInteger(year) ||
      !/^[a-z0-9]+$/i.test(extension)
    )
      throw Error('Review metadata');
    const base = title + ' (' + year + ')';
    const path = (folders ? base + '/' : '') + base + '.' + extension;
    const key = path.normalize('NFC').toLowerCase();
    if (used.has(key)) throw Error('Collision: review versions');
    used.add(key);
    return path;
  });
}
