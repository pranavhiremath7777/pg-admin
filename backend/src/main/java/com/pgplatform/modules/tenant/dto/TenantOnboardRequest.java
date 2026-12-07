package com.pgplatform.modules.tenant.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public class TenantOnboardRequest {

    private String fullName;
    private String phone;
    private String email;
    private String gender;
    private LocalDate dateOfBirth;
    private String emergencyContactName;
    private String emergencyContactPhone;
    private String permanentAddress;
    private String idProofType;
    private String idProofNumber;
    private UUID bedId;
    private LocalDate checkInDate;
    private BigDecimal agreedMonthlyRent;
    private BigDecimal securityDepositPaid;

    public TenantOnboardRequest() {}

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }

    public String getEmergencyContactName() { return emergencyContactName; }
    public void setEmergencyContactName(String emergencyContactName) { this.emergencyContactName = emergencyContactName; }

    public String getEmergencyContactPhone() { return emergencyContactPhone; }
    public void setEmergencyContactPhone(String emergencyContactPhone) { this.emergencyContactPhone = emergencyContactPhone; }

    public String getPermanentAddress() { return permanentAddress; }
    public void setPermanentAddress(String permanentAddress) { this.permanentAddress = permanentAddress; }

    public String getIdProofType() { return idProofType; }
    public void setIdProofType(String idProofType) { this.idProofType = idProofType; }

    public String getIdProofNumber() { return idProofNumber; }
    public void setIdProofNumber(String idProofNumber) { this.idProofNumber = idProofNumber; }

    public UUID getBedId() { return bedId; }
    public void setBedId(UUID bedId) { this.bedId = bedId; }

    public LocalDate getCheckInDate() { return checkInDate; }
    public void setCheckInDate(LocalDate checkInDate) { this.checkInDate = checkInDate; }

    public BigDecimal getAgreedMonthlyRent() { return agreedMonthlyRent; }
    public void setAgreedMonthlyRent(BigDecimal agreedMonthlyRent) { this.agreedMonthlyRent = agreedMonthlyRent; }

    public BigDecimal getSecurityDepositPaid() { return securityDepositPaid; }
    public void setSecurityDepositPaid(BigDecimal securityDepositPaid) { this.securityDepositPaid = securityDepositPaid; }
}
