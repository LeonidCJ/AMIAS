import React from 'react';

export interface PasswordConfirmStatus {
  hasMismatch: boolean;
  isMatched: boolean;
  inlineFeedback?: { type: 'error' | 'success'; text: string };
}

/**
 * Evaluates live match feedback between a password and its confirmation field.
 */
export function getPasswordConfirmStatus(
  password: string,
  confirmPassword: string,
): PasswordConfirmStatus {
  if (!confirmPassword) {
    return { hasMismatch: false, isMatched: false };
  }
  if (password !== confirmPassword) {
    return {
      hasMismatch: true,
      isMatched: false,
      inlineFeedback: { type: 'error', text: 'Las contraseñas no coinciden.' },
    };
  }
  if (password.trim().length >= 6) {
    return {
      hasMismatch: false,
      isMatched: true,
      inlineFeedback: { type: 'success', text: 'Las contraseñas coinciden.' },
    };
  }
  return { hasMismatch: false, isMatched: false };
}

/**
 * Returns a Spanish error message if password or confirmation is invalid before submission.
 */
export function validateConfirmedPassword(
  password: string,
  confirmPassword: string,
  required: boolean,
): string | null {
  const hasAnyValue = password.length > 0 || confirmPassword.length > 0;
  if (!required && !hasAnyValue) {
    return null;
  }
  if (password.trim().length < 6) {
    return 'La contraseña debe tener al menos 6 caracteres válidos.';
  }
  if (!confirmPassword) {
    return 'Repite la contraseña para confirmar.';
  }
  if (password !== confirmPassword) {
    return 'Las contraseñas no coinciden. Verifica ambas antes de continuar.';
  }
  return null;
}
