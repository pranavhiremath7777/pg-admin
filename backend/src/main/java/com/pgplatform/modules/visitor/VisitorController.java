package com.pgplatform.modules.visitor;

import com.pgplatform.common.api.ApiResponse;
import com.pgplatform.modules.visitor.dto.CheckInVisitorRequest;
import com.pgplatform.modules.visitor.dto.VisitorResponse;
import com.pgplatform.modules.visitor.dto.VisitorStatsResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/visitors")
public class VisitorController {

    private final VisitorService visitorService;

    public VisitorController(VisitorService visitorService) {
        this.visitorService = visitorService;
    }

    @PostMapping("/check-in")
    public ResponseEntity<ApiResponse<VisitorResponse>> checkInVisitor(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @Valid @RequestBody CheckInVisitorRequest request) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null && request.getPropertyId() != null) {
            propertyId = request.getPropertyId();
        }

        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        try {
            VisitorResponse res = visitorService.checkInVisitor(propertyId, request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Visitor checked in successfully", res));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to check in visitor: " + e.getMessage()));
        }
    }

    @PatchMapping("/{id}/check-out")
    public ResponseEntity<ApiResponse<VisitorResponse>> checkOutVisitor(@PathVariable UUID id) {
        try {
            VisitorResponse res = visitorService.checkOutVisitor(id);
            return ResponseEntity.ok(ApiResponse.success("Visitor checked out successfully", res));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to check out visitor: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<VisitorResponse>>> getVisitors(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "search", required = false) String search) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        List<VisitorResponse> list = visitorService.getVisitors(propertyId, status, search);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<VisitorStatsResponse>> getVisitorStats(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        VisitorStatsResponse stats = visitorService.getVisitorStats(propertyId);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
