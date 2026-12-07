package com.pgplatform.modules.expense.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public class CreateExpenseRequest {

    private UUID propertyId;
    private String category;
    private BigDecimal amount;
    private LocalDate expenseDate;
    private String paymentMode;
    private String vendorName;
    private String description;
    private String invoiceAttachmentUrl;

    public CreateExpenseRequest() {}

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
}
