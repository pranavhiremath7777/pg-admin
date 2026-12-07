package com.pgplatform.modules.expense.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

public class ExpenseResponse {

    private UUID id;
    private UUID propertyId;
    private String category;
    private BigDecimal amount;
    private LocalDate expenseDate;
    private String paymentMode;
    private String vendorName;
    private String description;
    private String invoiceAttachmentUrl;
    private LocalDateTime createdAt;

    public ExpenseResponse() {}

    public ExpenseResponse(UUID id, UUID propertyId, String category, BigDecimal amount, LocalDate expenseDate,
                           String paymentMode, String vendorName, String description, String invoiceAttachmentUrl,
                           LocalDateTime createdAt) {
        this.id = id;
        this.propertyId = propertyId;
        this.category = category;
        this.amount = amount;
        this.expenseDate = expenseDate;
        this.paymentMode = paymentMode;
        this.vendorName = vendorName;
        this.description = description;
        this.invoiceAttachmentUrl = invoiceAttachmentUrl;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getPropertyId() { return propertyId; }
    public void setPropertyId(UUID propertyId) { this.propertyId = propertyId; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public LocalDate getExpenseDate() { return expenseDate; }
    public void setExpenseDate(LocalDate expenseDate) { this.expenseDate = expenseDate; }

    public String getPaymentMode() { return paymentMode; }
    public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }

    public String getVendorName() { return vendorName; }
    public void setVendorName(String vendorName) { this.vendorName = vendorName; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getInvoiceAttachmentUrl() { return invoiceAttachmentUrl; }
    public void setInvoiceAttachmentUrl(String invoiceAttachmentUrl) { this.invoiceAttachmentUrl = invoiceAttachmentUrl; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
