/**
 * Auth utilities — localStorage-based user persistence (no server required)
 */

export interface TrueGreenUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  joinedAt: string;
  quizScore: number;
  quizBadge: string;
}

const USERS_KEY = 'truegreen_users';
const SESSION_KEY = 'truegreen_session';

function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

function loadUsers(): Record<string, TrueGreenUser> {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveUsers(users: Record<string, TrueGreenUser>) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function registerUser(
  name: string,
  email: string,
  password: string
): { ok: boolean; error?: string; user?: TrueGreenUser } {
  const users = loadUsers();
  const key = email.toLowerCase().trim();

  if (users[key]) {
    return { ok: false, error: 'An account with this email already exists. Please sign in.' };
  }

  const user: TrueGreenUser = {
    id: Math.random().toString(36).slice(2),
    name: name.trim(),
    email: key,
    passwordHash: simpleHash(password),
    joinedAt: new Date().toISOString(),
    quizScore: 0,
    quizBadge: 'Eco Trainee 🌱',
  };

  users[key] = user;
  saveUsers(users);
  localStorage.setItem(SESSION_KEY, key);
  return { ok: true, user };
}

export function loginUser(
  email: string,
  password: string
): { ok: boolean; error?: string; user?: TrueGreenUser } {
  const users = loadUsers();
  const key = email.toLowerCase().trim();
  const user = users[key];

  if (!user) {
    return { ok: false, error: 'No account found with this email. Please create a profile.' };
  }

  if (user.passwordHash !== simpleHash(password)) {
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }

  localStorage.setItem(SESSION_KEY, key);
  return { ok: true, user };
}

export function socialLoginUser(
  provider: 'google' | 'apple'
): { ok: boolean; user: TrueGreenUser } {
  const users = loadUsers();
  const profiles = {
    google: { name: 'Alex Green (Google)', email: 'alex.green@gmail.com' },
    apple: { name: 'Jordan Eco (Apple)', email: 'jordan.eco@icloud.com' },
  };

  const profile = profiles[provider];
  const key = profile.email.toLowerCase().trim();

  let user = users[key];
  if (!user) {
    user = {
      id: Math.random().toString(36).slice(2),
      name: profile.name,
      email: key,
      passwordHash: 'social_oauth_session',
      joinedAt: new Date().toISOString(),
      quizScore: 0,
      quizBadge: 'Eco Pioneer 🌟',
    };
    users[key] = user;
    saveUsers(users);
  }

  localStorage.setItem(SESSION_KEY, key);
  return { ok: true, user };
}

export function getSessionUser(): TrueGreenUser | null {
  const key = localStorage.getItem(SESSION_KEY);
  if (!key) return null;
  const users = loadUsers();
  return users[key] || null;
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}

export function updateUserQuiz(score: number, badge: string) {
  const key = localStorage.getItem(SESSION_KEY);
  if (!key) return;
  const users = loadUsers();
  if (users[key]) {
    users[key].quizScore = score;
    users[key].quizBadge = badge;
    saveUsers(users);
  }
}
