const USERS_KEY = 'diagnostix_users';
const SESSION_KEY = 'diagnostix_session';
const CLIENTES_KEY = 'diagnostix_clientes';

// ===== AUTH =====
function hashPassword(pwd) {
  // Simple deterministic hash for demo (not for production)
  let hash = 0;
  for (let i = 0; i < pwd.length; i++) {
    hash = ((hash << 5) - hash) + pwd.charCodeAt(i);
    hash |= 0;
  }
  return btoa(`${hash}_${pwd.length}`);
}

export function registerUser({ nome, email, crp, password }) {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  if (users.find(u => u.email === email.toLowerCase())) {
    throw new Error('E-mail já cadastrado.');
  }
  const user = { id: crypto.randomUUID(), nome, email: email.toLowerCase(), crp, password: hashPassword(password), createdAt: new Date().toISOString() };
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  const { password: _, ...safe } = user;
  return safe;
}

export function loginUser({ email, password }) {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const user = users.find(u => u.email === email.toLowerCase());
  if (!user || user.password !== hashPassword(password)) {
    throw new Error('E-mail ou senha incorretos.');
  }
  const { password: _, ...safe } = user;
  const session = { ...safe, token: crypto.randomUUID(), expiresAt: Date.now() + 8 * 60 * 60 * 1000 };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getSession() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!s || Date.now() > s.expiresAt) { clearSession(); return null; }
    return s;
  } catch { return null; }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

// ===== CLIENTES =====
export function getClientes(userId) {
  const all = JSON.parse(localStorage.getItem(CLIENTES_KEY) || '[]');
  return all.filter(c => c.userId === userId);
}

export function saveCliente(userId, cliente) {
  const all = JSON.parse(localStorage.getItem(CLIENTES_KEY) || '[]');
  const idx = all.findIndex(c => c.id === cliente.id);
  const record = { ...cliente, userId, updatedAt: new Date().toISOString() };
  if (idx >= 0) { all[idx] = record; } else { all.push({ ...record, id: crypto.randomUUID(), createdAt: new Date().toISOString() }); }
  localStorage.setItem(CLIENTES_KEY, JSON.stringify(all));
  return record;
}

export function deleteCliente(clienteId) {
  const all = JSON.parse(localStorage.getItem(CLIENTES_KEY) || '[]');
  localStorage.setItem(CLIENTES_KEY, JSON.stringify(all.filter(c => c.id !== clienteId)));
}

export function getCliente(clienteId) {
  const all = JSON.parse(localStorage.getItem(CLIENTES_KEY) || '[]');
  return all.find(c => c.id === clienteId) || null;
}
