package com.campus.maintenance.dao;

import com.campus.maintenance.config.DatabaseConnection;
import com.campus.maintenance.models.Role;
import com.campus.maintenance.models.User;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

/**
 * Data access object for the users table.
 */
public class UserDao {

    private static final String BASE_SELECT =
            "SELECT user_id, full_name, email, password_hash, phone, role, is_active, created_at, updated_at FROM users ";

    public User findByEmail(String email) throws SQLException {
        String sql = BASE_SELECT + "WHERE LOWER(email) = LOWER(?)";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapRow(rs) : null;
            }
        }
    }

    public User findById(long userId) throws SQLException {
        String sql = BASE_SELECT + "WHERE user_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, userId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapRow(rs) : null;
            }
        }
    }

    public boolean existsByEmail(String email) throws SQLException {
        String sql = "SELECT 1 FROM users WHERE LOWER(email) = LOWER(?)";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }

    public User create(User user) throws SQLException {
        String sql = """
                INSERT INTO users (full_name, email, password_hash, phone, role, is_active)
                VALUES (?, ?, ?, ?, ?, ?)
                RETURNING user_id, full_name, email, password_hash, phone, role, is_active, created_at, updated_at
                """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, user.getFullName());
            ps.setString(2, user.getEmail());
            ps.setString(3, user.getPasswordHash());
            ps.setString(4, user.getPhone());
            ps.setString(5, user.getRole().name());
            ps.setBoolean(6, user.isActive());
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapRow(rs);
                }
                throw new SQLException("Creating user failed, no row returned.");
            }
        }
    }

    public List<User> findAll(Role roleFilter, Boolean activeFilter, String search) throws SQLException {
        StringBuilder sql = new StringBuilder(BASE_SELECT + "WHERE 1=1");
        List<Object> params = new ArrayList<>();

        if (roleFilter != null) {
            sql.append(" AND role = ?");
            params.add(roleFilter.name());
        }
        if (activeFilter != null) {
            sql.append(" AND is_active = ?");
            params.add(activeFilter);
        }
        if (search != null && !search.isBlank()) {
            sql.append(" AND (full_name ILIKE ? ESCAPE '\\' OR email ILIKE ? ESCAPE '\\')");
            String pattern = "%" + escapeLike(search.trim()) + "%";
            params.add(pattern);
            params.add(pattern);
        }
        sql.append(" ORDER BY user_id ASC");

        List<User> users = new ArrayList<>();
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {
            bindParameters(ps, params);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    users.add(mapRow(rs));
                }
            }
        }
        return users;
    }

    public List<Long> findActiveUserIdsByRole(Role role) throws SQLException {
        String sql = "SELECT user_id FROM users WHERE role = ? AND is_active = TRUE";
        List<Long> ids = new ArrayList<>();
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, role.name());
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    ids.add(rs.getLong("user_id"));
                }
            }
        }
        return ids;
    }

    public User updateProfile(long userId, String fullName, String phone) throws SQLException {
        String sql = """
                UPDATE users
                SET full_name = ?, phone = ?, updated_at = CURRENT_TIMESTAMP
                WHERE user_id = ?
                RETURNING user_id, full_name, email, password_hash, phone, role, is_active, created_at, updated_at
                """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, fullName);
            ps.setString(2, phone);
            ps.setLong(3, userId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapRow(rs) : null;
            }
        }
    }

    public User updateByAdmin(long userId, String fullName, String phone, Role role, boolean isActive)
            throws SQLException {
        String sql = """
                UPDATE users
                SET full_name = ?, phone = ?, role = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
                WHERE user_id = ?
                RETURNING user_id, full_name, email, password_hash, phone, role, is_active, created_at, updated_at
                """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, fullName);
            ps.setString(2, phone);
            ps.setString(3, role.name());
            ps.setBoolean(4, isActive);
            ps.setLong(5, userId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapRow(rs) : null;
            }
        }
    }

    public User updateActiveStatus(long userId, boolean isActive) throws SQLException {
        String sql = """
                UPDATE users
                SET is_active = ?, updated_at = CURRENT_TIMESTAMP
                WHERE user_id = ?
                RETURNING user_id, full_name, email, password_hash, phone, role, is_active, created_at, updated_at
                """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setBoolean(1, isActive);
            ps.setLong(2, userId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapRow(rs) : null;
            }
        }
    }

    public boolean updatePasswordHash(long userId, String passwordHash) throws SQLException {
        String sql = "UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, passwordHash);
            ps.setLong(2, userId);
            return ps.executeUpdate() > 0;
        }
    }

    private User mapRow(ResultSet rs) throws SQLException {
        User user = new User();
        user.setUserId(rs.getLong("user_id"));
        user.setFullName(rs.getString("full_name"));
        user.setEmail(rs.getString("email"));
        user.setPasswordHash(rs.getString("password_hash"));
        user.setPhone(rs.getString("phone"));
        user.setRole(Role.valueOf(rs.getString("role")));
        user.setActive(rs.getBoolean("is_active"));
        user.setCreatedAt(rs.getTimestamp("created_at"));
        user.setUpdatedAt(rs.getTimestamp("updated_at"));
        return user;
    }

    private static void bindParameters(PreparedStatement ps, List<Object> params) throws SQLException {
        for (int i = 0; i < params.size(); i++) {
            ps.setObject(i + 1, params.get(i));
        }
    }

    private static String escapeLike(String input) {
        return input.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }
}
