package com.pgplatform.modules.mess.dto;

import com.pgplatform.modules.mess.MealType;
import java.util.List;

public class MealForecastDto {

    private MealType mealType;
    private String menuTitle;
    private String itemsDescription;
    private String timings;
    private String cutoffTime;
    private Boolean isSpecial;
    private int totalEligible;
    private int optOutCount;
    private int expectedHeadcount;
    private List<MealOptOutResponse> optedOutResidents;

    public MealForecastDto() {}

    public MealType getMealType() { return mealType; }
    public void setMealType(MealType mealType) { this.mealType = mealType; }

    public String getMenuTitle() { return menuTitle; }
    public void setMenuTitle(String menuTitle) { this.menuTitle = menuTitle; }

    public String getItemsDescription() { return itemsDescription; }
    public void setItemsDescription(String itemsDescription) { this.itemsDescription = itemsDescription; }

    public String getTimings() { return timings; }
    public void setTimings(String timings) { this.timings = timings; }

    public String getCutoffTime() { return cutoffTime; }
    public void setCutoffTime(String cutoffTime) { this.cutoffTime = cutoffTime; }

    public Boolean getIsSpecial() { return isSpecial; }
    public void setIsSpecial(Boolean isSpecial) { this.isSpecial = isSpecial; }

    public int getTotalEligible() { return totalEligible; }
    public void setTotalEligible(int totalEligible) { this.totalEligible = totalEligible; }

    public int getOptOutCount() { return optOutCount; }
    public void setOptOutCount(int optOutCount) { this.optOutCount = optOutCount; }

    public int getExpectedHeadcount() { return expectedHeadcount; }
    public void setExpectedHeadcount(int expectedHeadcount) { this.expectedHeadcount = expectedHeadcount; }

    public List<MealOptOutResponse> getOptedOutResidents() { return optedOutResidents; }
    public void setOptedOutResidents(List<MealOptOutResponse> optedOutResidents) { this.optedOutResidents = optedOutResidents; }
}
