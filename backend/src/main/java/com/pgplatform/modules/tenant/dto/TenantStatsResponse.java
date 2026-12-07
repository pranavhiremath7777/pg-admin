package com.pgplatform.modules.tenant.dto;

import java.math.BigDecimal;

public class TenantStatsResponse {

    private long totalTenants;
    private long activeTenants;
    private long noticePeriodTenants;
    private long totalBeds;
    private long availableBeds;
    private long occupiedBeds;
    private BigDecimal totalMonthlyRentRoll;

    public TenantStatsResponse() {}

    public long getTotalTenants() { return totalTenants; }
    public void setTotalTenants(long totalTenants) { this.totalTenants = totalTenants; }

    public long getActiveTenants() { return activeTenants; }
    public void setActiveTenants(long activeTenants) { this.activeTenants = activeTenants; }

    public long getNoticePeriodTenants() { return noticePeriodTenants; }
    public void setNoticePeriodTenants(long noticePeriodTenants) { this.noticePeriodTenants = noticePeriodTenants; }

    public long getTotalBeds() { return totalBeds; }
    public void setTotalBeds(long totalBeds) { this.totalBeds = totalBeds; }

    public long getAvailableBeds() { return availableBeds; }
    public void setAvailableBeds(long availableBeds) { this.availableBeds = availableBeds; }

    public long getOccupiedBeds() { return occupiedBeds; }
    public void setOccupiedBeds(long occupiedBeds) { this.occupiedBeds = occupiedBeds; }

    public BigDecimal getTotalMonthlyRentRoll() { return totalMonthlyRentRoll; }
    public void setTotalMonthlyRentRoll(BigDecimal totalMonthlyRentRoll) { this.totalMonthlyRentRoll = totalMonthlyRentRoll; }
}
