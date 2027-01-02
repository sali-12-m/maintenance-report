package com.campus.maintenance.controllers;

import com.campus.maintenance.models.User;
import com.campus.maintenance.services.AuthService;
import com.campus.maintenance.utils.ApiException;
import com.campus.maintenance.utils.JsonUtil;
import com.campus.maintenance.utils.SessionUtil;
import com.campus.maintenance.utils.SessionUtil.SessionUser;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

/**
 * Handles registration, login, session lookup, and logout under /api/auth/*.
 */
@WebServlet("/api/auth/*")
public class AuthServlet extends BaseServlet {

    private final AuthService authService = new AuthService();

    private static class RegisterPayload {
        public String fullName;
        public String email;
        public String password;
        public String phone;
        public String role;
    }

    private static class LoginPayload {
        public String email;
        public String password;
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String[] segments = getPathSegments(req);
        if (segments.length != 1 || !"me".equals(segments[0])) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Authentication endpoint not found.");
        }

        SessionUser sessionUser = SessionUtil.getSessionUser(req);
        if (sessionUser == null) {
            throw new ApiException(HttpServletResponse.SC_UNAUTHORIZED, "Not authenticated.");
        }

        execute(() -> {
            User currentUser = authService.getCurrentActiveUser(sessionUser.getUserId());
            JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK, "Authenticated user.", currentUser);
        });
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String[] segments = getPathSegments(req);
        if (segments.length != 1) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Authentication endpoint not found.");
        }

        switch (segments[0]) {
            case "register" -> handleRegister(req, resp);
            case "login" -> handleLogin(req, resp);
            case "logout" -> handleLogout(req, resp);
            default -> throw new ApiException(HttpServletResponse.SC_NOT_FOUND,
                    "Authentication endpoint not found.");
        }
    }

    private void handleRegister(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        RegisterPayload payload = JsonUtil.readJson(req, RegisterPayload.class);
        execute(() -> {
            User created = authService.register(
                    payload.fullName, payload.email, payload.password, payload.phone, payload.role);
            JsonUtil.writeSuccess(resp, HttpServletResponse.SC_CREATED,
                    "Account registered successfully.", created);
        });
    }

    private void handleLogin(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        LoginPayload payload = JsonUtil.readJson(req, LoginPayload.class);
        execute(() -> {
            User user = authService.login(payload.email, payload.password);
            SessionUtil.createAuthenticatedSession(req, user);
            JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK, "Login successful.", user);
        });
    }

    private void handleLogout(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        SessionUtil.invalidateSession(req, resp);
        JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK, "Logged out successfully.", null);
    }
}
