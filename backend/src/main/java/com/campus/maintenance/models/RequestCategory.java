package com.campus.maintenance.models;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Represents a maintenance request category from request_categories.
 */
public class RequestCategory {

    private long categoryId;
    private String categoryName;
    private String description;
    @JsonProperty("isActive")
    private boolean active;

    public long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(long categoryId) {
        this.categoryId = categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    @JsonProperty("isActive")
    public boolean isActive() {
        return active;
    }

    @JsonProperty("isActive")
    public void setActive(boolean active) {
        this.active = active;
    }
}
