package com.pgplatform.modules.mess.dto;

import com.pgplatform.modules.mess.MealType;
import java.time.LocalDate;
import java.util.UUID;

public class MealOptOutRequest {

    private UUID propertyId;
    private UUID tenantId;
    private LocalDate mealDate;
    private MealType mealType;
    private String reason;

    public MealOptOutRequest() {}

    public UUID getPropertyId() { return propertyId; }
    public void setPropertyId(UUID propertyId) { this.propertyId = propertyId; }

    public UUID getTenantId() { return tenantId; }
    public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }

    public LocalDate getMealDate() { return mealDate; }
    public void setMealDate(LocalDate mealDate) { this.mealDate = mealDate; }

    public MealType getMealType() { return mealType; }
    public void setMealType(MealType mealType) { this.mealType = mealType; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
