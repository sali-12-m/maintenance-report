package com.campus.maintenance.dao;

import com.campus.maintenance.config.DatabaseConnection;
import com.campus.maintenance.models.Notification;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Types;
import java.util.ArrayList;
import java.util.List;

/**
 * Data access object for the notifications table.
 */
public class NotificationDao {

    public void create(long userId, Long requestId, String message) throws SQLException {
        try (Connection conn = DatabaseConnection.getConnection()) {
            create(conn, userId, requestId, message);
        }
    }

    public void create(Connection conn, long userId, Long requestId, String message) throws SQLException {
        String sql = """
                INSERT INTO notifications (user_id, request_id, message)
                VALUES (?, ?, ?)
                """;
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, userId);
            if (requestId == null) {
                ps.setNull(2, Types.BIGINT);
            } else {
                ps.setLong(2, requestId);
            }
            ps.setString(3, message);
            ps.executeUpdate();
        }
    }

    public List<Notification> findByUserId(long userId, boolean unreadOnly) throws SQLException {
        StringBuilder sql = new StringBuilder("""
                SELECT n.notification_id, n.user_id, n.request_id, mr.title AS request_title,
                       n.message, n.is_read, n.created_at
                FROM notifications n
                LEFT JOIN maintenance_requests mr ON n.request_id = mr.request_id
                WHERE n.user_id = ?
                """);
        if (unreadOnly) {
            sql.append(" AND n.is_read = FALSE");
        }
        sql.append(" ORDER BY n.created_at DESC, n.notification_id DESC");

        List<Notification> items = new ArrayList<>();
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {
            ps.setLong(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    items.add(mapRow(rs));
                }
            }
        }
        return items;
    }

    public long countUnread(long userId) throws SQLException {
        String sql = "SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = FALSE";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? rs.getLong(1) : 0L;
            }
        }
    }

    public boolean markAsRead(long notificationId, long userId) throws SQLException {
        String sql = """
                UPDATE notifications
                SET is_read = TRUE
                WHERE notification_id = ? AND user_id = ?
                """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, notificationId);
            ps.setLong(2, userId);
            return ps.executeUpdate() > 0;
        }
    }

    public int markAllAsRead(long userId) throws SQLException {
        String sql = "UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, userId);
            return ps.executeUpdate();
        }
    }

    private Notification mapRow(ResultSet rs) throws SQLException {
        Notification notification = new Notification();
        notification.setNotificationId(rs.getLong("notification_id"));
        notification.setUserId(rs.getLong("user_id"));
        long reqId = rs.getLong("request_id");
        notification.setRequestId(rs.wasNull() ? null : reqId);
        notification.setRequestTitle(rs.getString("request_title"));
        notification.setMessage(rs.getString("message"));
        notification.setRead(rs.getBoolean("is_read"));
        notification.setCreatedAt(rs.getTimestamp("created_at"));
        return notification;
    }
}
