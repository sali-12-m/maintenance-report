package com.campus.maintenance.controllers;

import com.campus.maintenance.models.Role;
import com.campus.maintenance.models.User;
import com.campus.maintenance.services.UserService;
import com.campus.maintenance.utils.ApiException;
import com.campus.maintenance.utils.JsonUtil;
import com.campus.maintenance.utils.SessionUtil.SessionUser;
import com.campus.maintenance.utils.ValidationUtil;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;

/**
 * Handles administrator user management endpoints under /api/admin/users/*.
 */
@WebServlet(urlPatterns = {"/api/admin/users", "/api/admin/users/*"})
public class AdminUserServlet extends BaseServlet {

    private final UserService userService = new UserService();

    private static class AdminCreateUserPayload {
        public String fullName;
        public String email;
        public String password;
        public String phone;
        public String role;
        public Boolean isActive;
    }

    private static class AdminUpdateUserPayload {
        public String fullName;
        public String phone;
        public String role;
        public Boolean isActive;
    }

    private static class AdminStatusPayload {
        public Boolean isActive;
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        SessionUser actor = requireAdmin(req);
        String[] segments = getPathSegments(req);

        if (segments.length == 0) {
            String role = req.getParameter("role");
            Boolean active = ValidationUtil.parseOptionalBoolean(req.getParameter("active"), "active");
            String search = req.getParameter("search");
            execute(() -> {
                List<User> users = userService.listUsers(role, active, search);
                JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK, "Users retrieved.", users);
            });
            return;
        }

        if (segments.length == 1) {
            long userId = ValidationUtil.parsePositiveLong(segments[0], "userId");
            execute(() -> {
                User user = userService.getUserById(userId);
                JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK, "User retrieved.", user);
            });
            return;
        }

        throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Admin user endpoint not found.");
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        requireAdmin(req);
        String[] segments = getPathSegments(req);
        if (segments.length != 0) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Admin user endpoint not found.");
        }
        AdminCreateUserPayload payload = JsonUtil.readJson(req, AdminCreateUserPayload.class);
        execute(() -> {
            User created = userService.createUserByAdmin(
                    payload.fullName, payload.email, payload.password,
                    payload.phone, payload.role, payload.isActive);
            JsonUtil.writeSuccess(resp, HttpServletResponse.SC_CREATED, "User created.", created);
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
        SessionUser actor = requireAdmin(req);
        String[] segments = getPathSegments(req);
        if (segments.length == 0 || segments.length > 2) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Admin user endpoint not found.");
        }

        long targetUserId = ValidationUtil.parsePositiveLong(segments[0], "userId");
        if (segments.length == 1) {
            AdminUpdateUserPayload payload = JsonUtil.readJson(req, AdminUpdateUserPayload.class);
            execute(() -> {
                User updated = userService.updateUserByAdmin(
                        targetUserId, actor.getUserId(),
                        payload.fullName, payload.phone, payload.role, payload.isActive);
                JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK, "User updated.", updated);
            });
            return;
        }

        if ("status".equals(segments[1])) {
            AdminStatusPayload payload = JsonUtil.readJson(req, AdminStatusPayload.class);
            if (payload.isActive == null) {
                throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, "isActive boolean field is required.");
            }
            execute(() -> {
                User updated = userService.setUserActiveStatus(
                        targetUserId, actor.getUserId(), payload.isActive);
                JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK, "User status updated.", updated);
            });
            return;
        }

        throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Admin user endpoint not found.");
    }

    private SessionUser requireAdmin(HttpServletRequest req) {
        SessionUser actor = requireAuthenticatedUser(req);
        if (actor.getRole() != Role.ADMIN) {
            throw new ApiException(HttpServletResponse.SC_FORBIDDEN, "Administrator privileges are required.");
        }
        return actor;
    }
}
