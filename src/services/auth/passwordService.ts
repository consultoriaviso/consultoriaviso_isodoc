
/**
 * Password-related utilities
 */
const toHex = (buffer: ArrayBuffer): string => {
  const bytes = new Uint8Array(buffer)
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('')
}

const sha256 = async (text: string): Promise<string> => {
  const enc = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', enc)
  return toHex(digest)
}

const timingSafeEqual = (a: string, b: string): boolean => {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

export const verifyPassword = async (plainPassword: string, hashedPassword: string): Promise<boolean> => {
  try {
    const candidate = await sha256(plainPassword)
    return timingSafeEqual(candidate, hashedPassword)
  } catch (error) {
    console.error('Error comparing passwords:', error);
    return false;
  }
};

export const hashPassword = async (password: string): Promise<string> => {
  const hash = await sha256(password)
  return hash
};
