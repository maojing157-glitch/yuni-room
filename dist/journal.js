// Each entry is a separate record so writes in other tabs cannot replace a whole collection.
const prefix = 'yuni.salon.v1.';
function read(id) {
  if (!id.startsWith(prefix)) throw Error('Invalid entry');
  const raw = localStorage.getItem(id);
  if (!raw) return null;
  const data = JSON.parse(raw);
  if (typeof data.text !== 'string' || !Number.isFinite(data.at)) throw Error('Invalid data');
  return { id, text: data.text, at: data.at };
}
export function list(query = '') {
  const key = query.trim().toLowerCase();
  return Object.keys(localStorage).filter(id => id.startsWith(prefix))
    .map(read).filter(e => e && e.text.toLowerCase().includes(key)).sort((a,b) => b.at - a.at);
}
export function save(text, original) {
  text = text.trim();
  if (!text || text.length > 4000) throw Error('Empty or too long');
  if (original && read(original.id)?.text !== original.text) throw Error('Conflict');
  const id = original?.id ?? prefix + crypto.randomUUID();
  localStorage.setItem(id, JSON.stringify({text, at: Date.now()}));
  return read(id);
}
export function remove(original) {
  if (read(original.id)?.text !== original.text) throw Error('Conflict');
  localStorage.removeItem(original.id);
}
