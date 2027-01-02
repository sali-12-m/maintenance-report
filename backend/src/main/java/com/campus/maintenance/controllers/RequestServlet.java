package com.campus.maintenance.controllers;

import com.campus.maintenance.models.MaintenanceRequest;
import com.campus.maintenance.models.RequestStatusHistory;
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
 * Handles maintenance request lifecycle endpoints under /api/requests and /api/requests/*.
 */
@WebServlet(urlPatterns = {"/api/requests", "/api/requests/*"})
public class RequestServlet extends BaseServlet {

    private final RequestService requestService = new RequestService();

    private static class CreateOrUpdateRequestPayload {
        public Long categoryId;
        public String title;
        public String location;
        public String description;
        public String priority;
    }

    private static class AssignPayload {
        public Long assignedTo;
        public String remarks;
    }

    private static class PriorityPayload {
        public String priority;
    }

    private static class StatusPayload {
        public String status;
        public String resolutionNote;
        public String remarks;
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        SessionUser actor = requireAuthenticatedUser(req);
        String[] segments = getPathSegments(req);

        if (segments.length == 0) {
            String status = req.getParameter("status");
            String priority = req.getParameter("priority");
            Long categoryId = ValidationUtil.parseOptionalPositiveLong(
                    req.getParameter("categoryId"), "categoryId");
            Long reporterId = ValidationUtil.parseOptionalPositiveLong(
                    req.getParameter("reporterId"), "reporterId");
            Long assignedTo = ValidationUtil.parseOptionalPositiveLong(
                    req.getParameter("assignedTo"), "assignedTo");
            String search = req.getParameter("search");
            Timestamp fromDate = ValidationUtil.parseOptionalDateStart(
                    req.getParameter("fromDate"), "fromDate");
            Timestamp toDate = ValidationUtil.parseOptionalDateEnd(
                    req.getParameter("toDate"), "toDate");

            execute(() -> {
                List<MaintenanceRequest> list = requestService.listRequests(
                        actor, status, priority, categoryId, reporterId, assignedTo, search, fromDate, toDate);
                JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK,
                        "Maintenance requests retrieved.", list);
            });
            return;
        }

        long requestId = ValidationUtil.parsePositiveLong(segments[0], "requestId");
        if (segments.length == 1) {
            execute(() -> {
                MaintenanceRequest details = requestService.getRequestDetails(actor, requestId);
                JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK,
                        "Maintenance request retrieved.", details);
            });
            return;
        }

        if (segments.length == 2 && "history".equals(segments[1])) {
            execute(() -> {
                List<RequestStatusHistory> history = requestService.getRequestHistory(actor, requestId);
                JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK,
                        "Request status history retrieved.", history);
            });
            return;
        }

        throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Request endpoint not found.");
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        SessionUser actor = requireAuthenticatedUser(req);
        String[] segments = getPathSegments(req);
        if (segments.length != 0) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Request endpoint not found.");
        }

        CreateOrUpdateRequestPayload payload = JsonUtil.readJson(req, CreateOrUpdateRequestPayload.class);
        execute(() -> {
            MaintenanceRequest created = requestService.createRequest(
                    actor,
                    payload.categoryId,
                    payload.title,
                    payload.location,
                    payload.description,
                    payload.priority
            );
            JsonUtil.writeSuccess(resp, HttpServletResponse.SC_CREATED,
                    "Maintenance request submitted.", created);
        });
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        handleModification(req, resp);
    }

    @Override
    protected void doPatch(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        handleModification(req, resp);
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        SessionUser actor = requireAuthenticatedUser(req);
        String[] segments = getPathSegments(req);
        if (segments.length != 1) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Request endpoint not found.");
        }
        long requestId = ValidationUtil.parsePositiveLong(segments[0], "requestId");
        execute(() -> {
            requestService.deleteOwnPendingRequest(actor, requestId);
            JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK,
                    "Maintenance request deleted.", null);
        });
    }

    private void handleModification(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        SessionUser actor = requireAuthenticatedUser(req);
        String[] segments = getPathSegments(req);
        if (segments.length == 0 || segments.length > 2) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Request endpoint not found.");
        }

        long requestId = ValidationUtil.parsePositiveLong(segments[0], "requestId");
        if (segments.length == 1) {
            CreateOrUpdateRequestPayload payload = JsonUtil.readJson(req, CreateOrUpdateRequestPayload.class);
            execute(() -> {
                MaintenanceRequest updated = requestService.updateOwnPendingRequest(
                        actor, requestId, payload.categoryId, payload.title,
                        payload.location, payload.description, payload.priority);
                JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK,
                        "Maintenance request updated.", updated);
            });
            return;
        }

        switch (segments[1]) {
            case "assign" -> {
                AssignPayload payload = JsonUtil.readJson(req, AssignPayload.class);
                execute(() -> {
                    MaintenanceRequest updated = requestService.assignTechnician(
                            actor, requestId, payload.assignedTo, payload.remarks);
                    JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK,
                            "Maintenance technician assigned.", updated);
                });
            }
            case "priority" -> {
                PriorityPayload payload = JsonUtil.readJson(req, PriorityPayload.class);
                execute(() -> {
                    MaintenanceRequest updated = requestService.updatePriority(
                            actor, requestId, payload.priority);
                    JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK,
                            "Request priority updated.", updated);
                });
            }
            case "status" -> {
                StatusPayload payload = JsonUtil.readJson(req, StatusPayload.class);
                execute(() -> {
                    MaintenanceRequest updated = requestService.updateStatus(
                            actor, requestId, payload.status, payload.resolutionNote, payload.remarks);
                    JsonUtil.writeSuccess(resp, HttpServletResponse.SC_OK,
                            "Request status updated.", updated);
                });
            }
            default -> throw new ApiException(HttpServletResponse.SC_NOT_FOUND,
                    "Request endpoint not found.");
        }
    }
}
