/**
 * Validaciones de contraseña del lado del cliente
 * Debe coincidir con las validaciones del backend
 */

export const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[@#$%^&+=!*_-]).*$/

export const PASSWORD_REQUIREMENTS = {
  minLength: 12,
  hasUppercase: /[A-Z]/,
  hasLowercase: /[a-z]/,
  hasNumber: /[0-9]/,
  hasSymbol: /[@#$%^&+=!*_-]/,
}

export interface PasswordValidationResult {
  isValid: boolean
  errors: string[]
}

/**
 * Valida una contraseña contra los requisitos
 */
export function validatePassword(password: string): PasswordValidationResult {
  const errors: string[] = []

  if (!password) {
    errors.push('Contraseña es requerida')
    return { isValid: false, errors }
  }

  if (password.length < PASSWORD_REQUIREMENTS.minLength) {
    errors.push(`Mínimo ${PASSWORD_REQUIREMENTS.minLength} caracteres`)
  }

  if (!PASSWORD_REQUIREMENTS.hasUppercase.test(password)) {
    errors.push('Debe contener al menos una mayúscula (A-Z)')
  }

  if (!PASSWORD_REQUIREMENTS.hasLowercase.test(password)) {
    errors.push('Debe contener al menos una minúscula (a-z)')
  }

  if (!PASSWORD_REQUIREMENTS.hasNumber.test(password)) {
    errors.push('Debe contener al menos un número (0-9)')
  }

  if (!PASSWORD_REQUIREMENTS.hasSymbol.test(password)) {
    errors.push('Debe contener un símbolo: @#$%^&+=!*_-')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

/**
 * Calcula la fortaleza de una contraseña (visual feedback)
 */
export function getPasswordStrength(password: string): 'weak' | 'fair' | 'good' | 'strong' {
  if (!password) return 'weak'

  let strength = 0

  if (password.length >= PASSWORD_REQUIREMENTS.minLength) strength++
  if (PASSWORD_REQUIREMENTS.hasUppercase.test(password)) strength++
  if (PASSWORD_REQUIREMENTS.hasLowercase.test(password)) strength++
  if (PASSWORD_REQUIREMENTS.hasNumber.test(password)) strength++
  if (PASSWORD_REQUIREMENTS.hasSymbol.test(password)) strength++

  if (strength <= 2) return 'weak'
  if (strength === 3) return 'fair'
  if (strength === 4) return 'good'
  return 'strong'
}

export const STRENGTH_COLORS = {
  weak: 'bg-red-500',
  fair: 'bg-orange-500',
  good: 'bg-yellow-500',
  strong: 'bg-green-500',
}
