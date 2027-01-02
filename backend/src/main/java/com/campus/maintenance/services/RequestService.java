package com.campus.maintenance.services;

import com.campus.maintenance.dao.CategoryDao;
import com.campus.maintenance.dao.MaintenanceRequestDao;
import com.campus.maintenance.dao.NotificationDao;
import com.campus.maintenance.dao.StatusHistoryDao;
import com.campus.maintenance.dao.UserDao;
import com.campus.maintenance.models.DashboardStats;
import com.campus.maintenance.models.MaintenanceRequest;
import com.campus.maintenance.models.Priority;
import com.campus.maintenance.models.RequestCategory;
import com.campus.maintenance.models.RequestStatus;
import com.campus.maintenance.models.RequestStatusHistory;
import com.campus.maintenance.models.Role;
import com.campus.maintenance.models.User;
import com.campus.maintenance.utils.ApiException;
import com.campus.maintenance.utils.SessionUtil.SessionUser;
import com.campus.maintenance.utils.ValidationUtil;
import jakarta.servlet.http.HttpServletResponse;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.List;

/**
 * Business logic, RBAC enforcement, and workflow transitions for maintenance requests.
 */
public class RequestService {

    private final MaintenanceRequestDao requestDao;
    private final CategoryDao categoryDao;
    private final UserDao userDao;
    private final StatusHistoryDao statusHistoryDao;
    private final NotificationDao notificationDao;

    public RequestService() {
        this(new MaintenanceRequestDao(), new CategoryDao(), new UserDao(),
                new StatusHistoryDao(), new NotificationDao());
    }

    public RequestService(MaintenanceRequestDao requestDao,
                          CategoryDao categoryDao,
                          UserDao userDao,
                          StatusHistoryDao statusHistoryDao,
                          NotificationDao notificationDao) {
        this.requestDao = requestDao;
        this.categoryDao = categoryDao;
        this.userDao = userDao;
        this.statusHistoryDao = statusHistoryDao;
        this.notificationDao = notificationDao;
    }

    public MaintenanceRequest createRequest(SessionUser actor,
                                            Long categoryId,
                                            String titleRaw,
                                            String locationRaw,
                                            String descriptionRaw,
                                            String priorityRaw) throws SQLException {
        if (actor.getRole() != Role.STUDENT && actor.getRole() != Role.STAFF && actor.getRole() != Role.ADMIN) {
            throw new ApiException(HttpServletResponse.SC_FORBIDDEN,
                    "Only students, staff, or administrators can submit maintenance requests.");
        }
        if (categoryId == null || categoryId <= 0) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, "Valid categoryId is required.");
        }
        RequestCategory category = categoryDao.findById(categoryId);
        if (category == null || !category.isActive()) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, "Selected category is invalid or inactive.");
        }

        String title = ValidationUtil.requireNonBlank(titleRaw, "Title", 200);
        String location = ValidationUtil.requireNonBlank(locationRaw, "Location", 200);
        String description = ValidationUtil.requireNonBlank(descriptionRaw, "Description", 4000);
        Priority priority = (priorityRaw == null || priorityRaw.isBlank())
                ? Priority.MEDIUM
                : Priority.fromString(priorityRaw);

        MaintenanceRequest toCreate = new MaintenanceRequest();
        toCreate.setReporterId(actor.getUserId());
        toCreate.setCategoryId(categoryId);
        toCreate.setTitle(title);
        toCreate.setLocation(location);
        toCreate.setDescription(description);
        toCreate.setPriority(priority);

        MaintenanceRequest created = requestDao.create(toCreate);

        // Notify active administrators about the newly reported issue.
        List<Long> adminIds = userDao.findActiveUserIdsByRole(Role.ADMIN);
        String msg = "New maintenance request #" + created.getRequestId() + ": " + created.getTitle()
                + " (" + created.getLocation() + ")";
        for (Long adminId : adminIds) {
            if (!adminId.equals(actor.getUserId())) {
                notificationDao.create(adminId, created.getRequestId(), msg);
            }
        }
        return created;
    }

    public List<MaintenanceRequest> listRequests(SessionUser actor,
                                                 String statusRaw,
                                                 String priorityRaw,
                                                 Long categoryId,
                                                 Long reporterIdParam,
                                                 Long assignedToParam,
                                                 String search,
                                                 Timestamp fromDate,
                                                 Timestamp toDate) throws SQLException {
        RequestStatus status = (statusRaw == null || statusRaw.isBlank())
                ? null : RequestStatus.fromString(statusRaw);
        Priority priority = (priorityRaw == null || priorityRaw.isBlank())
                ? null : Priority.fromString(priorityRaw);

        Long effectiveReporterId = null;
        Long effectiveAssignedTo = null;

        if (actor.getRole() == Role.STUDENT || actor.getRole() == Role.STAFF) {
            effectiveReporterId = actor.getUserId();
        } else if (actor.getRole() == Role.MAINTENANCE) {
            effectiveAssignedTo = actor.getUserId();
        } else if (actor.getRole() == Role.ADMIN) {
            effectiveReporterId = reporterIdParam;
            effectiveAssignedTo = assignedToParam;
        }

        return requestDao.findWithFilters(effectiveReporterId, effectiveAssignedTo,
                status, priority, categoryId, search, fromDate, toDate);
    }

    public MaintenanceRequest getRequestDetails(SessionUser actor, long requestId) throws SQLException {
        MaintenanceRequest req = findRequestOrThrow(requestId);
        enforceReadAccess(actor, req);
        return req;
    }

    public List<RequestStatusHistory> getRequestHistory(SessionUser actor, long requestId) throws SQLException {
        MaintenanceRequest req = findRequestOrThrow(requestId);
        enforceReadAccess(actor, req);
        return statusHistoryDao.findByRequestId(requestId);
    }

    public List<RequestStatusHistory> getMaintenanceHistory(SessionUser actor) throws SQLException {
        if (actor.getRole() != Role.MAINTENANCE) {
            throw new ApiException(HttpServletResponse.SC_FORBIDDEN,
                    "Only maintenance staff can access their assigned request history.");
        }
        return statusHistoryDao.findByAssignedTechnician(actor.getUserId());
    }

    public MaintenanceRequest updateOwnPendingRequest(SessionUser actor,
                                                      long requestId,
                                                      Long categoryIdOpt,
                                                      String titleRaw,
                                                      String locationRaw,
                                                      String descriptionRaw,
                                                      String priorityRaw) throws SQLException {
        MaintenanceRequest existing = findRequestOrThrow(requestId);
        if (existing.getReporterId() != actor.getUserId()) {
            throw new ApiException(HttpServletResponse.SC_FORBIDDEN,
                    "You can only update your own maintenance requests.");
        }
        if (existing.getStatus() != RequestStatus.PENDING) {
            throw new ApiException(HttpServletResponse.SC_CONFLICT,
                    "Only requests with PENDING status can be updated.");
        }

        long categoryId = (categoryIdOpt == null) ? existing.getCategoryId() : categoryIdOpt;
        RequestCategory category = categoryDao.findById(categoryId);
        if (category == null || !category.isActive()) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, "Selected category is invalid or inactive.");
        }

        String title = (titleRaw == null)
                ? existing.getTitle()
                : ValidationUtil.requireNonBlank(titleRaw, "Title", 200);
        String location = (locationRaw == null)
                ? existing.getLocation()
                : ValidationUtil.requireNonBlank(locationRaw, "Location", 200);
        String description = (descriptionRaw == null)
                ? existing.getDescription()
                : ValidationUtil.requireNonBlank(descriptionRaw, "Description", 4000);
        Priority priority = (priorityRaw == null || priorityRaw.isBlank())
                ? existing.getPriority()
                : Priority.fromString(priorityRaw);

        boolean updated = requestDao.updatePendingByReporter(
                requestId, actor.getUserId(), categoryId, title, location, description, priority);
        if (!updated) {
            throw new ApiException(HttpServletResponse.SC_CONFLICT,
                    "Request could not be updated because its status changed.");
        }
        return findRequestOrThrow(requestId);
    }

    public void deleteOwnPendingRequest(SessionUser actor, long requestId) throws SQLException {
        MaintenanceRequest existing = findRequestOrThrow(requestId);
        if (existing.getReporterId() != actor.getUserId()) {
            throw new ApiException(HttpServletResponse.SC_FORBIDDEN,
                    "You can only cancel or delete your own maintenance requests.");
        }
        if (existing.getStatus() != RequestStatus.PENDING || existing.getAssignedTo() != null) {
            throw new ApiException(HttpServletResponse.SC_CONFLICT,
                    "Only unassigned requests with PENDING status can be deleted.");
        }
        boolean deleted = requestDao.deletePendingUnassignedByReporter(requestId, actor.getUserId());
        if (!deleted) {
            throw new ApiException(HttpServletResponse.SC_CONFLICT,
                    "Request could not be deleted because it was already assigned or updated.");
        }
    }

    public MaintenanceRequest assignTechnician(SessionUser actor, long requestId,
                                                 Long technicianId, String remarksRaw) throws SQLException {
        requireAdmin(actor);
        if (technicianId == null || technicianId <= 0) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST, "Valid assignedTo user ID is required.");
        }
        MaintenanceRequest existing = findRequestOrThrow(requestId);
        if (existing.getStatus() == RequestStatus.RESOLVED || existing.getStatus() == RequestStatus.REJECTED) {
            throw new ApiException(HttpServletResponse.SC_CONFLICT,
                    "Cannot assign a technician to a request that is already " + existing.getStatus() + ".");
        }

        User technician = userDao.findById(technicianId);
        if (technician == null) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Assigned user not found.");
        }
        if (technician.getRole() != Role.MAINTENANCE) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                    "Assigned user must have the MAINTENANCE role.");
        }
        if (!technician.isActive()) {
            throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                    "Cannot assign an inactive maintenance staff member.");
        }

        String remarks = ValidationUtil.trimToNull(remarksRaw);
        if (remarks == null) {
            remarks = "Assigned to " + technician.getFullName();
        }

        MaintenanceRequest updated = requestDao.assignTechnician(
                requestId, technicianId, actor.getUserId(), existing.getStatus().name(), remarks);

        notificationDao.create(technicianId, requestId,
                "You have been assigned maintenance request #" + requestId + ": " + updated.getTitle());
        if (updated.getReporterId() != technicianId) {
            notificationDao.create(updated.getReporterId(), requestId,
                    "Your request #" + requestId + " has been assigned to " + technician.getFullName() + ".");
        }
        return updated;
    }

    public MaintenanceRequest updatePriority(SessionUser actor, long requestId, String priorityRaw)
            throws SQLException {
        requireAdmin(actor);
        Priority priority = Priority.fromString(priorityRaw);
        MaintenanceRequest updated = requestDao.updatePriority(requestId, priority);
        if (updated == null) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Maintenance request not found.");
        }
        return updated;
    }

    public MaintenanceRequest updateStatus(SessionUser actor,
                                           long requestId,
                                           String statusRaw,
                                           String resolutionNoteRaw,
                                           String remarksRaw) throws SQLException {
        RequestStatus newStatus = RequestStatus.fromString(statusRaw);
        MaintenanceRequest existing = findRequestOrThrow(requestId);
        String resolutionNote = ValidationUtil.trimToNull(resolutionNoteRaw);
        String remarks = ValidationUtil.trimToNull(remarksRaw);

        if (actor.getRole() == Role.MAINTENANCE) {
            if (existing.getAssignedTo() == null || existing.getAssignedTo() != actor.getUserId()) {
                throw new ApiException(HttpServletResponse.SC_FORBIDDEN,
                        "You can only update requests assigned to you.");
            }
            boolean validTransition =
                    (existing.getStatus() == RequestStatus.ASSIGNED && newStatus == RequestStatus.IN_PROGRESS)
                    || (existing.getStatus() == RequestStatus.IN_PROGRESS && newStatus == RequestStatus.RESOLVED);
            if (!validTransition) {
                throw new ApiException(HttpServletResponse.SC_CONFLICT,
                        "Maintenance staff can only transition ASSIGNED -> IN_PROGRESS or IN_PROGRESS -> RESOLVED.");
            }
            if (newStatus == RequestStatus.RESOLVED && resolutionNote == null) {
                throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                        "A resolution note is required when marking a request as RESOLVED.");
            }
        } else if (actor.getRole() == Role.ADMIN) {
            if (existing.getStatus() == newStatus) {
                throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                        "Request is already in status " + newStatus + ".");
            }
            if (newStatus == RequestStatus.ASSIGNED && existing.getAssignedTo() == null) {
                throw new ApiException(HttpServletResponse.SC_BAD_REQUEST,
                        "Assign a maintenance staff member before setting status to ASSIGNED.");
            }
        } else {
            throw new ApiException(HttpServletResponse.SC_FORBIDDEN,
                    "You are not authorized to update request status.");
        }

        if (remarks == null) {
            remarks = (newStatus == RequestStatus.RESOLVED && resolutionNote != null)
                    ? resolutionNote
                    : "Status changed from " + existing.getStatus() + " to " + newStatus;
        }

        MaintenanceRequest updated = requestDao.updateStatus(
                requestId, actor.getUserId(), existing.getStatus().name(),
                newStatus, resolutionNote, remarks);

        if (updated.getReporterId() != actor.getUserId()) {
            notificationDao.create(updated.getReporterId(), requestId,
                    "Your request #" + requestId + " (" + updated.getTitle() + ") is now " + newStatus + ".");
        }
        if (actor.getRole() == Role.ADMIN
                && updated.getAssignedTo() != null
                && !updated.getAssignedTo().equals(actor.getUserId())
                && !updated.getAssignedTo().equals(updated.getReporterId())) {
            notificationDao.create(updated.getAssignedTo(), requestId,
                    "Request #" + requestId + " status updated to " + newStatus + " by administrator.");
        }
        return updated;
    }

    public DashboardStats getDashboardStats(SessionUser actor) throws SQLException {
        requireAdmin(actor);
        return requestDao.getDashboardStats();
    }

    private MaintenanceRequest findRequestOrThrow(long requestId) throws SQLException {
        MaintenanceRequest req = requestDao.findById(requestId);
        if (req == null) {
            throw new ApiException(HttpServletResponse.SC_NOT_FOUND, "Maintenance request not found.");
        }
        return req;
    }

    private void enforceReadAccess(SessionUser actor, MaintenanceRequest req) {
        if (actor.getRole() == Role.ADMIN) {
            return;
        }
        if (actor.getRole() == Role.STUDENT || actor.getRole() == Role.STAFF) {
            if (req.getReporterId() != actor.getUserId()) {
                throw new ApiException(HttpServletResponse.SC_FORBIDDEN,
                        "You are not authorized to access this maintenance request.");
            }
            return;
        }
        if (actor.getRole() == Role.MAINTENANCE) {
            if (req.getAssignedTo() == null || req.getAssignedTo() != actor.getUserId()) {
                throw new ApiException(HttpServletResponse.SC_FORBIDDEN,
                        "You can only access maintenance requests assigned to you.");
            }
            return;
        }
        throw new ApiException(HttpServletResponse.SC_FORBIDDEN, "Access denied.");
    }

    private void requireAdmin(SessionUser actor) {
        if (actor.getRole() != Role.ADMIN) {
            throw new ApiException(HttpServletResponse.SC_FORBIDDEN,
                    "Administrator privileges are required for this action.");
        }
    }
}
