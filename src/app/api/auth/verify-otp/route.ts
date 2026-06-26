import { NextRequest, NextResponse } from 'next/server';
import { createSession, verifyOTP, findUserByEmail } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { email, otp } = await request.json();

    if (!email || !otp || otp.length !== 6) {
      return NextResponse.json({ error: 'Valid email and 6-digit OTP required' }, { status: 400 });
    }

    const isValid = await verifyOTP(email, otp);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    await createSession(user.id, user.email);

    return NextResponse.json({ message: 'Login successful' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}