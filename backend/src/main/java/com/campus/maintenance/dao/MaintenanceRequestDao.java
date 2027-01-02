package com.campus.maintenance.dao;

import com.campus.maintenance.config.DatabaseConnection;
import com.campus.maintenance.models.DashboardStats;
import com.campus.maintenance.models.MaintenanceRequest;
import com.campus.maintenance.models.Priority;
import com.campus.maintenance.models.RequestStatus;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.sql.Types;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Data access object for the maintenance_requests table and dashboard aggregations.
 */
public class MaintenanceRequestDao {

    private static final String BASE_SELECT = """
            SELECT mr.request_id, mr.reporter_id, rep.full_name AS reporter_name, rep.email AS reporter_email,
                   mr.category_id, cat.category_name,
                   mr.assigned_to, tech.full_name AS assigned_to_name,
                   mr.title, mr.location, mr.description, mr.priority, mr.status,
                   mr.resolution_note, mr.created_at, mr.updated_at, mr.resolved_at
            FROM maintenance_requests mr
            JOIN users rep ON mr.reporter_id = rep.user_id
            JOIN request_categories cat ON mr.category_id = cat.category_id
            LEFT JOIN users tech ON mr.assigned_to = tech.user_id
            """;

    private final StatusHistoryDao statusHistoryDao = new StatusHistoryDao();

    public MaintenanceRequest create(MaintenanceRequest request) throws SQLException {
        String insertSql = """
                INSERT INTO maintenance_requests
                    (reporter_id, category_id, title, location, description, priority, status)
                VALUES (?, ?, ?, ?, ?, ?, 'PENDING')
                RETURNING request_id
                """;
        try (Connection conn = DatabaseConnection.getConnection()) {
            conn.setAutoCommit(false);
            try {
                long requestId;
                try (PreparedStatement ps = conn.prepareStatement(insertSql)) {
                    ps.setLong(1, request.getReporterId());
                    ps.setLong(2, request.getCategoryId());
                    ps.setString(3, request.getTitle());
                    ps.setString(4, request.getLocation());
                    ps.setString(5, request.getDescription());
                    ps.setString(6, request.getPriority().name());
                    try (ResultSet rs = ps.executeQuery()) {
                        if (!rs.next()) {
                            throw new SQLException("Creating maintenance request failed, no ID returned.");
                        }
                        requestId = rs.getLong(1);
                    }
                }
                statusHistoryDao.insert(conn, requestId, request.getReporterId(),
                        null, RequestStatus.PENDING.name(), "Request submitted");
                conn.commit();
                return findById(requestId);
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            } finally {
                conn.setAutoCommit(true);
            }
        }
    }

    public MaintenanceRequest findById(long requestId) throws SQLException {
        String sql = BASE_SELECT + " WHERE mr.request_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, requestId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapRow(rs) : null;
            }
        }
    }

    public List<MaintenanceRequest> findWithFilters(Long reporterId,
                                                    Long assignedTo,
                                                    RequestStatus status,
                                                    Priority priority,
                                                    Long categoryId,
                                                    String search,
                                                    Timestamp fromDate,
                                                    Timestamp toDate) throws SQLException {
        StringBuilder sql = new StringBuilder(BASE_SELECT + " WHERE 1=1");
        List<Object> params = new ArrayList<>();

        if (reporterId != null) {
            sql.append(" AND mr.reporter_id = ?");
            params.add(reporterId);
        }
        if (assignedTo != null) {
            sql.append(" AND mr.assigned_to = ?");
            params.add(assignedTo);
        }
        if (status != null) {
            sql.append(" AND mr.status = ?");
            params.add(status.name());
        }
        if (priority != null) {
            sql.append(" AND mr.priority = ?");
            params.add(priority.name());
        }
        if (categoryId != null) {
            sql.append(" AND mr.category_id = ?");
            params.add(categoryId);
        }
        if (search != null && !search.isBlank()) {
            sql.append(" AND (mr.title ILIKE ? ESCAPE '\\' OR mr.location ILIKE ? ESCAPE '\\' OR mr.description ILIKE ? ESCAPE '\\' OR rep.full_name ILIKE ? ESCAPE '\\')");
            String pattern = "%" + escapeLike(search.trim()) + "%";
            params.add(pattern);
            params.add(pattern);
            params.add(pattern);
            params.add(pattern);
        }
        if (fromDate != null) {
            sql.append(" AND mr.created_at >= ?");
            params.add(fromDate);
        }
        if (toDate != null) {
            sql.append(" AND mr.created_at <= ?");
            params.add(toDate);
        }
        sql.append(" ORDER BY mr.created_at DESC, mr.request_id DESC");

        List<MaintenanceRequest> results = new ArrayList<>();
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) {
                ps.setObject(i + 1, params.get(i));
            }
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    results.add(mapRow(rs));
                }
            }
        }
        return results;
    }

    public boolean updatePendingByReporter(long requestId, long reporterId, long categoryId,
                                           String title, String location, String description,
                                           Priority priority) throws SQLException {
        String sql = """
                UPDATE maintenance_requests
                SET category_id = ?, title = ?, location = ?, description = ?, priority = ?,
                    updated_at = CURRENT_TIMESTAMP
                WHERE request_id = ? AND reporter_id = ? AND status = 'PENDING'
                """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, categoryId);
            ps.setString(2, title);
            ps.setString(3, location);
            ps.setString(4, description);
            ps.setString(5, priority.name());
            ps.setLong(6, requestId);
            ps.setLong(7, reporterId);
            return ps.executeUpdate() > 0;
        }
    }

    public boolean deletePendingUnassignedByReporter(long requestId, long reporterId) throws SQLException {
        String sql = """
                DELETE FROM maintenance_requests
                WHERE request_id = ? AND reporter_id = ? AND status = 'PENDING' AND assigned_to IS NULL
                """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, requestId);
            ps.setLong(2, reporterId);
            return ps.executeUpdate() > 0;
        }
    }

    public MaintenanceRequest assignTechnician(long requestId, long technicianId, long adminId,
                                                 String oldStatus, String remarks) throws SQLException {
        String sql = """
                UPDATE maintenance_requests
                SET assigned_to = ?, status = 'ASSIGNED', updated_at = CURRENT_TIMESTAMP
                WHERE request_id = ?
                """;
        try (Connection conn = DatabaseConnection.getConnection()) {
            conn.setAutoCommit(false);
            try {
                try (PreparedStatement ps = conn.prepareStatement(sql)) {
                    ps.setLong(1, technicianId);
                    ps.setLong(2, requestId);
                    if (ps.executeUpdate() == 0) {
                        throw new SQLException("Request not found for assignment.");
                    }
                }
                statusHistoryDao.insert(conn, requestId, adminId, oldStatus,
                        RequestStatus.ASSIGNED.name(), remarks);
                conn.commit();
                return findById(requestId);
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            } finally {
                conn.setAutoCommit(true);
            }
        }
    }

    public MaintenanceRequest updatePriority(long requestId, Priority priority) throws SQLException {
        String sql = """
                UPDATE maintenance_requests
                SET priority = ?, updated_at = CURRENT_TIMESTAMP
                WHERE request_id = ?
                """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, priority.name());
            ps.setLong(2, requestId);
            if (ps.executeUpdate() == 0) {
                return null;
            }
        }
        return findById(requestId);
    }

    public MaintenanceRequest updateStatus(long requestId, long actorId, String oldStatus,
                                           RequestStatus newStatus, String resolutionNote,
                                           String remarks) throws SQLException {
        String sql = newStatus == RequestStatus.RESOLVED
                ? """
                  UPDATE maintenance_requests
                  SET status = ?,
                      resolution_note = COALESCE(?, resolution_note),
                      resolved_at = CURRENT_TIMESTAMP,
                      updated_at = CURRENT_TIMESTAMP
                  WHERE request_id = ?
                  """
                : """
                  UPDATE maintenance_requests
                  SET status = ?,
                      resolution_note = COALESCE(?, resolution_note),
                      resolved_at = NULL,
                      updated_at = CURRENT_TIMESTAMP
                  WHERE request_id = ?
                  """;

        try (Connection conn = DatabaseConnection.getConnection()) {
            conn.setAutoCommit(false);
            try {
                try (PreparedStatement ps = conn.prepareStatement(sql)) {
                    ps.setString(1, newStatus.name());
                    if (resolutionNote == null) {
                        ps.setNull(2, Types.VARCHAR);
                    } else {
                        ps.setString(2, resolutionNote);
                    }
                    ps.setLong(3, requestId);
                    if (ps.executeUpdate() == 0) {
                        throw new SQLException("Request not found for status update.");
                    }
                }
                statusHistoryDao.insert(conn, requestId, actorId, oldStatus, newStatus.name(), remarks);
                conn.commit();
                return findById(requestId);
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            } finally {
                conn.setAutoCommit(true);
            }
        }
    }

    public DashboardStats getDashboardStats() throws SQLException {
        DashboardStats stats = new DashboardStats();
        try (Connection conn = DatabaseConnection.getConnection()) {
            try (PreparedStatement ps = conn.prepareStatement("""
                    SELECT COUNT(*) AS total,
                           COUNT(*) FILTER (WHERE status = 'PENDING' AND assigned_to IS NULL) AS unassigned_pending
                    FROM maintenance_requests
                    """);
                 ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    stats.setTotalRequests(rs.getLong("total"));
                    stats.setUnassignedPendingRequests(rs.getLong("unassigned_pending"));
                }
            }

            stats.setRequestsByStatus(queryGroupedCounts(conn,
                    "SELECT status AS label, COUNT(*) AS cnt FROM maintenance_requests GROUP BY status ORDER BY status"));
            stats.setRequestsByPriority(queryGroupedCounts(conn,
                    "SELECT priority AS label, COUNT(*) AS cnt FROM maintenance_requests GROUP BY priority ORDER BY priority"));
            stats.setRequestsByCategory(queryGroupedCounts(conn, """
                    SELECT c.category_name AS label, COUNT(mr.request_id) AS cnt
                    FROM request_categories c
                    LEFT JOIN maintenance_requests mr ON mr.category_id = c.category_id
                    GROUP BY c.category_id, c.category_name
                    ORDER BY c.category_id
                    """));
            stats.setRequestsByRole(queryGroupedCounts(conn, """
                    SELECT u.role AS label, COUNT(*) AS cnt
                    FROM maintenance_requests mr
                    JOIN users u ON mr.reporter_id = u.user_id
                    WHERE u.role IN ('STUDENT', 'STAFF')
                    GROUP BY u.role
                    ORDER BY u.role
                    """));

            try (PreparedStatement ps = conn.prepareStatement("""
                    SELECT COUNT(*) AS total_users,
                           COUNT(*) FILTER (WHERE is_active = TRUE) AS active_users,
                           COUNT(*) FILTER (WHERE role = 'MAINTENANCE' AND is_active = TRUE) AS active_maint
                    FROM users
                    """);
                 ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    stats.setTotalUsers(rs.getLong("total_users"));
                    stats.setActiveUsers(rs.getLong("active_users"));
                    stats.setActiveMaintenanceStaff(rs.getLong("active_maint"));
                }
            }

            stats.setUsersByRole(queryGroupedCounts(conn,
                    "SELECT role AS label, COUNT(*) AS cnt FROM users GROUP BY role ORDER BY role"));
        }
        return stats;
    }

    private Map<String, Long> queryGroupedCounts(Connection conn, String sql) throws SQLException {
        Map<String, Long> map = new LinkedHashMap<>();
        try (PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                map.put(rs.getString("label"), rs.getLong("cnt"));
            }
        }
        return map;
    }

    private MaintenanceRequest mapRow(ResultSet rs) throws SQLException {
        MaintenanceRequest req = new MaintenanceRequest();
        req.setRequestId(rs.getLong("request_id"));
        req.setReporterId(rs.getLong("reporter_id"));
        req.setReporterName(rs.getString("reporter_name"));
        req.setReporterEmail(rs.getString("reporter_email"));
        req.setCategoryId(rs.getLong("category_id"));
        req.setCategoryName(rs.getString("category_name"));
        long assignedVal = rs.getLong("assigned_to");
        req.setAssignedTo(rs.wasNull() ? null : assignedVal);
        req.setAssignedToName(rs.getString("assigned_to_name"));
        req.setTitle(rs.getString("title"));
        req.setLocation(rs.getString("location"));
        req.setDescription(rs.getString("description"));
        req.setPriority(Priority.valueOf(rs.getString("priority")));
        req.setStatus(RequestStatus.valueOf(rs.getString("status")));
        req.setResolutionNote(rs.getString("resolution_note"));
        req.setCreatedAt(rs.getTimestamp("created_at"));
        req.setUpdatedAt(rs.getTimestamp("updated_at"));
        req.setResolvedAt(rs.getTimestamp("resolved_at"));
        return req;
    }

    private static String escapeLike(String input) {
        return input.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }
}
