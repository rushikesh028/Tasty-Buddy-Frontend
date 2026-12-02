export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());

export function validatePassword(v) {
  if (!v) return 'Password is required.';
  if (v.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return 'Include at least one letter and one number.';
  return '';
}

export const isPhone = (v) => /^[6-9]\d{9}$/.test(String(v).replace(/[\s-]/g, ''));
export const isPincode = (v) => /^\d{6}$/.test(String(v).trim());
