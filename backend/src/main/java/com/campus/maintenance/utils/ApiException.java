package com.campus.maintenance.utils;

/**
 * Runtime exception carrying an HTTP status code and client-safe message.
 */
public class ApiException extends RuntimeException {

    private final int statusCode;

    public ApiException(int statusCode, String message) {
        super(message);
        this.statusCode = statusCode;
    }

    public int getStatusCode() {
        return statusCode;
    }
}
