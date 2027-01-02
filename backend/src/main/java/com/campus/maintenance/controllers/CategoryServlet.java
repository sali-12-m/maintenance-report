package com.campus.maintenance.controllers;

import com.campus.maintenance.models.RequestCategory;
import com.campus.maintenance.models.Role;
import com.campus.maintenance.services.CategoryService;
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
 * Handles listing and creating maintenance request categories under /api/categories.
 */
@WebServlet(urlPatterns = {"/api/categories", "/api/categories/*"})
public class CategoryServlet extends BaseServlet {

    private final CategoryService categoryService = new CategoryService();

    private static class CreateCategoryPayload {
        public String categoryName;
        public String description;
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        SessionUser actor = requireAuthenticatedUser(req);
        Boolean includeInactive = ValidationUtil.parseOptionalBoolean(
                req.getParameter("includeInactive"), "includeInactive");
        execute(() -> {
            List<RequestCategory> categories = categoryService.listCategories(
                    Boolean.TRUE.equals(includeInactive), actor.getRole());
            JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK, "Categories retrieved.", categories);
        });
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        SessionUser actor = requireAuthenticatedUser(req);
        if (actor.getRole() != Role.ADMIN) {
            throw new ApiException(HttpServletResponse.SC_FORBIDDEN,
                    "Administrator privileges are required to create categories.");
        }
        CreateCategoryPayload payload = JsonUtil.readJson(req, CreateCategoryPayload.class);
        execute(() -> {
            RequestCategory created = categoryService.createCategory(
                    payload.categoryName, payload.description);
            JsonUtil.writeSuccess(resp, HttpServletResponse.SC_CREATED, "Category created.", created);
        });
    }
}
