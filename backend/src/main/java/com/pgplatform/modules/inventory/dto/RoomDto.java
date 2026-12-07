package com.pgplatform.modules.inventory.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public class RoomDto {

    private UUID id;
    private String roomNumber;
    private Integer floorNumber;
    private String roomType;
    private BigDecimal baseRentPerBed;
    private Boolean hasAttachedBathroom;
    private Boolean hasAirConditioner;
    private Boolean hasBalcony;
    private String status;
    private List<BedDto> beds;

    public RoomDto() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public Integer getFloorNumber() { return floorNumber; }
    public void setFloorNumber(Integer floorNumber) { this.floorNumber = floorNumber; }

    public String getRoomType() { return roomType; }
    public void setRoomType(String roomType) { this.roomType = roomType; }

    public BigDecimal getBaseRentPerBed() { return baseRentPerBed; }
    public void setBaseRentPerBed(BigDecimal baseRentPerBed) { this.baseRentPerBed = baseRentPerBed; }

    public Boolean getHasAttachedBathroom() { return hasAttachedBathroom; }
    public void setHasAttachedBathroom(Boolean hasAttachedBathroom) { this.hasAttachedBathroom = hasAttachedBathroom; }

    public Boolean getHasAirConditioner() { return hasAirConditioner; }
    public void setHasAirConditioner(Boolean hasAirConditioner) { this.hasAirConditioner = hasAirConditioner; }

    public Boolean getHasBalcony() { return hasBalcony; }
    public void setHasBalcony(Boolean hasBalcony) { this.hasBalcony = hasBalcony; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public List<BedDto> getBeds() { return beds; }
    public void setBeds(List<BedDto> beds) { this.beds = beds; }
}
