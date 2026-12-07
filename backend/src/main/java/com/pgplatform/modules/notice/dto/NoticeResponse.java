package com.pgplatform.modules.notice.dto;

import java.time.Instant;
import java.util.UUID;

public class NoticeResponse {

    private UUID id;
    private UUID propertyId;
    private String propertyName;
    private String title;
    private String content;
    private String category;
    private String priority;
    private boolean pinned;
    private String authorName;
    private Instant expiresAt;
    private Instant createdAt;
    private boolean expired;

    public NoticeResponse() {}

    public NoticeResponse(UUID id, UUID propertyId, String propertyName, String title, String content,
                          String category, String priority, boolean pinned, String authorName,
                          Instant expiresAt, Instant createdAt, boolean expired) {
        this.id = id;
        this.propertyId = propertyId;
        this.propertyName = propertyName;
        this.title = title;
        this.content = content;
        this.category = category;
        this.priority = priority;
        this.pinned = pinned;
        this.authorName = authorName;
        this.expiresAt = expiresAt;
        this.createdAt = createdAt;
        this.expired = expired;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getPropertyId() { return propertyId; }
    public void setPropertyId(UUID propertyId) { this.propertyId = propertyId; }

    public String getPropertyName() { return propertyName; }
    public void setPropertyName(String propertyName) { this.propertyName = propertyName; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public boolean isPinned() { return pinned; }
    public void setPinned(boolean pinned) { this.pinned = pinned; }

    public String getAuthorName() { return authorName; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }

    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public boolean isExpired() { return expired; }
    public void setExpired(boolean expired) { this.expired = expired; }
}
