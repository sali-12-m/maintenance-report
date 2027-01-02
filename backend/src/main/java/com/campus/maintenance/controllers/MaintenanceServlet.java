package com.campus.maintenance.controllers;

import com.campus.maintenance.models.MaintenanceRequest;
import com.campus.maintenance.models.RequestStatusHistory;
import com.campus.maintenance.models.Role;
import com.campus.maintenance.services.RequestService;
import com.campus.maintenance.utils.ApiException;
import com.campus.maintenance.utils.JsonUtil;
import com.campus.maintenance.utils.SessionUtil.SessionUser;
import com.campus.maintenance.utils.ValidationUtil;
import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.Timestamp;
import java.util.List;

/**
 * Handles maintenance staff specific views under /api/maintenance/*.
 */
@WebServlet("/api/maintenance/*")
public class MaintenanceServlet extends BaseServlet {

    private final RequestService requestService = new RequestService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        SessionUser actor = requireAuthenticatedUser(req);
        if (actor.getRole() != Role.MAINTENANCE) {
            throw new ApiException(HttpServletResponse.SC_FORBIDDEN,
                    "Maintenance staff privileges are required.");
        }

        String[] segments = getPathSegments(req);
        if (segments.length != 1) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Maintenance endpoint not found.");
        }

        switch (segments[0]) {
            case "requests" -> {
                String status = req.getParameter("status");
                String priority = req.getParameter("priority");
                Long categoryId = ValidationUtil.parseOptionalPositiveLong(
                        req.getParameter("categoryId"), "categoryId");
                String search = req.getParameter("search");
                Timestamp fromDate = ValidationUtil.parseOptionalDateStart(
                        req.getParameter("fromDate"), "fromDate");
                Timestamp toDate = ValidationUtil.parseOptionalDateEnd(
                        req.getParameter("toDate"), "toDate");

                execute(() -> {
                    List<MaintenanceRequest> list = requestService.listRequests(
                            actor, status, priority, categoryId, null, null, search, fromDate, toDate);
                    JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK,
                            "Assigned maintenance requests retrieved.", list);
                });
            }
            case "history" -> execute(() -> {
                List<RequestStatusHistory> history = requestService.getMaintenanceHistory(actor);
                JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK,
                        "Assigned request status history retrieved.", history);
            });
            default -> throw new ApiException(HttpServletResponse.SC_NOT_FOUND,
                    "Maintenance endpoint not found.");
        }
    }
}
