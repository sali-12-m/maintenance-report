package com.campus.maintenance.utils;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Shared Jackson JSON serialization and HTTP response helpers.
 */
public final class JsonUtil {

    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper()
            .configure(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS, false)
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

    private JsonUtil() {
    }

    public static <T> T readJson(HttpServletRequest request, Class<T> type) throws IOException {
        StringBuilder body = new StringBuilder();
        try (BufferedReader reader = request.getReader()) {
            String line;
            while ((line = reader.readLine()) != null) {
                body.append(line);
            }
        }
        String raw = body.toString().trim();
        if (raw.isEmpty()) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, "Request body is required.");
        }
        try {
            return OBJECT_MAPPER.readValue(raw, type);
        } catch (JsonProcessingException e) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, "Invalid JSON request body.");
        }
    }

    public static void writeSuccess(HttpServletResponse response, int status, String message, Object data)
            throws IOException {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("success", true);
        if (message != null && !message.isBlank()) {
            payload.put("message", message);
        }
        if (data != null) {
            payload.put("data", data);
        }
        writeJson(response, status, payload);
    }

    public static void writeError(HttpServletResponse response, int status, String message)
            throws IOException {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("success", false);
        payload.put("message", message);
        writeJson(response, status, payload);
    }

    public static void writeJson(HttpServletResponse response, int status, Object body)
            throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        OBJECT_MAPPER.writeValue(response.getWriter(), body);
    }
}
