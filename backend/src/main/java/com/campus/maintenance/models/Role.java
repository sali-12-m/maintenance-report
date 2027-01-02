package com.campus.maintenance.models;

import com.campus.maintenance.utils.ApiException;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Supported user roles in CMRMS.
 */
public enum Role {
    STUDENT,
    STAFF,
    ADMIN,
    MAINTENANCE;

    public static Role fromString(String value) {
        if (value == null || value.isBlank()) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, "Role is required.");
        }
        try {
            return Role.valueOf(value.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                    "Invalid role. Allowed values: STUDENT, STAFF, ADMIN, MAINTENANCE.");
        }
    }
}
