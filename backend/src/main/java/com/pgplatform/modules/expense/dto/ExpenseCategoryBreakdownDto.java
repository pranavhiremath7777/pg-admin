package com.pgplatform.modules.expense.dto;

import java.math.BigDecimal;

public class ExpenseCategoryBreakdownDto {

    private String category;
    private BigDecimal totalAmount;
    private Double percentage;
    private long count;

    public ExpenseCategoryBreakdownDto() {}

    public ExpenseCategoryBreakdownDto(String category, BigDecimal totalAmount, Double percentage, long count) {
        this.category = category;
        this.totalAmount = totalAmount;
        this.percentage = percentage;
        this.count = count;
    }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public Double getPercentage() { return percentage; }
    public void setPercentage(Double percentage) { this.percentage = percentage; }

    public long getCount() { return count; }
    public void setCount(long count) { this.count = count; }
}
