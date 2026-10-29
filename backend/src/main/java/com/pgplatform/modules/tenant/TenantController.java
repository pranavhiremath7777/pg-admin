package com.pgplatform.modules.tenant;

import com.pgplatform.common.api.ApiResponse;
import com.pgplatform.modules.tenant.dto.TenantOnboardRequest;
import com.pgplatform.modules.tenant.dto.TenantResponse;
import com.pgplatform.modules.tenant.dto.TenantStatsResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/tenants")
public class TenantController {

    private final TenantService tenantService;

    public TenantController(TenantService tenantService) {
        this.tenantService = tenantService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TenantResponse>> onboardTenant(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestBody TenantOnboardRequest req) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        try {
            TenantResponse response = tenantService.onboardTenant(propertyId, req);
            return ResponseEntity.ok(ApiResponse.success("Tenant onboarded successfully", response));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to onboard tenant: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TenantResponse>>> getTenants(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "search", required = false) String search) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        List<TenantResponse> list = tenantService.getTenants(propertyId, status, search);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TenantResponse>> getTenantById(@PathVariable("id") UUID id) {
        try {
            TenantResponse res = tenantService.getTenantById(id);
            return ResponseEntity.ok(ApiResponse.success(res));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<TenantResponse>> updateTenantStatus(
            @PathVariable("id") UUID id,
            @RequestBody Map<String, String> body) {
        String status = body.get("status");
        if (status == null || status.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Status is required"));
        }
        try {
            TenantResponse res = tenantService.updateStatus(id, status);
            return ResponseEntity.ok(ApiResponse.success("Tenant status updated", res));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/{id}/checkout")
    public ResponseEntity<ApiResponse<TenantResponse>> checkoutTenant(@PathVariable("id") UUID id) {
        try {
            TenantResponse res = tenantService.checkoutTenant(id);
            return ResponseEntity.ok(ApiResponse.success("Tenant checked out and bed marked available", res));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<TenantStatsResponse>> getStats(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        TenantStatsResponse stats = tenantService.getStats(propertyId);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
