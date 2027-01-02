package com.campus.maintenance.models;

import com.campus.maintenance.utils.ApiException;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Priority levels for maintenance requests.
 */
public enum Priority {
    LOW,
    MEDIUM,
    HIGH,
    URGENT;

    public static Priority fromString(String value) {
        if (value == null || value.isBlank()) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, "Priority is required.");
        }
        try {
            return Priority.valueOf(value.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                    "Invalid priority. Allowed values: LOW, MEDIUM, HIGH, URGENT.");
        }
    }
}
