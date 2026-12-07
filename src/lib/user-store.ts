import bcrypt from "bcryptjs";
import { asc, eq } from "drizzle-orm";
import { getDb, isNeonConfigured } from "@/db";
import { users, type UserRole } from "@/db/schema";

export interface PublicUserDTO {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

interface InternalUserRecord extends PublicUserDTO {
  passwordHash: string;
}

const DEFAULT_TEACHER_NAME = process.env.TEACHER_NAME?.trim() || "Giáo viên (Admin)";
const DEFAULT_TEACHER_EMAIL = (
  process.env.TEACHER_EMAIL?.trim() || "admin@guitar.vn"
).toLowerCase();
const DEFAULT_TEACHER_PASSWORD =
  process.env.TEACHER_PASSWORD?.trim() || "admin123";

// In-memory demo store when Neon DATABASE_URL is not yet configured
let demoUsers: InternalUserRecord[] | null = null;
let nextDemoUserId = 10;

function ensureDemoUsers(): InternalUserRecord[] {
  if (!demoUsers) {
    const now = new Date().toISOString();
    demoUsers = [
      {
        id: 1,
        name: DEFAULT_TEACHER_NAME,
        email: DEFAULT_TEACHER_EMAIL,
        passwordHash: bcrypt.hashSync(DEFAULT_TEACHER_PASSWORD, 10),
        role: "teacher",
        isActive: true,
        createdAt: now,
      },
      {
        id: 2,
        name: "Học viên mẫu",
        email: "hocvien@guitar.vn",
        passwordHash: bcrypt.hashSync("hocvien123", 10),
        role: "student",
        isActive: true,
        createdAt: now,
      },
    ];
  }
  return demoUsers;
}

function toPublicUser(u: {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date | string;
}): PublicUserDTO {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    isActive: u.isActive,
    createdAt:
      u.createdAt instanceof Date ? u.createdAt.toISOString() : u.createdAt,
  };
}

/**
 * Ensures at least one teacher account exists in Neon on first boot.
 */
async function ensureInitialTeacherInNeon() {
  const db = getDb();
  const existing = await db.select({ id: users.id }).from(users).limit(1);
  if (existing.length === 0) {
    const passwordHash = await bcrypt.hash(DEFAULT_TEACHER_PASSWORD, 10);
    await db
      .insert(users)
      .values({
        name: DEFAULT_TEACHER_NAME,
        email: DEFAULT_TEACHER_EMAIL,
        passwordHash,
        role: "teacher",
        isActive: true,
      })
      .onConflictDoNothing();
  }
}

export async function authenticateUser(
  emailInput: string,
  password: string
): Promise<
  | { ok: true; user: PublicUserDTO }
  | { ok: false; reason: "invalid" | "disabled" }
> {
  const email = emailInput.trim().toLowerCase();
  if (!email || !password) {
    return { ok: false, reason: "invalid" };
  }

  if (!isNeonConfigured()) {
    const list = ensureDemoUsers();
    const found = list.find((u) => u.email === email);
    if (!found) return { ok: false, reason: "invalid" };
    const match = await bcrypt.compare(password, found.passwordHash);
    if (!match) return { ok: false, reason: "invalid" };
    if (!found.isActive) return { ok: false, reason: "disabled" };
    return { ok: true, user: toPublicUser(found) };
  }

  await ensureInitialTeacherInNeon();
  const db = getDb();
  const [found] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!found) return { ok: false, reason: "invalid" };
  const match = await bcrypt.compare(password, found.passwordHash);
  if (!match) return { ok: false, reason: "invalid" };
  if (!found.isActive) return { ok: false, reason: "disabled" };

  return { ok: true, user: toPublicUser(found) };
}

export async function findUserById(id: number): Promise<PublicUserDTO | null> {
  if (!isNeonConfigured()) {
    const list = ensureDemoUsers();
    const found = list.find((u) => u.id === id);
    return found ? toPublicUser(found) : null;
  }

  const db = getDb();
  const [found] = await db
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  return found ? toPublicUser(found) : null;
}

export async function listAllUsers(): Promise<{
  storageMode: "neon" | "demo";
  users: PublicUserDTO[];
}> {
  if (!isNeonConfigured()) {
    return {
      storageMode: "demo",
      users: ensureDemoUsers().map(toPublicUser),
    };
  }

  await ensureInitialTeacherInNeon();
  const db = getDb();
  const rows = await db.select().from(users).orderBy(asc(users.id));
  return {
    storageMode: "neon",
    users: rows.map(toPublicUser),
  };
}

export async function createUserAccount(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<
  | { ok: true; user: PublicUserDTO; storageMode: "neon" | "demo" }
  | { ok: false; error: string }
> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;
  const role: UserRole = input.role === "teacher" ? "teacher" : "student";

  if (!name || !email || password.length < 6) {
    return {
      ok: false,
      error: "Vui lòng nhập đầy đủ họ tên, tài khoản/email và mật khẩu (tối thiểu 6 ký tự).",
    };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  if (!isNeonConfigured()) {
    const list = ensureDemoUsers();
    if (list.some((u) => u.email === email)) {
      return { ok: false, error: "Email / tên đăng nhập này đã tồn tại." };
    }
    const created: InternalUserRecord = {
      id: nextDemoUserId++,
      name,
      email,
      passwordHash,
      role,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    list.push(created);
    return { ok: true, user: toPublicUser(created), storageMode: "demo" };
  }

  const db = getDb();
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing.length > 0) {
    return { ok: false, error: "Email / tên đăng nhập này đã tồn tại." };
  }

  const [row] = await db
    .insert(users)
    .values({
      name,
      email,
      passwordHash,
      role,
      isActive: true,
    })
    .returning();

  return { ok: true, user: toPublicUser(row), storageMode: "neon" };
}

export async function updateUserAccount(
  id: number,
  patch: {
    isActive?: boolean;
    role?: UserRole;
    newPassword?: string;
    name?: string;
  }
): Promise<PublicUserDTO | null> {
  const newHash =
    patch.newPassword && patch.newPassword.length >= 6
      ? await bcrypt.hash(patch.newPassword, 10)
      : undefined;

  if (!isNeonConfigured()) {
    const list = ensureDemoUsers();
    const target = list.find((u) => u.id === id);
    if (!target) return null;
    if (typeof patch.isActive === "boolean") target.isActive = patch.isActive;
    if (patch.role === "teacher" || patch.role === "student")
      target.role = patch.role;
    if (patch.name?.trim()) target.name = patch.name.trim();
    if (newHash) target.passwordHash = newHash;
    return toPublicUser(target);
  }

  const db = getDb();
  const values: Partial<typeof users.$inferInsert> = {};
  if (typeof patch.isActive === "boolean") values.isActive = patch.isActive;
  if (patch.role === "teacher" || patch.role === "student")
    values.role = patch.role;
  if (patch.name?.trim()) values.name = patch.name.trim();
  if (newHash) values.passwordHash = newHash;

  const [row] = await db
    .update(users)
    .set(values)
    .where(eq(users.id, id))
    .returning();

  return row ? toPublicUser(row) : null;
}

export async function deleteUserAccount(id: number): Promise<boolean> {
  if (!isNeonConfigured()) {
    const list = ensureDemoUsers();
    const idx = list.findIndex((u) => u.id === id);
    if (idx === -1) return false;
    list.splice(idx, 1);
    return true;
  }

  const db = getDb();
  await db.delete(users).where(eq(users.id, id));
  return true;
}
