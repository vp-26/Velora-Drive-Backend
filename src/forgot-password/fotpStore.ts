const otpMap: Map<string, string> = new Map();

export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function saveOtp(email: string, otp: string): void {
  otpMap.set(email, otp);
}

export function verifyOtp(email: string, otp: string): boolean {
  return otpMap.get(email) === otp;
}
