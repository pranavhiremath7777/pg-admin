package com.pgplatform.modules.mess.dto;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public class KitchenForecastResponse {

    private UUID propertyId;
    private LocalDate date;
    private DayOfWeek dayOfWeek;
    private int activeResidentsCount;
    private int totalOptOutsToday;
    private List<MealForecastDto> meals;

    public KitchenForecastResponse() {}

    public UUID getPropertyId() { return propertyId; }
    public void setPropertyId(UUID propertyId) { this.propertyId = propertyId; }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public DayOfWeek getDayOfWeek() { return dayOfWeek; }
    public void setDayOfWeek(DayOfWeek dayOfWeek) { this.dayOfWeek = dayOfWeek; }

    public int getActiveResidentsCount() { return activeResidentsCount; }
    public void setActiveResidentsCount(int activeResidentsCount) { this.activeResidentsCount = activeResidentsCount; }

    public int getTotalOptOutsToday() { return totalOptOutsToday; }
    public void setTotalOptOutsToday(int totalOptOutsToday) { this.totalOptOutsToday = totalOptOutsToday; }

    public List<MealForecastDto> getMeals() { return meals; }
    public void setMeals(List<MealForecastDto> meals) { this.meals = meals; }
}
