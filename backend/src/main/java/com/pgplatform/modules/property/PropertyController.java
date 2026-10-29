package com.pgplatform.modules.property;

import com.pgplatform.common.api.ApiResponse;
import com.pgplatform.modules.property.dto.CreatePropertyRequest;
import com.pgplatform.modules.property.dto.PropertyDto;
import com.pgplatform.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/properties")
public class PropertyController {

    private final PropertyService propertyService;

    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_OWNER')")
    public ResponseEntity<ApiResponse<PropertyDto>> createProperty(
            @Valid @RequestBody CreatePropertyRequest request,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        PropertyDto property = propertyService.createProperty(request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Property created successfully", property));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PropertyDto>>> getMyProperties(
            @AuthenticationPrincipal UserPrincipal currentUser) {
        List<PropertyDto> properties = propertyService.getPropertiesForUser(currentUser);
        return ResponseEntity.ok(ApiResponse.success(properties));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PropertyDto>> getPropertyById(@PathVariable UUID id) {
        PropertyDto property = propertyService.getPropertyById(id);
        return ResponseEntity.ok(ApiResponse.success(property));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_OWNER', 'BRANCH_MANAGER')")
    public ResponseEntity<ApiResponse<PropertyDto>> updateProperty(
            @PathVariable UUID id,
            @RequestBody com.pgplatform.modules.property.dto.UpdatePropertyRequest request) {
        PropertyDto property = propertyService.updateProperty(id, request);
        return ResponseEntity.ok(ApiResponse.success("Property settings updated successfully", property));
    }
}
