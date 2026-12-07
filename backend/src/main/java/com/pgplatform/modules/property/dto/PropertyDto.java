package com.pgplatform.modules.property.dto;

import com.pgplatform.modules.property.Property;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public class PropertyDto {

    private UUID id;
    private UUID organizationId;
    private String organizationName;
    private String name;
    private String propertyCode;
    private String addressLine;
    private String city;
    private String state;
    private String pincode;
    private String managerName;
    private String managerPhone;
    private Integer totalFloors;
    private Integer noticePeriodDays;
    private BigDecimal lateFeePerDay;
    private Integer billingCycleDay;
    private Boolean isActive;
    private LocalDateTime createdAt;

    public PropertyDto() {}

    public static PropertyDto fromEntity(Property property) {
        PropertyDto dto = new PropertyDto();
        dto.setId(property.getId());
        if (property.getOrganization() != null) {
            dto.setOrganizationId(property.getOrganization().getId());
            dto.setOrganizationName(property.getOrganization().getName());
        }
        dto.setName(property.getName());
        dto.setPropertyCode(property.getPropertyCode());
        dto.setAddressLine(property.getAddressLine());
        dto.setCity(property.getCity());
        dto.setState(property.getState());
        dto.setPincode(property.getPincode());
        dto.setManagerName(property.getManagerName());
        dto.setManagerPhone(property.getManagerPhone());
        dto.setTotalFloors(property.getTotalFloors());
        dto.setNoticePeriodDays(property.getNoticePeriodDays());
        dto.setLateFeePerDay(property.getLateFeePerDay());
        dto.setBillingCycleDay(property.getBillingCycleDay());
        dto.setIsActive(property.getIsActive());
        dto.setCreatedAt(property.getCreatedAt());
        return dto;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public UUID getOrganizationId() { return organizationId; }
    public void setOrganizationId(UUID organizationId) { this.organizationId = organizationId; }

    public String getOrganizationName() { return organizationName; }
    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPropertyCode() { return propertyCode; }
    public void setPropertyCode(String propertyCode) { this.propertyCode = propertyCode; }

    public String getAddressLine() { return addressLine; }
    public void setAddressLine(String addressLine) { this.addressLine = addressLine; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getPincode() { return pincode; }
    public void setPincode(String pincode) { this.pincode = pincode; }

    public String getManagerName() { return managerName; }
    public void setManagerName(String managerName) { this.managerName = managerName; }

    public String getManagerPhone() { return managerPhone; }
    public void setManagerPhone(String managerPhone) { this.managerPhone = managerPhone; }

    public Integer getTotalFloors() { return totalFloors; }
    public void setTotalFloors(Integer totalFloors) { this.totalFloors = totalFloors; }

    public Integer getNoticePeriodDays() { return noticePeriodDays; }
    public void setNoticePeriodDays(Integer noticePeriodDays) { this.noticePeriodDays = noticePeriodDays; }

    public BigDecimal getLateFeePerDay() { return lateFeePerDay; }
    public void setLateFeePerDay(BigDecimal lateFeePerDay) { this.lateFeePerDay = lateFeePerDay; }

    public Integer getBillingCycleDay() { return billingCycleDay; }
    public void setBillingCycleDay(Integer billingCycleDay) { this.billingCycleDay = billingCycleDay; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
