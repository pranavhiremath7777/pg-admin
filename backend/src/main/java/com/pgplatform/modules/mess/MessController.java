package com.pgplatform.modules.mess;

import com.pgplatform.common.api.ApiResponse;
import com.pgplatform.modules.mess.dto.*;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/mess")
public class MessController {

    private final MessService messService;

    public MessController(MessService messService) {
        this.messService = messService;
    }

    @GetMapping("/menu")
    public ResponseEntity<ApiResponse<List<FoodMenuDto>>> getWeeklyMenu(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId) {
        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }
        return ResponseEntity.ok(ApiResponse.success(messService.getWeeklyMenu(propertyId)));
    }

    @PostMapping("/menu")
    public ResponseEntity<ApiResponse<FoodMenuDto>> saveFoodMenu(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @Valid @RequestBody SaveFoodMenuRequest request) {
        UUID propertyId = headerPropId != null ? headerPropId : (paramPropId != null ? paramPropId : request.getPropertyId());
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }
        request.setPropertyId(propertyId);
        return ResponseEntity.ok(ApiResponse.success("Menu item saved successfully", messService.saveFoodMenu(request)));
    }

    @GetMapping("/forecast")
    public ResponseEntity<ApiResponse<KitchenForecastResponse>> getKitchenForecast(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestParam(value = "date", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }
        return ResponseEntity.ok(ApiResponse.success(messService.getKitchenForecast(propertyId, date)));
    }

    @PostMapping("/opt-out")
    public ResponseEntity<ApiResponse<MealOptOutResponse>> recordOptOut(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @Valid @RequestBody MealOptOutRequest request) {
        UUID propertyId = headerPropId != null ? headerPropId : (paramPropId != null ? paramPropId : request.getPropertyId());
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }
        request.setPropertyId(propertyId);
        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Meal opt-out recorded successfully", messService.recordOptOut(request)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to record meal opt-out: " + e.getMessage()));
        }
    }

    @DeleteMapping("/opt-out/{id}")
    public ResponseEntity<ApiResponse<Void>> cancelOptOut(@PathVariable UUID id) {
        try {
            messService.cancelOptOut(id);
            return ResponseEntity.ok(ApiResponse.success("Meal opt-out cancelled successfully", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to cancel opt-out: " + e.getMessage()));
        }
    }

    @GetMapping("/opt-outs")
    public ResponseEntity<ApiResponse<List<MealOptOutResponse>>> getOptOuts(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestParam(value = "date", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }
        return ResponseEntity.ok(ApiResponse.success(messService.getOptOuts(propertyId, date)));
    }
}
