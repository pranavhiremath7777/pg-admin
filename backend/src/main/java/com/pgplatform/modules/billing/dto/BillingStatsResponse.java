package com.pgplatform.modules.billing.dto;

import java.math.BigDecimal;

public class BillingStatsResponse {

    private BigDecimal totalBilledAmount;
    private BigDecimal totalCollectedAmount;
    private BigDecimal totalOutstandingAmount;
    private long totalInvoicesCount;
    private long paidInvoicesCount;
    private long pendingInvoicesCount;
    private long overdueInvoicesCount;
    private int collectionPercentage;

    public BillingStatsResponse() {}

    public BigDecimal getTotalBilledAmount() { return totalBilledAmount; }
    public void setTotalBilledAmount(BigDecimal totalBilledAmount) { this.totalBilledAmount = totalBilledAmount; }

    public BigDecimal getTotalCollectedAmount() { return totalCollectedAmount; }
    public void setTotalCollectedAmount(BigDecimal totalCollectedAmount) { this.totalCollectedAmount = totalCollectedAmount; }

    public BigDecimal getTotalOutstandingAmount() { return totalOutstandingAmount; }
    public void setTotalOutstandingAmount(BigDecimal totalOutstandingAmount) { this.totalOutstandingAmount = totalOutstandingAmount; }

    public long getTotalInvoicesCount() { return totalInvoicesCount; }
    public void setTotalInvoicesCount(long totalInvoicesCount) { this.totalInvoicesCount = totalInvoicesCount; }

    public long getPaidInvoicesCount() { return paidInvoicesCount; }
    public void setPaidInvoicesCount(long paidInvoicesCount) { this.paidInvoicesCount = paidInvoicesCount; }

    public long getPendingInvoicesCount() { return pendingInvoicesCount; }
    public void setPendingInvoicesCount(long pendingInvoicesCount) { this.pendingInvoicesCount = pendingInvoicesCount; }

    public long getOverdueInvoicesCount() { return overdueInvoicesCount; }
    public void setOverdueInvoicesCount(long overdueInvoicesCount) { this.overdueInvoicesCount = overdueInvoicesCount; }

    public int getCollectionPercentage() { return collectionPercentage; }
    public void setCollectionPercentage(int collectionPercentage) { this.collectionPercentage = collectionPercentage; }
}
