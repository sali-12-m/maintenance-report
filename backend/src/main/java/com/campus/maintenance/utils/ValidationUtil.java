package com.campus.maintenance.utils;

import jakarta.servlet.http.HttpServletResponse;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeParseException;
import java.util.regex.Pattern;

/**
 * Input validation and parsing utilities for API payloads and query parameters.
 */
public final class ValidationUtil {

    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"
    );
    private static final Pattern PHONE_PATTERN = Pattern.compile(
            "^[0-9+()\\-\\s]{5,20}$"
    );

    private ValidationUtil() {
    }

    public static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    public static String requireNonBlank(String value, String fieldName, int maxLength) {
        String trimmed = trimToNull(value);
        if (trimmed == null) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, fieldName + " is required.");
        }
        if (trimmed.length() > maxLength) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                    fieldName + " must not exceed " + maxLength + " characters.");
        }
        return trimmed;
    }

    public static String validateEmail(String email) {
        String normalized = requireNonBlank(email, "Email", 150).toLowerCase();
        if (!EMAIL_PATTERN.matcher(normalized).matches()) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, "Invalid email address format.");
        }
        return normalized;
    }

    public static String validateOptionalPhone(String phone) {
        String trimmed = trimToNull(phone);
        if (trimmed == null) {
            return null;
        }
        if (!PHONE_PATTERN.matcher(trimmed).matches()) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                    "Phone number must be 5 to 20 characters and contain only digits, spaces, +, -, or parentheses.");
        }
        return trimmed;
    }

    public static String validatePassword(String password) {
        if (password == null || password.isBlank()) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, "Password is required.");
        }
        if (password.length() < 8 || password.length() > 128) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                    "Password must be between 8 and 128 characters.");
        }
        return password;
    }

    public static long parsePositiveLong(String raw, String fieldName) {
        String trimmed = trimToNull(raw);
        if (trimmed == null) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, fieldName + " is required.");
        }
        try {
            long value = Long.parseLong(trimmed);
            if (value <= 0) {
                throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                        fieldName + " must be a positive number.");
            }
            return value;
        } catch (NumberFormatException e) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                    fieldName + " must be a valid number.");
        }
    }

    public static Long parseOptionalPositiveLong(String raw, String fieldName) {
        String trimmed = trimToNull(raw);
        if (trimmed == null) {
            return null;
        }
        return parsePositiveLong(trimmed, fieldName);
    }

    public static Boolean parseOptionalBoolean(String raw, String fieldName) {
        String trimmed = trimToNull(raw);
        if (trimmed == null) {
            return null;
        }
        if ("true".equalsIgnoreCase(trimmed)) {
            return Boolean.TRUE;
        }
        if ("false".equalsIgnoreCase(trimmed)) {
            return Boolean.FALSE;
        }
        throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                fieldName + " must be 'true' or 'false'.");
    }

    public static Timestamp parseOptionalDateStart(String raw, String fieldName) {
        String trimmed = trimToNull(raw);
        if (trimmed == null) {
            return null;
        }
        try {
            if (trimmed.length() == 10) {
                return Timestamp.from(LocalDate.parse(trimmed).atStartOfDay(ZoneOffset.UTC).toInstant());
            }
            return Timestamp.from(Instant.parse(trimmed));
        } catch (DateTimeParseException e) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                    fieldName + " must be YYYY-MM-DD or an ISO-8601 UTC timestamp.");
        }
    }

    public static Timestamp parseOptionalDateEnd(String raw, String fieldName) {
        String trimmed = trimToNull(raw);
        if (trimmed == null) {
            return null;
        }
        try {
            if (trimmed.length() == 10) {
                Instant endOfDay = LocalDate.parse(trimmed).plusDays(1)
                        .atStartOfDay(ZoneOffset.UTC).toInstant().minusMillis(1);
                return Timestamp.from(endOfDay);
            }
            return Timestamp.from(Instant.parse(trimmed));
        } catch (DateTimeParseException e) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                    fieldName + " must be YYYY-MM-DD or an ISO-8601 UTC timestamp.");
        }
    }
}
