package com.pgplatform.modules.staff;

import com.pgplatform.common.api.ApiResponse;
import com.pgplatform.modules.staff.dto.StaffRequest;
import com.pgplatform.modules.staff.dto.StaffResponse;
import com.pgplatform.modules.staff.dto.StaffStatsResponse;
import com.pgplatform.modules.staff.dto.UpdateStaffStatusRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/staff")
public class StaffController {

    private final StaffService staffService;

    public StaffController(StaffService staffService) {
        this.staffService = staffService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<StaffResponse>>> getStaff(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestParam(value = "role", required = false) String role,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "search", required = false) String search) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        List<StaffResponse> staff = staffService.getStaffMembers(propertyId, role, status, search);
        return ResponseEntity.ok(ApiResponse.success(staff));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<StaffStatsResponse>> getStaffStats(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        StaffStatsResponse stats = staffService.getStaffStats(propertyId);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<StaffResponse>> createStaff(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @Valid @RequestBody StaffRequest request) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null && request.getPropertyId() != null) {
            propertyId = request.getPropertyId();
        }

        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        try {
            StaffResponse created = staffService.createStaff(propertyId, request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Staff member created successfully", created));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to add staff member: " + e.getMessage()));
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<StaffResponse>> updateStaffStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateStaffStatusRequest request) {

        try {
            StaffResponse updated = staffService.updateStaffStatus(id, request.getStatus());
            return ResponseEntity.ok(ApiResponse.success("Staff status updated successfully", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to update status: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<StaffResponse>> updateStaff(
            @PathVariable UUID id,
            @Valid @RequestBody StaffRequest request) {

        try {
            StaffResponse updated = staffService.updateStaff(id, request);
            return ResponseEntity.ok(ApiResponse.success("Staff member updated successfully", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to update staff: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteStaff(@PathVariable UUID id) {
        try {
            staffService.deleteStaff(id);
            return ResponseEntity.ok(ApiResponse.success("Staff member removed successfully", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to remove staff: " + e.getMessage()));
        }
    }
}
