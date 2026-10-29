package com.pgplatform.modules.complaint;

import com.pgplatform.modules.complaint.dto.ComplaintResponse;
import com.pgplatform.modules.complaint.dto.ComplaintStatsResponse;
import com.pgplatform.modules.complaint.dto.CreateComplaintRequest;
import com.pgplatform.modules.complaint.dto.UpdateComplaintStatusRequest;
import com.pgplatform.modules.property.Property;
import com.pgplatform.modules.property.PropertyRepository;
import com.pgplatform.modules.tenant.BedAllocation;
import com.pgplatform.modules.tenant.BedAllocationRepository;
import com.pgplatform.modules.tenant.Tenant;
import com.pgplatform.modules.tenant.TenantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final PropertyRepository propertyRepository;
    private final TenantRepository tenantRepository;
    private final BedAllocationRepository allocationRepository;

    public ComplaintService(ComplaintRepository complaintRepository,
                            PropertyRepository propertyRepository,
                            TenantRepository tenantRepository,
                            BedAllocationRepository allocationRepository) {
        this.complaintRepository = complaintRepository;
        this.propertyRepository = propertyRepository;
        this.tenantRepository = tenantRepository;
        this.allocationRepository = allocationRepository;
    }

    @Transactional
    public ComplaintResponse createComplaint(UUID propertyId, CreateComplaintRequest req) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalArgumentException("Property not found: " + propertyId));

        Tenant tenant = tenantRepository.findById(req.getTenantId())
                .orElseThrow(() -> new IllegalArgumentException("Resident not found: " + req.getTenantId()));

        Complaint complaint = new Complaint();
        complaint.setProperty(property);
        complaint.setTenant(tenant);

        String ymStr = YearMonth.now().format(DateTimeFormatter.ofPattern("yyyyMM"));
        String suffix = UUID.randomUUID().toString().substring(0, 5).toUpperCase();
        complaint.setTicketNumber("TKT-" + ymStr + "-" + suffix);

        complaint.setCategory(req.getCategory() != null ? req.getCategory().toUpperCase() : "GENERAL");
        complaint.setTitle(req.getTitle());
        complaint.setDescription(req.getDescription());

        String priority = req.getPriority() != null ? req.getPriority().toUpperCase() : "MEDIUM";
        complaint.setPriority(priority);
        complaint.setStatus("OPEN");

        // SLA deadline calculation
        Instant now = Instant.now();
        Instant deadline = switch (priority) {
            case "URGENT" -> now.plus(Duration.ofHours(12));
            case "HIGH" -> now.plus(Duration.ofHours(24));
            case "LOW" -> now.plus(Duration.ofHours(72));
            default -> now.plus(Duration.ofHours(48));
        };
        complaint.setSlaDeadline(deadline);

        Complaint saved = complaintRepository.save(complaint);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ComplaintResponse> getComplaints(UUID propertyId, String status, String category, String priority, String search) {
        String queryStatus = (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status))
                ? status.trim().toUpperCase() : null;
        String queryCategory = (category != null && !category.trim().isEmpty() && !"ALL".equalsIgnoreCase(category))
                ? category.trim().toUpperCase() : null;
        String queryPriority = (priority != null && !priority.trim().isEmpty() && !"ALL".equalsIgnoreCase(priority))
                ? priority.trim().toUpperCase() : null;
        String querySearch = (search != null && !search.trim().isEmpty())
                ? search.trim().toLowerCase() : "";

        List<Complaint> complaints = complaintRepository.searchComplaints(propertyId, queryStatus, queryCategory, queryPriority, querySearch);
        return complaints.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public ComplaintResponse updateStatus(UUID complaintId, UpdateComplaintStatusRequest req) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new IllegalArgumentException("Ticket not found: " + complaintId));

        if (req.getStatus() != null && !req.getStatus().trim().isEmpty()) {
            String newStatus = req.getStatus().trim().toUpperCase();
            complaint.setStatus(newStatus);
            if ("RESOLVED".equals(newStatus) || "CLOSED".equals(newStatus)) {
                complaint.setResolvedAt(Instant.now());
            }
        }

        if (req.getAssignedTo() != null) {
            complaint.setAssignedTo(req.getAssignedTo().trim());
        }

        if (req.getResolutionNotes() != null) {
            complaint.setResolutionNotes(req.getResolutionNotes().trim());
        }

        Complaint saved = complaintRepository.save(complaint);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public ComplaintStatsResponse getStats(UUID propertyId) {
        List<Complaint> all = complaintRepository.findByPropertyIdOrderByCreatedAtDesc(propertyId);

        ComplaintStatsResponse stats = new ComplaintStatsResponse();
        stats.setTotalTickets(all.size());

        long open = 0;
        long inProgress = 0;
        long resolved = 0;
        long overdue = 0;
        Instant now = Instant.now();

        for (Complaint c : all) {
            String s = c.getStatus();
            if ("OPEN".equalsIgnoreCase(s)) open++;
            else if ("IN_PROGRESS".equalsIgnoreCase(s)) inProgress++;
            else if ("RESOLVED".equalsIgnoreCase(s) || "CLOSED".equalsIgnoreCase(s)) resolved++;

            // SLA breach check
            if (!"RESOLVED".equalsIgnoreCase(s) && !"CLOSED".equalsIgnoreCase(s)) {
                if (c.getSlaDeadline() != null && c.getSlaDeadline().isBefore(now)) {
                    overdue++;
                }
            }
        }

        stats.setOpenTickets(open);
        stats.setInProgressTickets(inProgress);
        stats.setResolvedTickets(resolved);
        stats.setOverdueSlaTickets(overdue);
        return stats;
    }

    private ComplaintResponse mapToResponse(Complaint c) {
        ComplaintResponse res = new ComplaintResponse();
        res.setId(c.getId());
        res.setTicketNumber(c.getTicketNumber());
        res.setCategory(c.getCategory());
        res.setTitle(c.getTitle());
        res.setDescription(c.getDescription());
        res.setPriority(c.getPriority());
        res.setStatus(c.getStatus());
        res.setAssignedTo(c.getAssignedTo());
        res.setSlaDeadline(c.getSlaDeadline());
        res.setResolutionNotes(c.getResolutionNotes());
        res.setResolvedAt(c.getResolvedAt());
        res.setCreatedAt(c.getCreatedAt());

        if (c.getProperty() != null) {
            res.setPropertyId(c.getProperty().getId());
            res.setPropertyName(c.getProperty().getName());
        }

        if (c.getTenant() != null) {
            res.setTenantId(c.getTenant().getId());
            res.setTenantName(c.getTenant().getFullName());
            res.setTenantPhone(c.getTenant().getPhone());

            // Retrieve room & bed allocation
            Optional<BedAllocation> alloc = allocationRepository.findByTenantIdAndIsActiveTrue(c.getTenant().getId());
            if (alloc.isPresent() && alloc.get().getBed() != null) {
                res.setBedCode(alloc.get().getBed().getBedCode());
                if (alloc.get().getBed().getRoom() != null) {
                    res.setRoomNumber(alloc.get().getBed().getRoom().getRoomNumber());
                }
            }
        }

        return res;
    }
}
