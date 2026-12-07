package com.pgplatform.modules.mess.dto;

import com.pgplatform.modules.mess.MealType;
import java.time.DayOfWeek;
import java.util.UUID;

public class SaveFoodMenuRequest {

    private UUID propertyId;
    private DayOfWeek dayOfWeek;
    private MealType mealType;
    private String title;
    private String itemsDescription;
    private String timings;
    private String cutoffTime;
    private Boolean isSpecial;

    public SaveFoodMenuRequest() {}

    public UUID getPropertyId() { return propertyId; }
    public void setPropertyId(UUID propertyId) { this.propertyId = propertyId; }

    public DayOfWeek getDayOfWeek() { return dayOfWeek; }
    public void setDayOfWeek(DayOfWeek dayOfWeek) { this.dayOfWeek = dayOfWeek; }

    public MealType getMealType() { return mealType; }
    public void setMealType(MealType mealType) { this.mealType = mealType; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getItemsDescription() { return itemsDescription; }
    public void setItemsDescription(String itemsDescription) { this.itemsDescription = itemsDescription; }

    public String getTimings() { return timings; }
    public void setTimings(String timings) { this.timings = timings; }

    public String getCutoffTime() { return cutoffTime; }
    public void setCutoffTime(String cutoffTime) { this.cutoffTime = cutoffTime; }

    public Boolean getIsSpecial() { return isSpecial; }
    public void setIsSpecial(Boolean isSpecial) { this.isSpecial = isSpecial; }
}
