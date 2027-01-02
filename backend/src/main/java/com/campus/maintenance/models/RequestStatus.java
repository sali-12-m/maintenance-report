package com.campus.maintenance.models;

import com.campus.maintenance.utils.ApiException;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Lifecycle statuses for maintenance requests.
 */
public enum RequestStatus {
    PENDING,
    ASSIGNED,
    IN_PROGRESS,
    RESOLVED,
    REJECTED;

    public static RequestStatus fromString(String value) {
        if (value == null || value.isBlank()) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, "Status is required.");
        }
        try {
            return RequestStatus.valueOf(value.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                    "Invalid status. Allowed values: PENDING, ASSIGNED, IN_PROGRESS, RESOLVED, REJECTED.");
        }
    }
}
