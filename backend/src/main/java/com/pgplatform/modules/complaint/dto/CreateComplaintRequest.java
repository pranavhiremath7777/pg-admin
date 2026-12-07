package com.pgplatform.modules.complaint.dto;

import java.util.UUID;

public class CreateComplaintRequest {

    private UUID tenantId;
    private String category;
    private String title;
    private String description;
    private String priority;

    public CreateComplaintRequest() {}

    public UUID getTenantId() { return tenantId; }
    public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
}
