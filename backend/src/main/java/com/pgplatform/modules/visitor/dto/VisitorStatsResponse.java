package com.pgplatform.modules.visitor.dto;

public class VisitorStatsResponse {

    private long currentlyInside;
    private long todayTotal;
    private long checkedOutToday;

    public VisitorStatsResponse() {}

    public VisitorStatsResponse(long currentlyInside, long todayTotal, long checkedOutToday) {
        this.currentlyInside = currentlyInside;
        this.todayTotal = todayTotal;
        this.checkedOutToday = checkedOutToday;
    }

    public long getCurrentlyInside() { return currentlyInside; }
    public void setCurrentlyInside(long currentlyInside) { this.currentlyInside = currentlyInside; }

    public long getTodayTotal() { return todayTotal; }
    public void setTodayTotal(long todayTotal) { this.todayTotal = todayTotal; }

    public long getCheckedOutToday() { return checkedOutToday; }
    public void setCheckedOutToday(long checkedOutToday) { this.checkedOutToday = checkedOutToday; }
}
