package com.campus.maintenance.dao;

import com.campus.maintenance.config.DatabaseConnection;
import com.campus.maintenance.models.RequestStatusHistory;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Types;
import java.util.ArrayList;
import java.util.List;

/**
 * Data access object for the request_status_history table.
 */
public class StatusHistoryDao {

    public void insert(Connection conn, long requestId, Long changedBy,
                       String oldStatus, String newStatus, String remarks) throws SQLException {
        String sql = """
                INSERT INTO request_status_history (request_id, changed_by, old_status, new_status, remarks)
                VALUES (?, ?, ?, ?, ?)
                """;
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, requestId);
            if (changedBy == null) {
                ps.setNull(2, Types.BIGINT);
            } else {
                ps.setLong(2, changedBy);
            }
            if (oldStatus == null) {
                ps.setNull(3, Types.VARCHAR);
            } else {
                ps.setString(3, oldStatus);
            }
            ps.setString(4, newStatus);
            if (remarks == null) {
                ps.setNull(5, Types.VARCHAR);
            } else {
                ps.setString(5, remarks);
            }
            ps.executeUpdate();
        }
    }

    public List<RequestStatusHistory> findByRequestId(long requestId) throws SQLException {
        String sql = """
                SELECT h.history_id, h.request_id, h.changed_by,
                       u.full_name AS changed_by_name, u.role AS changed_by_role,
                       h.old_status, h.new_status, h.remarks, h.changed_at
                FROM request_status_history h
                LEFT JOIN users u ON h.changed_by = u.user_id
                WHERE h.request_id = ?
                ORDER BY h.changed_at ASC, h.history_id ASC
                """;
        List<RequestStatusHistory> entries = new ArrayList<>();
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, requestId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    entries.add(mapRow(rs));
                }
            }
        }
        return entries;
    }

    public List<RequestStatusHistory> findByAssignedTechnician(long technicianId) throws SQLException {
        String sql = """
                SELECT h.history_id, h.request_id, h.changed_by,
                       u.full_name AS changed_by_name, u.role AS changed_by_role,
                       h.old_status, h.new_status, h.remarks, h.changed_at
                FROM request_status_history h
                JOIN maintenance_requests mr ON h.request_id = mr.request_id
                LEFT JOIN users u ON h.changed_by = u.user_id
                WHERE mr.assigned_to = ?
                ORDER BY h.changed_at DESC, h.history_id DESC
                """;
        List<RequestStatusHistory> entries = new ArrayList<>();
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, technicianId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    entries.add(mapRow(rs));
                }
            }
        }
        return entries;
    }

    private RequestStatusHistory mapRow(ResultSet rs) throws SQLException {
        RequestStatusHistory item = new RequestStatusHistory();
        item.setHistoryId(rs.getLong("history_id"));
        item.setRequestId(rs.getLong("request_id"));
        long changedByVal = rs.getLong("changed_by");
        item.setChangedBy(rs.wasNull() ? null : changedByVal);
        item.setChangedByName(rs.getString("changed_by_name"));
        item.setChangedByRole(rs.getString("changed_by_role"));
        item.setOldStatus(rs.getString("old_status"));
        item.setNewStatus(rs.getString("new_status"));
        item.setRemarks(rs.getString("remarks"));
        item.setChangedAt(rs.getTimestamp("changed_at"));
        return item;
    }
}
