export function validatePassword(password: string): string | null {
  if (password.length < 8) return "At least 8 characters";
  if (!/[A-Z]/.test(password)) return "Include an uppercase letter";
  if (!/[a-z]/.test(password)) return "Include a lowercase letter";
  if (!/[^A-Za-z0-9]/.test(password)) return "Include a symbol";
  return null;
}
