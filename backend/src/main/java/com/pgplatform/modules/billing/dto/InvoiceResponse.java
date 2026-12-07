package com.pgplatform.modules.billing.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public class InvoiceResponse {

    private UUID id;
    private String invoiceNumber;
    private String billingMonthYear;
    private BigDecimal baseRent;
    private BigDecimal electricityCharge;
    private BigDecimal maintenanceCharge;
    private BigDecimal otherAddons;
    private BigDecimal lateFee;
    private BigDecimal discount;
    private BigDecimal totalAmount;
    private BigDecimal paidAmount;
    private BigDecimal balanceDue;
    private LocalDate dueDate;
    private String status;
    private LocalDateTime createdAt;
    private UUID tenantId;
    private String tenantName;
    private String tenantPhone;
    private String tenantEmail;
    private String bedCode;
    private String roomNumber;
    private Integer floorNumber;
    private UUID propertyId;
    private String propertyName;
    private List<PaymentDto> payments;

    public InvoiceResponse() {}

    public static class PaymentDto {
        private UUID id;
        private String paymentNumber;
        private BigDecimal amount;
        private String paymentMethod;
        private String paymentGatewayRef;
        private String status;
        private LocalDateTime paymentTimestamp;
        private String notes;

        public PaymentDto() {}

        public PaymentDto(UUID id, String paymentNumber, BigDecimal amount, String paymentMethod,
                          String paymentGatewayRef, String status, LocalDateTime paymentTimestamp, String notes) {
            this.id = id;
            this.paymentNumber = paymentNumber;
            this.amount = amount;
            this.paymentMethod = paymentMethod;
            this.paymentGatewayRef = paymentGatewayRef;
            this.status = status;
            this.paymentTimestamp = paymentTimestamp;
            this.notes = notes;
        }

        public UUID getId() { return id; }
        public void setId(UUID id) { this.id = id; }

        public String getPaymentNumber() { return paymentNumber; }
        public void setPaymentNumber(String paymentNumber) { this.paymentNumber = paymentNumber; }

        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }

        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

        public String getPaymentGatewayRef() { return paymentGatewayRef; }
        public void setPaymentGatewayRef(String paymentGatewayRef) { this.paymentGatewayRef = paymentGatewayRef; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }

        public LocalDateTime getPaymentTimestamp() { return paymentTimestamp; }
        public void setPaymentTimestamp(LocalDateTime paymentTimestamp) { this.paymentTimestamp = paymentTimestamp; }

        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getInvoiceNumber() { return invoiceNumber; }
    public void setInvoiceNumber(String invoiceNumber) { this.invoiceNumber = invoiceNumber; }

    public String getBillingMonthYear() { return billingMonthYear; }
    public void setBillingMonthYear(String billingMonthYear) { this.billingMonthYear = billingMonthYear; }

    public BigDecimal getBaseRent() { return baseRent; }
    public void setBaseRent(BigDecimal baseRent) { this.baseRent = baseRent; }

    public BigDecimal getElectricityCharge() { return electricityCharge; }
    public void setElectricityCharge(BigDecimal electricityCharge) { this.electricityCharge = electricityCharge; }

    public BigDecimal getMaintenanceCharge() { return maintenanceCharge; }
    public void setMaintenanceCharge(BigDecimal maintenanceCharge) { this.maintenanceCharge = maintenanceCharge; }

    public BigDecimal getOtherAddons() { return otherAddons; }
    public void setOtherAddons(BigDecimal otherAddons) { this.otherAddons = otherAddons; }

    public BigDecimal getLateFee() { return lateFee; }
    public void setLateFee(BigDecimal lateFee) { this.lateFee = lateFee; }

    public BigDecimal getDiscount() { return discount; }
    public void setDiscount(BigDecimal discount) { this.discount = discount; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public BigDecimal getPaidAmount() { return paidAmount; }
    public void setPaidAmount(BigDecimal paidAmount) { this.paidAmount = paidAmount; }

    public BigDecimal getBalanceDue() { return balanceDue; }
    public void setBalanceDue(BigDecimal balanceDue) { this.balanceDue = balanceDue; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public UUID getTenantId() { return tenantId; }
    public void setTenantId(UUID tenantId) { this.tenantId = tenantId; }

    public String getTenantName() { return tenantName; }
    public void setTenantName(String tenantName) { this.tenantName = tenantName; }

    public String getTenantPhone() { return tenantPhone; }
    public void setTenantPhone(String tenantPhone) { this.tenantPhone = tenantPhone; }

    public String getTenantEmail() { return tenantEmail; }
    public void setTenantEmail(String tenantEmail) { this.tenantEmail = tenantEmail; }

    public String getBedCode() { return bedCode; }
    public void setBedCode(String bedCode) { this.bedCode = bedCode; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public Integer getFloorNumber() { return floorNumber; }
    public void setFloorNumber(Integer floorNumber) { this.floorNumber = floorNumber; }

    public UUID getPropertyId() { return propertyId; }
    public void setPropertyId(UUID propertyId) { this.propertyId = propertyId; }

    public String getPropertyName() { return propertyName; }
    public void setPropertyName(String propertyName) { this.propertyName = propertyName; }

    public List<PaymentDto> getPayments() { return payments; }
    public void setPayments(List<PaymentDto> payments) { this.payments = payments; }
}
