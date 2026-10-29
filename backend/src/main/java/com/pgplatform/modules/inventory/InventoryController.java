package com.pgplatform.modules.inventory;

import com.pgplatform.common.api.ApiResponse;
import com.pgplatform.modules.inventory.dto.BedDto;
import com.pgplatform.modules.inventory.dto.CreateRoomRequest;
import com.pgplatform.modules.inventory.dto.RoomDto;
import com.pgplatform.modules.inventory.dto.UpdateRoomRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping("/rooms")
    public ResponseEntity<ApiResponse<List<RoomDto>>> getRooms(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId) {
        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }
        List<RoomDto> rooms = inventoryService.getRoomsAndBedsByProperty(propertyId);
        return ResponseEntity.ok(ApiResponse.success(rooms));
    }

    @GetMapping("/available-beds")
    public ResponseEntity<ApiResponse<List<BedDto>>> getAvailableBeds(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId) {
        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }
        List<BedDto> availableBeds = inventoryService.getAvailableBeds(propertyId);
        return ResponseEntity.ok(ApiResponse.success(availableBeds));
    }

    @PostMapping("/rooms")
    public ResponseEntity<ApiResponse<RoomDto>> createRoom(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestBody CreateRoomRequest req) {
        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }
        try {
            RoomDto created = inventoryService.createRoom(propertyId, req);
            return ResponseEntity.ok(ApiResponse.success("Room created successfully", created));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to create room: " + e.getMessage()));
        }
    }

    @DeleteMapping("/beds/{bedId}")
    public ResponseEntity<ApiResponse<Void>> deleteBed(@PathVariable UUID bedId) {
        try {
            inventoryService.deleteBed(bedId);
            return ResponseEntity.ok(ApiResponse.success("Bed removed successfully", null));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(404).body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to remove bed: " + e.getMessage()));
        }
    }

    @PostMapping("/rooms/{roomId}/beds")
    public ResponseEntity<ApiResponse<BedDto>> addBedToRoom(@PathVariable UUID roomId) {
        try {
            BedDto added = inventoryService.addBedToRoom(roomId);
            return ResponseEntity.ok(ApiResponse.success("Bed added successfully", added));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to add bed: " + e.getMessage()));
        }
    }

    @PutMapping("/rooms/{roomId}")
    public ResponseEntity<ApiResponse<RoomDto>> updateRoom(
            @PathVariable UUID roomId,
            @RequestBody UpdateRoomRequest req) {
        try {
            RoomDto updated = inventoryService.updateRoom(roomId, req);
            return ResponseEntity.ok(ApiResponse.success("Room updated successfully", updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to update room: " + e.getMessage()));
        }
    }

    @DeleteMapping("/rooms/{roomId}")
    public ResponseEntity<ApiResponse<Void>> deleteRoom(@PathVariable UUID roomId) {
        try {
            inventoryService.deleteRoom(roomId);
            return ResponseEntity.ok(ApiResponse.success("Room removed successfully", null));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(404).body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to delete room: " + e.getMessage()));
        }
    }
}
