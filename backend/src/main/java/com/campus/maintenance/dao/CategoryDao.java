package com.campus.maintenance.dao;

import com.campus.maintenance.config.DatabaseConnection;
import com.campus.maintenance.models.RequestCategory;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

/**
 * Data access object for the request_categories table.
 */
public class CategoryDao {

    public List<RequestCategory> findAll(boolean activeOnly) throws SQLException {
        String sql = activeOnly
                ? "SELECT category_id, category_name, description, is_active FROM request_categories WHERE is_active = TRUE ORDER BY category_id ASC"
                : "SELECT category_id, category_name, description, is_active FROM request_categories ORDER BY category_id ASC";
        List<RequestCategory> categories = new ArrayList<>();
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                categories.add(mapRow(rs));
            }
        }
        return categories;
    }

    public RequestCategory findById(long categoryId) throws SQLException {
        String sql = "SELECT category_id, category_name, description, is_active FROM request_categories WHERE category_id = ?";
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, categoryId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapRow(rs) : null;
            }
        }
    }

    public RequestCategory create(String categoryName, String description) throws SQLException {
        String sql = """
                INSERT INTO request_categories (category_name, description)
                VALUES (?, ?)
                RETURNING category_id, category_name, description, is_active
                """;
        try (Connection conn = DatabaseConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, categoryName);
            ps.setString(2, description);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapRow(rs);
                }
                throw new SQLException("Creating category failed, no row returned.");
            }
        }
    }

    private RequestCategory mapRow(ResultSet rs) throws SQLException {
        RequestCategory category = new RequestCategory();
        category.setCategoryId(rs.getLong("category_id"));
        category.setCategoryName(rs.getString("category_name"));
        category.setDescription(rs.getString("description"));
        category.setActive(rs.getBoolean("is_active"));
        return category;
    }
}
