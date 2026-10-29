package com.pgplatform.modules.expense;

import com.pgplatform.modules.property.Property;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "property_expenses")
public class PropertyExpense {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    private Property property;

    @Column(nullable = false, length = 50)
    private String category; // 'ELECTRICITY_BILL', 'WATER_BILL', 'GROCERY', 'STAFF_SALARY', 'INTERNET', 'REPAIRS', 'OTHER'

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @Column(name = "expense_date", nullable = false)
    private LocalDate expenseDate;

    @Column(name = "payment_mode", length = 30)
    private String paymentMode; // 'UPI', 'BANK_TRANSFER', 'CASH', 'CHEQUE'

    @Column(name = "vendor_name", length = 120)
    private String vendorName;

    @Column(name = "invoice_attachment_url", columnDefinition = "TEXT")
    private String invoiceAttachmentUrl;

    @Column(columnDefinition = "TEXT")
    private String description;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public PropertyExpense() {}

    public PropertyExpense(Property property, String category, BigDecimal amount, LocalDate expenseDate, String paymentMode, String vendorName, String description, String invoiceAttachmentUrl) {
        this.property = property;
        this.category = category;
        this.amount = amount;
        this.expenseDate = expenseDate;
        this.paymentMode = paymentMode;
        this.vendorName = vendorName;
        this.description = description;
        this.invoiceAttachmentUrl = invoiceAttachmentUrl;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public Property getProperty() { return property; }
    public void setProperty(Property property) { this.property = property; }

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

    public String getInvoiceAttachmentUrl() { return invoiceAttachmentUrl; }
    public void setInvoiceAttachmentUrl(String invoiceAttachmentUrl) { this.invoiceAttachmentUrl = invoiceAttachmentUrl; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDateTime getCreatedAt() { return createdAt; }
}
