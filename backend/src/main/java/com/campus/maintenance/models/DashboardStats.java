package com.campus.maintenance.models;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Aggregated metrics for the administrator dashboard.
 */
public class DashboardStats {

    private long totalRequests;
    private long unassignedPendingRequests;
    private long totalUsers;
    private long activeUsers;
    private long activeMaintenanceStaff;
    private Map<String, Long> requestsByStatus = new LinkedHashMap<>();
    private Map<String, Long> requestsByPriority = new LinkedHashMap<>();
    private Map<String, Long> requestsByCategory = new LinkedHashMap<>();
    private Map<String, Long> requestsByRole = new LinkedHashMap<>();
    private Map<String, Long> usersByRole = new LinkedHashMap<>();

    public long getTotalRequests() {
        return totalRequests;
    }

    public void setTotalRequests(long totalRequests) {
        this.totalRequests = totalRequests;
    }

    public long getUnassignedPendingRequests() {
        return unassignedPendingRequests;
    }

    public void setUnassignedPendingRequests(long unassignedPendingRequests) {
        this.unassignedPendingRequests = unassignedPendingRequests;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getActiveUsers() {
        return activeUsers;
    }

    public void setActiveUsers(long activeUsers) {
        this.activeUsers = activeUsers;
    }

    public long getActiveMaintenanceStaff() {
        return activeMaintenanceStaff;
    }

    public void setActiveMaintenanceStaff(long activeMaintenanceStaff) {
        this.activeMaintenanceStaff = activeMaintenanceStaff;
    }

    public Map<String, Long> getRequestsByStatus() {
        return requestsByStatus;
    }

    public void setRequestsByStatus(Map<String, Long> requestsByStatus) {
        this.requestsByStatus = requestsByStatus;
    }

    public Map<String, Long> getRequestsByPriority() {
        return requestsByPriority;
    }

    public void setRequestsByPriority(Map<String, Long> requestsByPriority) {
        this.requestsByPriority = requestsByPriority;
    }

    public Map<String, Long> getRequestsByCategory() {
        return requestsByCategory;
    }

    public void setRequestsByCategory(Map<String, Long> requestsByCategory) {
        this.requestsByCategory = requestsByCategory;
    }

    public Map<String, Long> getRequestsByRole() {
        return requestsByRole;
    }

    public void setRequestsByRole(Map<String, Long> requestsByRole) {
        this.requestsByRole = requestsByRole;
    }

    public Map<String, Long> getUsersByRole() {
        return usersByRole;
    }

    public void setUsersByRole(Map<String, Long> usersByRole) {
        this.usersByRole = usersByRole;
    }
}
