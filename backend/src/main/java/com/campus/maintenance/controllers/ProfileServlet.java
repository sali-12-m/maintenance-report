package com.campus.maintenance.controllers;

import com.campus.maintenance.models.User;
import com.campus.maintenance.services.UserService;
import com.campus.maintenance.utils.JsonUtil;
import com.campus.maintenance.utils.SessionUtil;
import com.campus.maintenance.utils.SessionUtil.SessionUser;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.IOException;

/**
 * Handles authenticated user profile retrieval and updates at /api/profile.
 */
@WebServlet("/api/profile")
public class ProfileServlet extends BaseServlet {

    private final UserService userService = new UserService();

    private static class UpdateProfilePayload {
        public String fullName;
        public String phone;
        public String currentPassword;
        public String newPassword;
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        SessionUser actor = requireAuthenticatedUser(req);
        execute(() -> {
            User profile = userService.getProfile(actor.getUserId());
            JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK, "Profile retrieved.", profile);
        });
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        handleUpdate(req, resp);
    }

    @Override
    protected void doPatch(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        handleUpdate(req, resp);
    }

    private void handleUpdate(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        SessionUser actor = requireAuthenticatedUser(req);
        UpdateProfilePayload payload = JsonUtil.readJson(req, UpdateProfilePayload.class);
        execute(() -> {
            User updated = userService.updateProfile(
                    actor.getUserId(),
                    payload.fullName,
                    payload.phone,
                    payload.currentPassword,
                    payload.newPassword
            );
            HttpSession session = req.getSession(false);
            if (session != null) {
                session.setAttribute(SessionUtil.ATTR_USER_NAME, updated.getFullName());
            }
            JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK, "Profile updated.", updated);
        });
    }
}
