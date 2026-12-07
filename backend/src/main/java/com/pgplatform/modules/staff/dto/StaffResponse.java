package com.pgplatform.modules.staff.dto;

import com.pgplatform.modules.staff.Staff;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public class StaffResponse {

    private UUID id;
    private UUID propertyId;
    private String propertyName;
    private String name;
    private String role;
    private String phone;
    private String status;
    private String avatarColor;
    private BigDecimal salary;
    private String emergencyContact;
    private LocalDateTime createdAt;

    public StaffResponse() {}

    public StaffResponse(Staff s) {
        this.id = s.getId();
        if (s.getProperty() != null) {
            this.propertyId = s.getProperty().getId();
            this.propertyName = s.getProperty().getName();
        }
        this.name = s.getName();
        this.role = s.getRole();
        this.phone = s.getPhone();
        this.status = s.getStatus();
        this.avatarColor = s.getAvatarColor();
        this.salary = s.getSalary();
        this.emergencyContact = s.getEmergencyContact();
        this.createdAt = s.getCreatedAt();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getPropertyId() { return propertyId; }
    public void setPropertyId(UUID propertyId) { this.propertyId = propertyId; }

    public String getPropertyName() { return propertyName; }
    public void setPropertyName(String propertyName) { this.propertyName = propertyName; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAvatarColor() { return avatarColor; }
    public void setAvatarColor(String avatarColor) { this.avatarColor = avatarColor; }

    public BigDecimal getSalary() { return salary; }
    public void setSalary(BigDecimal salary) { this.salary = salary; }

    public String getEmergencyContact() { return emergencyContact; }
    public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
