import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { count, eq, or } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { administrators, profiles } from '../db/schema.ts';

export interface AdminRecord {
  id: string;
  email: string;
  role: string;
  fullName: string | null;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  adminUser?: AdminRecord;
}

function getEnvAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS || '';
  return raw
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export async function syncProfile(decoded: DecodedIdToken) {
  const email = (decoded.email || '').toLowerCase();
  const fullName = typeof decoded.name === 'string' ? decoded.name : null;
  const avatarUrl = typeof decoded.picture === 'string' ? decoded.picture : null;

  const [profile] = await db
    .insert(profiles)
    .values({
      uid: decoded.uid,
      email,
      fullName,
      avatarUrl,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: profiles.uid,
      set: {
        email,
        fullName,
        avatarUrl,
        updatedAt: new Date(),
      },
    })
    .returning();

  return profile;
}

export const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty authentication token.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    await syncProfile(decoded);
    next();
  } catch (error) {
    console.error('Firebase ID token verification failed:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid or expired authentication token.' });
  }
};

export async function findAdminForUser(decoded: DecodedIdToken): Promise<AdminRecord | null> {
  const email = (decoded.email || '').toLowerCase();
  const envAdmins = getEnvAdminEmails();

  const existing = await db
    .select()
    .from(administrators)
    .where(or(eq(administrators.uid, decoded.uid), eq(administrators.email, email)))
    .limit(1);

  if (existing.length > 0) {
    const adminRow = existing[0];
    if (!adminRow.isActive) {
      return null;
    }
    if (!adminRow.uid || adminRow.uid !== decoded.uid) {
      await db
        .update(administrators)
        .set({ uid: decoded.uid, fullName: adminRow.fullName || decoded.name || null })
        .where(eq(administrators.id, adminRow.id));
    }
    return {
      id: adminRow.id,
      email: adminRow.email,
      role: adminRow.role,
      fullName: adminRow.fullName,
    };
  }

  if (email && envAdmins.includes(email)) {
    const profile = await syncProfile(decoded);
    const [created] = await db
      .insert(administrators)
      .values({
        profileId: profile.id,
        uid: decoded.uid,
        email,
        fullName: decoded.name || null,
        role: 'super_admin',
        isActive: true,
      })
      .onConflictDoUpdate({
        target: administrators.email,
        set: { uid: decoded.uid, isActive: true },
      })
      .returning();

    return {
      id: created.id,
      email: created.email,
      role: created.role,
      fullName: created.fullName,
    };
  }

  return null;
}

export const requireAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized.' });
    return;
  }

  try {
    const adminUser = await findAdminForUser(req.user);
    if (!adminUser) {
      res.status(403).json({ error: 'Forbidden: Administrator privileges required.' });
      return;
    }
    req.adminUser = adminUser;
    next();
  } catch (error) {
    console.error('Admin verification failed:', error);
    res.status(500).json({ error: 'Failed to verify administrator access.' });
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.adminUser) {
      res.status(403).json({ error: 'Forbidden: Administrator context missing.' });
      return;
    }
    if (!allowedRoles.includes(req.adminUser.role)) {
      res.status(403).json({ error: 'Forbidden: Your role does not permit this action.' });
      return;
    }
    next();
  };
};

export async function getAdminCount(): Promise<number> {
  const [{ value }] = await db.select({ value: count() }).from(administrators);
  return Number(value);
}
