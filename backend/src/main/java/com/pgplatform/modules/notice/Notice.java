package com.pgplatform.modules.notice;

import com.pgplatform.modules.property.Property;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "notices")
public class Notice {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    private Property property;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(length = 40)
    private String category = "GENERAL"; // GENERAL, MAINTENANCE, EMERGENCY, EVENT, RULE_UPDATE

    @Column(length = 20, nullable = false)
    private String priority = "NORMAL"; // NORMAL, HIGH, URGENT

    @Column(nullable = false)
    private boolean pinned = false;

    @Column(name = "author_name", length = 100)
    private String authorName = "Property Management";

    @Column(name = "expires_at")
    private Instant expiresAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Notice() {}

    public Notice(Property property, String title, String content, String category, String priority, boolean pinned, String authorName, Instant expiresAt) {
        this.property = property;
        this.title = title;
        this.content = content;
        this.category = category != null ? category : "GENERAL";
        this.priority = priority != null ? priority : "NORMAL";
        this.pinned = pinned;
        this.authorName = authorName != null ? authorName : "Property Management";
        this.expiresAt = expiresAt;
        this.createdAt = Instant.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public Property getProperty() { return property; }
    public void setProperty(Property property) { this.property = property; }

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
}
