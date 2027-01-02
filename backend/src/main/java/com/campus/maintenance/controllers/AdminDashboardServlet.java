package com.campus.maintenance.controllers;

import com.campus.maintenance.models.DashboardStats;
import com.campus.maintenance.services.RequestService;
import com.campus.maintenance.utils.JsonUtil;
import com.campus.maintenance.utils.SessionUtil.SessionUser;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

/**
 * Provides administrator dashboard metrics at /api/admin/dashboard and /api/admin/stats.
 */
@WebServlet(urlPatterns = {"/api/admin/dashboard", "/api/admin/stats"})
public class AdminDashboardServlet extends BaseServlet {

    private final RequestService requestService = new RequestService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        SessionUser actor = requireAuthenticatedUser(req);
        execute(() -> {
            DashboardStats stats = requestService.getDashboardStats(actor);
            JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK,
                    "Dashboard statistics retrieved.", stats);
        });
    }
}
