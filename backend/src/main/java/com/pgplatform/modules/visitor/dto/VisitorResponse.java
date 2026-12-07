package com.pgplatform.modules.visitor.dto;

import java.time.Instant;
import java.util.UUID;

public class VisitorResponse {

    private UUID id;
    private UUID propertyId;
    private UUID tenantId;
    private String tenantName;
    private String hostRoom;
    private String hostBed;
    private String visitorName;
    private String visitorPhone;
    private String passNumber;
    private String purpose;
    private Instant checkInTime;
    private Instant checkOutTime;
    private String status;
    private long durationMinutes;

    public VisitorResponse() {}

    public VisitorResponse(UUID id, UUID propertyId, UUID tenantId, String tenantName, String hostRoom,
                           String hostBed, String visitorName, String visitorPhone, String passNumber,
                           String purpose, Instant checkInTime, Instant checkOutTime, String status,
                           long durationMinutes) {
        this.id = id;
        this.propertyId = propertyId;
        this.tenantId = tenantId;
        this.tenantName = tenantName;
        this.hostRoom = hostRoom;
        this.hostBed = hostBed;
        this.visitorName = visitorName;
        this.visitorPhone = visitorPhone;
        this.passNumber = passNumber;
        this.purpose = purpose;
        this.checkInTime = checkInTime;
        this.checkOutTime = checkOutTime;
        this.status = status;
        this.durationMinutes = durationMinutes;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getPropertyId() { return propertyId; }
    public void setPropertyId(UUID propertyId) { this.propertyId = propertyId; }

    public UUID getTenantId() { return tenantId; }
    public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }

    public String getTenantName() { return tenantName; }
    public void setTenantName(String tenantName) { this.tenantName = tenantName; }

    public String getHostRoom() { return hostRoom; }
    public void setHostRoom(String hostRoom) { this.hostRoom = hostRoom; }

    public String getHostBed() { return hostBed; }
    public void setHostBed(String hostBed) { this.hostBed = hostBed; }

    public String getVisitorName() { return visitorName; }
    public void setVisitorName(String visitorName) { this.visitorName = visitorName; }

    public String getVisitorPhone() { return visitorPhone; }
    public void setVisitorPhone(String visitorPhone) { this.visitorPhone = visitorPhone; }

    public String getPassNumber() { return passNumber; }
    public void setPassNumber(String passNumber) { this.passNumber = passNumber; }

    public String getPurpose() { return purpose; }
    public void setPurpose(String purpose) { this.purpose = purpose; }

    public Instant getCheckInTime() { return checkInTime; }
    public void setCheckInTime(Instant checkInTime) { this.checkInTime = checkInTime; }

    public Instant getCheckOutTime() { return checkOutTime; }
    public void setCheckOutTime(Instant checkOutTime) { this.checkOutTime = checkOutTime; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public long getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(long durationMinutes) { this.durationMinutes = durationMinutes; }
}
