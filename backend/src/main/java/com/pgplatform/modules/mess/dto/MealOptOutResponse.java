package com.pgplatform.modules.mess.dto;

import com.pgplatform.modules.mess.MealType;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public class MealOptOutResponse {

    private UUID id;
    private UUID propertyId;
    private UUID tenantId;
    private String tenantName;
    private String roomNumber;
    private String bedCode;
    private LocalDate mealDate;
    private MealType mealType;
    private String reason;
    private LocalDateTime optedOutAt;

    public MealOptOutResponse() {}

    public MealOptOutResponse(UUID id, UUID propertyId, UUID tenantId, String tenantName, String roomNumber,
                              String bedCode, LocalDate mealDate, MealType mealType, String reason,
                              LocalDateTime optedOutAt) {
        this.id = id;
        this.propertyId = propertyId;
        this.tenantId = tenantId;
        this.tenantName = tenantName;
        this.roomNumber = roomNumber;
        this.bedCode = bedCode;
        this.mealDate = mealDate;
        this.mealType = mealType;
        this.reason = reason;
        this.optedOutAt = optedOutAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getPropertyId() { return propertyId; }
    public void setPropertyId(UUID propertyId) { this.propertyId = propertyId; }

    public UUID getTenantId() { return tenantId; }
    public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }

    public String getTenantName() { return tenantName; }
    public void setTenantName(String tenantName) { this.tenantName = tenantName; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getBedCode() { return bedCode; }
    public void setBedCode(String bedCode) { this.bedCode = bedCode; }

    public LocalDate getMealDate() { return mealDate; }
    public void setMealDate(LocalDate mealDate) { this.mealDate = mealDate; }

    public MealType getMealType() { return mealType; }
    public void setMealType(MealType mealType) { this.mealType = mealType; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public LocalDateTime getOptedOutAt() { return optedOutAt; }
    public void setOptedOutAt(LocalDateTime optedOutAt) { this.optedOutAt = optedOutAt; }
}
