package com.pgplatform.modules.property;

import com.pgplatform.common.exception.BadRequestException;
import com.pgplatform.common.exception.ResourceNotFoundException;
import com.pgplatform.modules.property.dto.CreatePropertyRequest;
import com.pgplatform.modules.property.dto.PropertyDto;
import com.pgplatform.security.UserPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final OrganizationRepository organizationRepository;

    public PropertyService(PropertyRepository propertyRepository, OrganizationRepository organizationRepository) {
        this.propertyRepository = propertyRepository;
        this.organizationRepository = organizationRepository;
    }

    @Transactional
    public PropertyDto createProperty(CreatePropertyRequest request, UserPrincipal currentUser) {
        if (currentUser.getOrganizationId() == null) {
            throw new BadRequestException("User does not belong to any organization");
        }

        if (propertyRepository.existsByPropertyCode(request.getPropertyCode())) {
            throw new BadRequestException("Property code already in use: " + request.getPropertyCode());
        }

        UUID orgId = Objects.requireNonNull(currentUser.getOrganizationId());
        Organization organization = organizationRepository.findById(orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));

        Property property = new Property();
        property.setOrganization(organization);
        property.setName(request.getName());
        property.setPropertyCode(request.getPropertyCode());
        property.setAddressLine(request.getAddressLine());
        property.setCity(request.getCity());
        property.setState(request.getState());
        property.setPincode(request.getPincode());
        property.setManagerName(request.getManagerName());
        property.setManagerPhone(request.getManagerPhone());
        property.setTotalFloors(request.getTotalFloors());
        property.setNoticePeriodDays(request.getNoticePeriodDays());
        property.setLateFeePerDay(request.getLateFeePerDay());
        property.setBillingCycleDay(request.getBillingCycleDay());
        property.setIsActive(true);

        property = propertyRepository.save(property);
        return PropertyDto.fromEntity(property);
    }

    public List<PropertyDto> getPropertiesForUser(UserPrincipal currentUser) {
        if (currentUser.getOrganizationId() == null) {
            return List.of();
        }

        UUID orgId = Objects.requireNonNull(currentUser.getOrganizationId());
        return propertyRepository.findByOrganizationIdAndIsActiveTrue(orgId)
                .stream()
                .map(PropertyDto::fromEntity)
                .collect(Collectors.toList());
    }

    public PropertyDto getPropertyById(UUID propertyId) {
        UUID nonNullId = Objects.requireNonNull(propertyId);
        Property property = propertyRepository.findById(nonNullId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with ID: " + propertyId));
        return PropertyDto.fromEntity(property);
    }

    @Transactional
    public PropertyDto updateProperty(UUID propertyId, com.pgplatform.modules.property.dto.UpdatePropertyRequest request) {
        UUID nonNullId = Objects.requireNonNull(propertyId);
        Property property = propertyRepository.findById(nonNullId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with ID: " + propertyId));

        if (request.getName() != null && !request.getName().isBlank()) {
            property.setName(request.getName().trim());
        }
        if (request.getAddressLine() != null && !request.getAddressLine().isBlank()) {
            property.setAddressLine(request.getAddressLine().trim());
        }
        if (request.getCity() != null && !request.getCity().isBlank()) {
            property.setCity(request.getCity().trim());
        }
        if (request.getState() != null && !request.getState().isBlank()) {
            property.setState(request.getState().trim());
        }
        if (request.getPincode() != null && !request.getPincode().isBlank()) {
            property.setPincode(request.getPincode().trim());
        }
        if (request.getManagerName() != null) {
            property.setManagerName(request.getManagerName().trim());
        }
        if (request.getManagerPhone() != null) {
            property.setManagerPhone(request.getManagerPhone().trim());
        }
        if (request.getTotalFloors() != null && request.getTotalFloors() > 0) {
            property.setTotalFloors(request.getTotalFloors());
        }
        if (request.getNoticePeriodDays() != null && request.getNoticePeriodDays() >= 0) {
            property.setNoticePeriodDays(request.getNoticePeriodDays());
        }
        if (request.getLateFeePerDay() != null && request.getLateFeePerDay().compareTo(java.math.BigDecimal.ZERO) >= 0) {
            property.setLateFeePerDay(request.getLateFeePerDay());
        }
        if (request.getBillingCycleDay() != null && request.getBillingCycleDay() >= 1 && request.getBillingCycleDay() <= 31) {
            property.setBillingCycleDay(request.getBillingCycleDay());
        }
        if (request.getIsActive() != null) {
            property.setIsActive(request.getIsActive());
        }

        Property saved = propertyRepository.save(Objects.requireNonNull(property));
        return PropertyDto.fromEntity(saved);
    }
}
