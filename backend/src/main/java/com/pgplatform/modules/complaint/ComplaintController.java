package com.pgplatform.modules.complaint;

import com.pgplatform.common.api.ApiResponse;
import com.pgplatform.modules.complaint.dto.ComplaintResponse;
import com.pgplatform.modules.complaint.dto.ComplaintStatsResponse;
import com.pgplatform.modules.complaint.dto.CreateComplaintRequest;
import com.pgplatform.modules.complaint.dto.UpdateComplaintStatusRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ComplaintResponse>> createComplaint(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestBody CreateComplaintRequest req) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        try {
            ComplaintResponse response = complaintService.createComplaint(propertyId, req);
            return ResponseEntity.ok(ApiResponse.success("Maintenance complaint ticket created successfully", response));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to create ticket: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ComplaintResponse>>> getComplaints(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "priority", required = false) String priority,
            @RequestParam(value = "search", required = false) String search) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        List<ComplaintResponse> complaints = complaintService.getComplaints(propertyId, status, category, priority, search);
        return ResponseEntity.ok(ApiResponse.success(complaints));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<ComplaintStatsResponse>> getStats(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        ComplaintStatsResponse stats = complaintService.getStats(propertyId);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<ComplaintResponse>> updateStatus(
            @PathVariable("id") UUID id,
            @RequestBody UpdateComplaintStatusRequest req) {

        try {
            ComplaintResponse response = complaintService.updateStatus(id, req);
            return ResponseEntity.ok(ApiResponse.success("Ticket updated successfully", response));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to update ticket: " + e.getMessage()));
        }
    }
}
