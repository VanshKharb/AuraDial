import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import crypto from 'crypto';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET!;

export interface Session {
  userId: string;
  email: string;
  expires: Date;
}

export async function createSession(userId: string, email: string) {
  const token = jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: '7d' });
  (await cookies()).set('auth-token', token, { 
    httpOnly: true, 
    secure: process.env.NODE_ENV === 'production', 
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 
  });
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get('auth-token')?.value;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; email: string };
    return { ...decoded, expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) };
  } catch {
    return null;
  }
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hashedPassword: string) {
  return bcrypt.compare(password, hashedPassword); 
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export async function createUser(email: string, password?: string) {
  const hashedPassword = password ? await hashPassword(password) : null;
  return prisma.user.create({
    data: { email, password: hashedPassword },
  });
}

export async function storeOTP(userId: string, otp: string) {
  const expiry = new Date(Date.now() + 5 * 60 * 1000); // 5 min
  await prisma.user.update({
    where: { id: userId },
    data: { otp, otpExpiry: expiry },
  });
}

export async function verifyOTP(email: string, otp: string): Promise<boolean> {
  const user = await findUserByEmail(email);
  if (!user || !user.otp || user.otp !== otp || new Date() > (user.otpExpiry ?? new Date(0))) {
    return false;
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { otp: null, otpExpiry: null },
  });
  return true;
}