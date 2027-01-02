package com.campus.maintenance.services;

import com.campus.maintenance.dao.CategoryDao;
import com.campus.maintenance.models.RequestCategory;
import com.campus.maintenance.models.Role;
import com.campus.maintenance.utils.ApiException;
import com.campus.maintenance.utils.ValidationUtil;
import jakarta.servlet.http.HttpServletResponse;
import java.sql.SQLException;
import java.util.List;

/**
 * Business logic for maintenance request categories.
 */
public class CategoryService {

    private final CategoryDao categoryDao;

    public CategoryService() {
        this(new CategoryDao());
    }

    public CategoryService(CategoryDao categoryDao) {
        this.categoryDao = categoryDao;
    }

    public List<RequestCategory> listCategories(boolean includeInactive, Role callerRole) throws SQLException {
        boolean activeOnly = !(includeInactive && callerRole == Role.ADMIN);
        return categoryDao.findAll(activeOnly);
    }

    public RequestCategory createCategory(String nameRaw, String descriptionRaw) throws SQLException {
        String name = ValidationUtil.requireNonBlank(nameRaw, "Category name", 100);
        String description = ValidationUtil.trimToNull(descriptionRaw);
        try {
            return categoryDao.create(name, description);
        } catch (SQLException e) {
            if ("23505".equals(e.getSQLState())) {
                throw new ApiException(HttpServletResponse.SC_CONFLICT,
                        "A category with this name already exists.");
            }
            throw e;
        }
    }
}
