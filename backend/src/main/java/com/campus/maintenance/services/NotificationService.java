package com.campus.maintenance.services;

import com.campus.maintenance.dao.NotificationDao;
import com.campus.maintenance.models.Notification;
import com.campus.maintenance.utils.ApiException;
import jakarta.servlet.http.HttpServletResponse;
import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Business logic for user notifications.
 */
public class NotificationService {

    private final NotificationDao notificationDao;

    public NotificationService() {
        this(new NotificationDao());
    }

    public NotificationService(NotificationDao notificationDao) {
        this.notificationDao = notificationDao;
    }

    public Map<String, Object> getUserNotifications(long userId, boolean unreadOnly) throws SQLException {
        List<Notification> notifications = notificationDao.findByUserId(userId, unreadOnly);
        long unreadCount = notificationDao.countUnread(userId);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("unreadCount", unreadCount);
        result.put("notifications", notifications);
        return result;
    }

    public void markAsRead(long notificationId, long userId) throws SQLException {
        boolean updated = notificationDao.markAsRead(notificationId, userId);
        if (!updated) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND,
                    "Notification not found for the current user.");
        }
    }

    public int markAllAsRead(long userId) throws SQLException {
        return notificationDao.markAllAsRead(userId);
    }
}
