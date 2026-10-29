package com.pgplatform.modules.visitor;

import com.pgplatform.common.exception.ResourceNotFoundException;
import com.pgplatform.modules.property.Property;
import com.pgplatform.modules.property.PropertyRepository;
import com.pgplatform.modules.tenant.BedAllocationRepository;
import com.pgplatform.modules.tenant.Tenant;
import com.pgplatform.modules.tenant.TenantRepository;
import com.pgplatform.modules.visitor.dto.CheckInVisitorRequest;
import com.pgplatform.modules.visitor.dto.VisitorResponse;
import com.pgplatform.modules.visitor.dto.VisitorStatsResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class VisitorService {

    private final VisitorRepository visitorRepository;
    private final PropertyRepository propertyRepository;
    private final TenantRepository tenantRepository;
    private final BedAllocationRepository allocationRepository;

    public VisitorService(VisitorRepository visitorRepository,
                          PropertyRepository propertyRepository,
                          TenantRepository tenantRepository,
                          BedAllocationRepository allocationRepository) {
        this.visitorRepository = visitorRepository;
        this.propertyRepository = propertyRepository;
        this.tenantRepository = tenantRepository;
        this.allocationRepository = allocationRepository;
    }

    @Transactional
    public VisitorResponse checkInVisitor(UUID propertyId, CheckInVisitorRequest req) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with ID: " + propertyId));

        Tenant tenant = tenantRepository.findById(req.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Host resident not found with ID: " + req.getTenantId()));

        String passNumber = "VIS-" + YearMonth.now().format(DateTimeFormatter.ofPattern("yyyyMM")) + "-" + (1000 + (int)(Math.random() * 9000));

        Visitor visitor = new Visitor(
                property,
                tenant,
                req.getVisitorName(),
                req.getVisitorPhone(),
                passNumber,
                req.getPurpose() != null ? req.getPurpose() : "Personal Visit",
                Instant.now()
        );

        Visitor saved = visitorRepository.save(visitor);
        return mapToResponse(saved);
    }

    @Transactional
    public VisitorResponse checkOutVisitor(UUID visitorId) {
        Visitor visitor = visitorRepository.findById(visitorId)
                .orElseThrow(() -> new ResourceNotFoundException("Visitor record not found with ID: " + visitorId));

        visitor.setCheckOutTime(Instant.now());
        visitor.setStatus("CHECKED_OUT");

        Visitor saved = visitorRepository.save(visitor);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<VisitorResponse> getVisitors(UUID propertyId, String status, String search) {
        List<Visitor> list;
        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            list = visitorRepository.findByPropertyIdAndStatusOrderByCheckInTimeDesc(propertyId, status.toUpperCase());
        } else {
            list = visitorRepository.findByPropertyIdOrderByCheckInTimeDesc(propertyId);
        }

        if (search != null && !search.isBlank()) {
            String q = search.trim().toLowerCase();
            list = list.stream().filter(v ->
                    (v.getVisitorName() != null && v.getVisitorName().toLowerCase().contains(q)) ||
                    (v.getVisitorPhone() != null && v.getVisitorPhone().contains(q)) ||
                    (v.getPassNumber() != null && v.getPassNumber().toLowerCase().contains(q)) ||
                    (v.getTenant() != null && v.getTenant().getFullName().toLowerCase().contains(q))
            ).collect(Collectors.toList());
        }

        return list.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public VisitorStatsResponse getVisitorStats(UUID propertyId) {
        long currentlyInside = visitorRepository.countByPropertyIdAndStatus(propertyId, "CHECKED_IN");
        Instant todayStart = LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant();
        long todayTotal = visitorRepository.countByPropertyIdAndCheckInTimeAfter(propertyId, todayStart);
        long checkedOutToday = Math.max(0, todayTotal - currentlyInside);

        return new VisitorStatsResponse(currentlyInside, todayTotal, checkedOutToday);
    }

    private VisitorResponse mapToResponse(Visitor v) {
        String hostRoom = null;
        String hostBed = null;

        var allocOpt = allocationRepository.findByTenantIdAndIsActiveTrue(v.getTenant().getId());
        if (allocOpt.isPresent()) {
            var alloc = allocOpt.get();
            if (alloc.getBed() != null) {
                hostBed = alloc.getBed().getBedCode();
                if (alloc.getBed().getRoom() != null) {
                    hostRoom = alloc.getBed().getRoom().getRoomNumber();
                }
            }
        }

        Instant end = v.getCheckOutTime() != null ? v.getCheckOutTime() : Instant.now();
        long durationMin = Duration.between(v.getCheckInTime(), end).toMinutes();

        return new VisitorResponse(
                v.getId(),
                v.getProperty().getId(),
                v.getTenant().getId(),
                v.getTenant().getFullName(),
                hostRoom,
                hostBed,
                v.getVisitorName(),
                v.getVisitorPhone(),
                v.getPassNumber(),
                v.getPurpose(),
                v.getCheckInTime(),
                v.getCheckOutTime(),
                v.getStatus(),
                durationMin
        );
    }
}
