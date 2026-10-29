package com.pgplatform.modules.billing;

import com.pgplatform.modules.property.Property;
import com.pgplatform.modules.tenant.Tenant;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "payments")
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    private Property property;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "invoice_id", nullable = false)
    private RentInvoice invoice;

    @Column(name = "payment_number", nullable = false, unique = true, length = 60)
    private String paymentNumber;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @Column(name = "payment_method", nullable = false, length = 30) // 'UPI', 'BANK_TRANSFER', 'CASH', 'CARD'
    private String paymentMethod;

    @Column(name = "payment_gateway_ref", length = 100)
    private String paymentGatewayRef;

    @Column(length = 30)
    private String status = "SUCCESS"; // 'SUCCESS', 'FAILED', 'PENDING_VERIFICATION'

    @Column(name = "payment_timestamp")
    private LocalDateTime paymentTimestamp = LocalDateTime.now();

    @Column(columnDefinition = "TEXT")
    private String notes;

    public Payment() {}

    public Payment(Property property, Tenant tenant, RentInvoice invoice, String paymentNumber, BigDecimal amount, String paymentMethod) {
        this.property = property;
        this.tenant = tenant;
        this.invoice = invoice;
        this.paymentNumber = paymentNumber;
        this.amount = amount;
        this.paymentMethod = paymentMethod;
        this.status = "SUCCESS";
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public Property getProperty() {
        return property;
    }

    public void setProperty(Property property) {
        this.property = property;
    }

    public Tenant getTenant() {
        return tenant;
    }

    public void setTenant(Tenant tenant) {
        this.tenant = tenant;
    }

    public RentInvoice getInvoice() {
        return invoice;
    }

    public void setInvoice(RentInvoice invoice) {
        this.invoice = invoice;
    }

    public String getPaymentNumber() {
        return paymentNumber;
    }

    public void setPaymentNumber(String paymentNumber) {
        this.paymentNumber = paymentNumber;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getPaymentGatewayRef() {
        return paymentGatewayRef;
    }

    public void setPaymentGatewayRef(String paymentGatewayRef) {
        this.paymentGatewayRef = paymentGatewayRef;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getPaymentTimestamp() {
        return paymentTimestamp;
    }

    public void setPaymentTimestamp(LocalDateTime paymentTimestamp) {
        this.paymentTimestamp = paymentTimestamp;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
