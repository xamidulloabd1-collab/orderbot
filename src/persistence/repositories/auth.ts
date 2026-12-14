import { db, type User, type Workspace } from '@/persistence/database';

async function hashPassword(password: string): Promise<string> {
  const buf = new TextEncoder().encode(password);
  const hashBuf = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hashBuf))
    .map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function register(input: {
  email: string; password: string; name: string;
}): Promise<{ user: User; workspace: Workspace }> {
  const existing = await db.users.where('email').equals(input.email).first();
  if (existing) throw new Error('Bu email allaqachon ro\'yxatdan o\'tgan');

  const userId = crypto.randomUUID();
  const workspaceId = crypto.randomUUID();
  const now = new Date();

  const user: User = {
    id: userId,
    email: input.email,
    name: input.name,
    passwordHash: await hashPassword(input.password),
    workspaceId,
    createdAt: now,
  };

  const workspace: Workspace = {
    id: workspaceId,
    name: `${input.name} workspace`,
    ownerUserId: userId,
    currency: 'UZS',
    timezone: 'Asia/Tashkent',
    createdAt: now,
  };

  await db.transaction('rw', db.users, db.workspaces, async () => {
    await db.users.add(user);
    await db.workspaces.add(workspace);
  });

  localStorage.setItem('orderbot_userId', userId);
  return { user, workspace };
}

export async function login(input: { email: string; password: string }): Promise<User> {
  const user = await db.users.where('email').equals(input.email).first();
  if (!user) throw new Error('Foydalanuvchi topilmadi');
  const hash = await hashPassword(input.password);
  if (hash !== user.passwordHash) throw new Error('Parol noto\'g\'ri');
  localStorage.setItem('orderbot_userId', user.id);
  return user;
}

export async function getCurrentUser(): Promise<User | null> {
  const id = typeof window !== 'undefined' ? localStorage.getItem('orderbot_userId') : null;
  if (!id) return null;
  return (await db.users.get(id)) || null;
}

export function logout(): void {
  localStorage.removeItem('orderbot_userId');
}
