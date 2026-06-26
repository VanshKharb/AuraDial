import { NextRequest, NextResponse } from 'next/server';
import { sendOTP } from '@/lib/nodemailer';
import { findUserByEmail, createUser, storeOTP } from '@/lib/auth';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email required' }, { status: 400 });
    }

    let user = await findUserByEmail(email);
    if (!user) {
      user = await createUser(email); // No password for OTP-only
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    await storeOTP(user.id, otp);
    await sendOTP(email, otp);

    return NextResponse.json({ message: 'OTP sent successfully' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to send OTP' }, { status: 500 });
  }
}