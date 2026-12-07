package com.pgplatform.modules.inventory.dto;

import java.math.BigDecimal;
import java.util.UUID;

public class BedDto {

    private UUID id;
    private UUID roomId;
    private String roomNumber;
    private Integer floorNumber;
    private String bedCode;
    private BigDecimal monthlyRent;
    private String status;
    private String tenantName;
    private String tenantPhone;
    private String tenantStatus;
    private BigDecimal agreedMonthlyRent;

    public BedDto() {}

    public BedDto(UUID id, UUID roomId, String roomNumber, Integer floorNumber, String bedCode, BigDecimal monthlyRent, String status) {
        this.id = id;
        this.roomId = roomId;
        this.roomNumber = roomNumber;
        this.floorNumber = floorNumber;
        this.bedCode = bedCode;
        this.monthlyRent = monthlyRent;
        this.status = status;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getRoomId() { return roomId; }
    public void setRoomId(UUID roomId) { this.roomId = roomId; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public Integer getFloorNumber() { return floorNumber; }
    public void setFloorNumber(Integer floorNumber) { this.floorNumber = floorNumber; }

    public String getBedCode() { return bedCode; }
    public void setBedCode(String bedCode) { this.bedCode = bedCode; }

    public BigDecimal getMonthlyRent() { return monthlyRent; }
    public void setMonthlyRent(BigDecimal monthlyRent) { this.monthlyRent = monthlyRent; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getTenantName() { return tenantName; }
    public void setTenantName(String tenantName) { this.tenantName = tenantName; }

    public String getTenantPhone() { return tenantPhone; }
    public void setTenantPhone(String tenantPhone) { this.tenantPhone = tenantPhone; }

    public String getTenantStatus() { return tenantStatus; }
    public void setTenantStatus(String tenantStatus) { this.tenantStatus = tenantStatus; }

    public BigDecimal getAgreedMonthlyRent() { return agreedMonthlyRent; }
    public void setAgreedMonthlyRent(BigDecimal agreedMonthlyRent) { this.agreedMonthlyRent = agreedMonthlyRent; }
}
