package com.pgplatform.modules.inventory.dto;

import java.math.BigDecimal;

public class UpdateRoomRequest {

    private Integer floorNumber;
    private String roomNumber;
    private String roomType;
    private BigDecimal baseRent;
    private Boolean hasAirConditioner;
    private Boolean hasAttachedBathroom;
    private Boolean hasBalcony;

    public UpdateRoomRequest() {}

    public Integer getFloorNumber() { return floorNumber; }
    public void setFloorNumber(Integer floorNumber) { this.floorNumber = floorNumber; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getRoomType() { return roomType; }
    public void setRoomType(String roomType) { this.roomType = roomType; }

    public BigDecimal getBaseRent() { return baseRent; }
    public void setBaseRent(BigDecimal baseRent) { this.baseRent = baseRent; }

    public Boolean getHasAirConditioner() { return hasAirConditioner; }
    public void setHasAirConditioner(Boolean hasAirConditioner) { this.hasAirConditioner = hasAirConditioner; }

    public Boolean getHasAttachedBathroom() { return hasAttachedBathroom; }
    public void setHasAttachedBathroom(Boolean hasAttachedBathroom) { this.hasAttachedBathroom = hasAttachedBathroom; }

    public Boolean getHasBalcony() { return hasBalcony; }
    public void setHasBalcony(Boolean hasBalcony) { this.hasBalcony = hasBalcony; }
}
