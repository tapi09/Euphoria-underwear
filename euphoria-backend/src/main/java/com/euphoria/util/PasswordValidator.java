package com.euphoria.util;

import lombok.extern.slf4j.Slf4j;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/**
 * ✅ Validador de contraseña robusto
 *
 * Requisitos de contraseña:
 * - Mínimo 8 caracteres (frontend usa 12 para mayor seguridad)
 * - Al menos una mayúscula
 * - Al menos una minúscula
 * - Al menos un número
 * - Al menos un símbolo especial
 *
 * Uso:
 * List<String> errors = PasswordValidator.validate(password);
 * if (errors.isEmpty()) {
 *     // Password válida
 * }
 */
@Slf4j
public class PasswordValidator {

    // Patrones de validación
    private static final int MIN_LENGTH = 8;
    private static final int FRONTEND_MIN_LENGTH = 12;  // Frontend es más estricto
    
    private static final Pattern UPPERCASE = Pattern.compile("[A-Z]");
    private static final Pattern LOWERCASE = Pattern.compile("[a-z]");
    private static final Pattern DIGIT = Pattern.compile("[0-9]");
    private static final Pattern SPECIAL = Pattern.compile("[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>/?]");
    
    // Patrones peligrosos que no permitimos
    private static final Pattern COMMON_PASSWORDS = Pattern.compile(
        "(?i)(password|admin|123456|qwerty|letmein|welcome|monkey|dragon)"
    );

    /**
     * Valida una contraseña
     * @param password Contraseña a validar
     * @return Lista de errores (vacía si válida)
     */
    public static List<String> validate(String password) {
        List<String> errors = new ArrayList<>();

        // Validación nula
        if (password == null || password.trim().isEmpty()) {
            errors.add("Contraseña es requerida");
            return errors;
        }

        password = password.trim();

        // Longitud mínima
        if (password.length() < MIN_LENGTH) {
            errors.add("Contraseña debe tener al menos " + MIN_LENGTH + " caracteres");
        }

        // Mayúscula
        if (!UPPERCASE.matcher(password).find()) {
            errors.add("Debe contener al menos una mayúscula (A-Z)");
        }

        // Minúscula
        if (!LOWERCASE.matcher(password).find()) {
            errors.add("Debe contener al menos una minúscula (a-z)");
        }

        // Número
        if (!DIGIT.matcher(password).find()) {
            errors.add("Debe contener al menos un número (0-9)");
        }

        // Símbolo especial
        if (!SPECIAL.matcher(password).find()) {
            errors.add("Debe contener un símbolo especial: !@#$%^&*()-+=[]{}';:\\|,.<?/");
        }

        // Detectar contraseñas comunes
        if (COMMON_PASSWORDS.matcher(password).find()) {
            errors.add("Contraseña es muy común o predecible");
        }

        // Detectar repeticiones (más de 3 caracteres iguales seguidos)
        if (password.matches(".*([\\w])\\1{2,}.*")) {
            errors.add("No debe contener caracteres repetidos (ej: aaa, 111)");
        }

        // Detectar patrones secuenciales
        if (isSequential(password)) {
            errors.add("No debe contener patrones secuenciales (ej: abc, 123)");
        }

        return errors;
    }

    /**
     * Verifica si la contraseña es válida
     * @param password Contraseña a validar
     * @return true si es válida, false si no
     */
    public static boolean isValid(String password) {
        return validate(password).isEmpty();
    }

    /**
     * Obtiene mensajes de error como string
     * @param password Contraseña a validar
     * @return String con los errores separados por coma
     */
    public static String getErrorMessage(String password) {
        List<String> errors = validate(password);
        if (errors.isEmpty()) {
            return null;
        }
        return String.join(", ", errors);
    }

    /**
     * Detects patrones secuenciales en la contraseña
     * (abc, 123, etc.)
     */
    private static boolean isSequential(String password) {
        for (int i = 0; i < password.length() - 2; i++) {
            char c = password.charAt(i);
            char next1 = password.charAt(i + 1);
            char next2 = password.charAt(i + 2);

            // Check if sequential (e.g., abc, 123)
            if ((next1 == c + 1 && next2 == c + 2) ||
                (next1 == c - 1 && next2 == c - 2)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Genera una contraseña segura de ejemplo
     * Útil para testing
     */
    public static String generateSecureExample() {
        return "SecurePass123!@#";
    }

    /**
     * Log para auditoría de intentos de password inválido
     * NO loguear la password misma por seguridad
     */
    public static void logInvalidAttempt(String email, String reason) {
        log.warn("⚠️  Intento de password inválido - Email: {} - Razón: {}", email, reason);
    }
}
