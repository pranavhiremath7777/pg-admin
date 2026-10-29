package com.pgplatform.modules.tenant;

import com.pgplatform.modules.inventory.Bed;
import com.pgplatform.modules.inventory.BedRepository;
import com.pgplatform.modules.property.Property;
import com.pgplatform.modules.property.PropertyRepository;
import com.pgplatform.modules.tenant.dto.TenantOnboardRequest;
import com.pgplatform.modules.tenant.dto.TenantResponse;
import com.pgplatform.modules.tenant.dto.TenantStatsResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class TenantService {

    private final TenantRepository tenantRepository;
    private final BedAllocationRepository allocationRepository;
    private final BedRepository bedRepository;
    private final PropertyRepository propertyRepository;

    public TenantService(TenantRepository tenantRepository,
                         BedAllocationRepository allocationRepository,
                         BedRepository bedRepository,
                         PropertyRepository propertyRepository) {
        this.tenantRepository = tenantRepository;
        this.allocationRepository = allocationRepository;
        this.bedRepository = bedRepository;
        this.propertyRepository = propertyRepository;
    }

    @Transactional
    public TenantResponse onboardTenant(UUID propertyId, TenantOnboardRequest req) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalArgumentException("Property not found with id: " + propertyId));

        // Create Tenant entity
        Tenant tenant = new Tenant();
        tenant.setProperty(property);
        tenant.setFullName(req.getFullName().trim());
        tenant.setPhone(req.getPhone().trim());
        tenant.setEmail(req.getEmail() != null ? req.getEmail().trim() : null);
        tenant.setGender(req.getGender());
        tenant.setDateOfBirth(req.getDateOfBirth());
        tenant.setEmergencyContactName(req.getEmergencyContactName());
        tenant.setEmergencyContactPhone(req.getEmergencyContactPhone());
        tenant.setPermanentAddress(req.getPermanentAddress());
        tenant.setIdProofType(req.getIdProofType());
        tenant.setIdProofNumber(req.getIdProofNumber());
        tenant.setTenantStatus("ACTIVE");

        Tenant savedTenant = tenantRepository.save(tenant);

        // Bed allocation
        BedAllocation allocation = null;
        if (req.getBedId() != null) {
            Bed bed = bedRepository.findById(req.getBedId())
                    .orElseThrow(() -> new IllegalArgumentException("Bed not found with id: " + req.getBedId()));

            if (!bed.getProperty().getId().equals(propertyId)) {
                throw new IllegalArgumentException("Bed does not belong to the selected PG branch");
            }

            if ("OCCUPIED".equalsIgnoreCase(bed.getStatus())) {
                throw new IllegalStateException("Selected bed is already occupied");
            }

            allocation = new BedAllocation();
            allocation.setTenant(savedTenant);
            allocation.setBed(bed);
            allocation.setProperty(property);
            allocation.setCheckInDate(req.getCheckInDate() != null ? req.getCheckInDate() : LocalDate.now());
            allocation.setAgreedMonthlyRent(req.getAgreedMonthlyRent() != null ? req.getAgreedMonthlyRent() : bed.getMonthlyRent());
            allocation.setSecurityDepositPaid(req.getSecurityDepositPaid() != null ? req.getSecurityDepositPaid() : BigDecimal.ZERO);
            allocation.setIsActive(true);

            allocation = allocationRepository.save(allocation);

            // Mark bed occupied
            bed.setStatus("OCCUPIED");
            bedRepository.save(bed);
        }

        return mapToResponse(savedTenant, allocation);
    }

    @Transactional(readOnly = true)
    public List<TenantResponse> getTenants(UUID propertyId, String status, String search) {
        List<Tenant> tenants;
        if (search != null && !search.trim().isEmpty()) {
            tenants = tenantRepository.searchTenants(propertyId, search.trim());
        } else if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status)) {
            tenants = tenantRepository.findByPropertyIdAndTenantStatusOrderByCreatedAtDesc(propertyId, status.trim().toUpperCase());
        } else {
            tenants = tenantRepository.findByPropertyIdOrderByCreatedAtDesc(propertyId);
        }

        return tenants.stream().map(t -> {
            Optional<BedAllocation> allocOpt = allocationRepository.findByTenantIdAndIsActiveTrue(t.getId());
            return mapToResponse(t, allocOpt.orElse(null));
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TenantResponse getTenantById(UUID tenantId) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found with id: " + tenantId));
        Optional<BedAllocation> allocOpt = allocationRepository.findByTenantIdAndIsActiveTrue(tenant.getId());
        return mapToResponse(tenant, allocOpt.orElse(null));
    }

    @Transactional
    public TenantResponse updateStatus(UUID tenantId, String newStatus) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found with id: " + tenantId));

        tenant.setTenantStatus(newStatus.toUpperCase());
        Tenant saved = tenantRepository.save(tenant);

        Optional<BedAllocation> allocOpt = allocationRepository.findByTenantIdAndIsActiveTrue(tenant.getId());
        return mapToResponse(saved, allocOpt.orElse(null));
    }

    @Transactional
    public TenantResponse checkoutTenant(UUID tenantId) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found with id: " + tenantId));

        tenant.setTenantStatus("CHECKED_OUT");
        tenantRepository.save(tenant);

        Optional<BedAllocation> allocOpt = allocationRepository.findByTenantIdAndIsActiveTrue(tenant.getId());
        if (allocOpt.isPresent()) {
            BedAllocation alloc = allocOpt.get();
            alloc.setIsActive(false);
            alloc.setActualCheckOutDate(LocalDate.now());
            allocationRepository.save(alloc);

            // Revert bed to AVAILABLE
            Bed bed = alloc.getBed();
            bed.setStatus("AVAILABLE");
            bedRepository.save(bed);
        }

        return mapToResponse(tenant, null);
    }

    @Transactional(readOnly = true)
    public TenantStatsResponse getStats(UUID propertyId) {
        TenantStatsResponse stats = new TenantStatsResponse();
        stats.setTotalTenants(tenantRepository.countByPropertyId(propertyId));
        stats.setActiveTenants(tenantRepository.countByPropertyIdAndTenantStatus(propertyId, "ACTIVE"));
        stats.setNoticePeriodTenants(tenantRepository.countByPropertyIdAndTenantStatus(propertyId, "NOTICE_PERIOD"));

        stats.setTotalBeds(bedRepository.countByPropertyId(propertyId));
        stats.setAvailableBeds(bedRepository.countByPropertyIdAndStatus(propertyId, "AVAILABLE"));
        stats.setOccupiedBeds(bedRepository.countByPropertyIdAndStatus(propertyId, "OCCUPIED"));

        List<BedAllocation> activeAllocations = allocationRepository.findByPropertyIdAndIsActiveTrue(propertyId);
        BigDecimal rentRoll = activeAllocations.stream()
                .map(BedAllocation::getAgreedMonthlyRent)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        stats.setTotalMonthlyRentRoll(rentRoll);

        return stats;
    }

    private TenantResponse mapToResponse(Tenant t, BedAllocation alloc) {
        TenantResponse res = new TenantResponse();
        res.setId(t.getId());
        res.setPropertyId(t.getProperty().getId());
        res.setPropertyName(t.getProperty().getName());
        res.setFullName(t.getFullName());
        res.setPhone(t.getPhone());
        res.setEmail(t.getEmail());
        res.setGender(t.getGender());
        res.setDateOfBirth(t.getDateOfBirth());
        res.setEmergencyContactName(t.getEmergencyContactName());
        res.setEmergencyContactPhone(t.getEmergencyContactPhone());
        res.setPermanentAddress(t.getPermanentAddress());
        res.setIdProofType(t.getIdProofType());
        res.setIdProofNumber(t.getIdProofNumber());
        res.setTenantStatus(t.getTenantStatus());
        res.setCreatedAt(t.getCreatedAt());

        if (alloc != null) {
            res.setAllocationId(alloc.getId());
            res.setBedId(alloc.getBed().getId());
            res.setBedCode(alloc.getBed().getBedCode());
            res.setRoomId(alloc.getBed().getRoom().getId());
            res.setRoomNumber(alloc.getBed().getRoom().getRoomNumber());
            res.setFloorNumber(alloc.getBed().getRoom().getFloorNumber());
            res.setAgreedMonthlyRent(alloc.getAgreedMonthlyRent());
            res.setSecurityDepositPaid(alloc.getSecurityDepositPaid());
            res.setCheckInDate(alloc.getCheckInDate());
            res.setExpectedCheckOutDate(alloc.getExpectedCheckOutDate());
        }

        return res;
    }
}
