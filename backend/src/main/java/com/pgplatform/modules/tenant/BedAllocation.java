package com.pgplatform.modules.tenant;

import com.pgplatform.modules.inventory.Bed;
import com.pgplatform.modules.property.Property;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "bed_allocations")
public class BedAllocation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bed_id", nullable = false)
    private Bed bed;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    private Property property;

    @Column(name = "check_in_date", nullable = false)
    private LocalDate checkInDate;

    @Column(name = "expected_check_out_date")
    private LocalDate expectedCheckOutDate;

    @Column(name = "actual_check_out_date")
    private LocalDate actualCheckOutDate;

    @Column(name = "agreed_monthly_rent", nullable = false, precision = 10, scale = 2)
    private BigDecimal agreedMonthlyRent;

    @Column(name = "security_deposit_paid", nullable = false, precision = 10, scale = 2)
    private BigDecimal securityDepositPaid = BigDecimal.ZERO;

    @Column(name = "deposit_refund_status", length = 30)
    private String depositRefundStatus = "NOT_APPLICABLE"; // 'NOT_APPLICABLE', 'PENDING', 'PROCESSED', 'DEDUCTED'

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public BedAllocation() {}

    public BedAllocation(Tenant tenant, Bed bed, Property property, LocalDate checkInDate, BigDecimal agreedMonthlyRent, BigDecimal securityDepositPaid) {
        this.tenant = tenant;
        this.bed = bed;
        this.property = property;
        this.checkInDate = checkInDate;
        this.agreedMonthlyRent = agreedMonthlyRent;
        this.securityDepositPaid = securityDepositPaid;
        this.isActive = true;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public Tenant getTenant() {
        return tenant;
    }

    public void setTenant(Tenant tenant) {
        this.tenant = tenant;
    }

    public Bed getBed() {
        return bed;
    }

    public void setBed(Bed bed) {
        this.bed = bed;
    }

    public Property getProperty() {
        return property;
    }

    public void setProperty(Property property) {
        this.property = property;
    }

    public LocalDate getCheckInDate() {
        return checkInDate;
    }

    public void setCheckInDate(LocalDate checkInDate) {
        this.checkInDate = checkInDate;
    }

    public LocalDate getExpectedCheckOutDate() {
        return expectedCheckOutDate;
    }

    public void setExpectedCheckOutDate(LocalDate expectedCheckOutDate) {
        this.expectedCheckOutDate = expectedCheckOutDate;
    }

    public LocalDate getActualCheckOutDate() {
        return actualCheckOutDate;
    }

    public void setActualCheckOutDate(LocalDate actualCheckOutDate) {
        this.actualCheckOutDate = actualCheckOutDate;
    }

    public BigDecimal getAgreedMonthlyRent() {
        return agreedMonthlyRent;
    }

    public void setAgreedMonthlyRent(BigDecimal agreedMonthlyRent) {
        this.agreedMonthlyRent = agreedMonthlyRent;
    }

    public BigDecimal getSecurityDepositPaid() {
        return securityDepositPaid;
    }

    public void setSecurityDepositPaid(BigDecimal securityDepositPaid) {
        this.securityDepositPaid = securityDepositPaid;
    }

    public String getDepositRefundStatus() {
        return depositRefundStatus;
    }

    public void setDepositRefundStatus(String depositRefundStatus) {
        this.depositRefundStatus = depositRefundStatus;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
