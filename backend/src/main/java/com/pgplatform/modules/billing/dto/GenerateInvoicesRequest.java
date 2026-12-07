package com.pgplatform.modules.billing.dto;

public class GenerateInvoicesRequest {

    private String monthYear;

    public GenerateInvoicesRequest() {}

    public String getMonthYear() { return monthYear; }
    public void setMonthYear(String monthYear) { this.monthYear = monthYear; }
}
