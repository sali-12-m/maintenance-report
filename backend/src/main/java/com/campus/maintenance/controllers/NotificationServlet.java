package com.campus.maintenance.controllers;

import com.campus.maintenance.services.NotificationService;
import com.campus.maintenance.utils.ApiException;
import com.campus.maintenance.utils.JsonUtil;
import com.campus.maintenance.utils.SessionUtil.SessionUser;
import com.campus.maintenance.utils.ValidationUtil;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Map;

/**
 * Handles user notifications under /api/notifications and /api/notifications/*.
 */
@WebServlet(urlPatterns = {"/api/notifications", "/api/notifications/*"})
public class NotificationServlet extends BaseServlet {

    private final NotificationService notificationService = new NotificationService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        SessionUser actor = requireAuthenticatedUser(req);
        String[] segments = getPathSegments(req);
        if (segments.length != 0) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Notification endpoint not found.");
        }
        Boolean unreadOnly = ValidationUtil.parseOptionalBoolean(
                req.getParameter("unreadOnly"), "unreadOnly");
        execute(() -> {
            Map<String, Object> result = notificationService.getUserNotifications(
                    actor.getUserId(), Boolean.TRUE.equals(unreadOnly));
            JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK, "Notifications retrieved.", result);
        });
    }

    @Override
    protected void doPatch(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        handleMarkRead(req, resp);
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        handleMarkRead(req, resp);
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        handleMarkRead(req, resp);
    }

    private void handleMarkRead(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        SessionUser actor = requireAuthenticatedUser(req);
        String[] segments = getPathSegments(req);

        if (segments.length == 1 && "read-all".equals(segments[0])) {
            execute(() -> {
                int count = notificationService.markAllAsRead(actor.getUserId());
                JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK,
                        "All notifications marked as read.", Map.of("updatedCount", count));
            });
            return;
        }

        if (segments.length == 2 && "read".equals(segments[1])) {
            long notificationId = ValidationUtil.parsePositiveLong(segments[0], "notificationId");
            execute(() -> {
                notificationService.markAsRead(notificationId, actor.getUserId());
                JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK,
                        "Notification marked as read.", null);
            });
            return;
        }

        throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Notification endpoint not found.");
    }
}
