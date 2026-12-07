package com.pgplatform.modules.expense.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public class ProfitLossResponse {

    private UUID propertyId;
    private String monthYear;
    private BigDecimal totalRentInvoiced;
    private BigDecimal totalRevenueCollected;
    private BigDecimal totalExpenses;
    private BigDecimal netProfit;
    private Double profitMarginPercent;
    private List<ExpenseCategoryBreakdownDto> categoryBreakdown;
    private List<ExpenseResponse> recentExpenses;

    public ProfitLossResponse() {}

    public UUID getPropertyId() { return propertyId; }
    public void setPropertyId(UUID propertyId) { this.propertyId = propertyId; }

    public String getMonthYear() { return monthYear; }
    public void setMonthYear(String monthYear) { this.monthYear = monthYear; }

    public BigDecimal getTotalRentInvoiced() { return totalRentInvoiced; }
    public void setTotalRentInvoiced(BigDecimal totalRentInvoiced) { this.totalRentInvoiced = totalRentInvoiced; }

    public BigDecimal getTotalRevenueCollected() { return totalRevenueCollected; }
    public void setTotalRevenueCollected(BigDecimal totalRevenueCollected) { this.totalRevenueCollected = totalRevenueCollected; }

    public BigDecimal getTotalExpenses() { return totalExpenses; }
    public void setTotalExpenses(BigDecimal totalExpenses) { this.totalExpenses = totalExpenses; }

    public BigDecimal getNetProfit() { return netProfit; }
    public void setNetProfit(BigDecimal netProfit) { this.netProfit = netProfit; }

    public Double getProfitMarginPercent() { return profitMarginPercent; }
    public void setProfitMarginPercent(Double profitMarginPercent) { this.profitMarginPercent = profitMarginPercent; }

    public List<ExpenseCategoryBreakdownDto> getCategoryBreakdown() { return categoryBreakdown; }
    public void setCategoryBreakdown(List<ExpenseCategoryBreakdownDto> categoryBreakdown) { this.categoryBreakdown = categoryBreakdown; }

    public List<ExpenseResponse> getRecentExpenses() { return recentExpenses; }
    public void setRecentExpenses(List<ExpenseResponse> recentExpenses) { this.recentExpenses = recentExpenses; }
}
