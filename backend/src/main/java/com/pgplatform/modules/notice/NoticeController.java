package com.pgplatform.modules.notice;

import com.pgplatform.common.api.ApiResponse;
import com.pgplatform.modules.notice.dto.CreateNoticeRequest;
import com.pgplatform.modules.notice.dto.NoticeResponse;
import com.pgplatform.modules.notice.dto.NoticeStatsResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/notices")
public class NoticeController {

    private final NoticeService noticeService;

    public NoticeController(NoticeService noticeService) {
        this.noticeService = noticeService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<NoticeResponse>> createNotice(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestBody CreateNoticeRequest req) {
        UUID propertyId = headerPropId != null ? headerPropId : (paramPropId != null ? paramPropId : req.getPropertyId());
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }
        req.setPropertyId(propertyId);
        NoticeResponse res = noticeService.createNotice(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Notice published successfully", res));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<NoticeResponse>>> getNotices(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) Boolean pinnedOnly,
            @RequestParam(required = false) String search) {
        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }
        List<NoticeResponse> list = noticeService.getNotices(propertyId, category, priority, pinnedOnly, search);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<NoticeStatsResponse>> getNoticeStats(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId) {
        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }
        NoticeStatsResponse stats = noticeService.getNoticeStats(propertyId);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @PatchMapping("/{id}/pin")
    public ResponseEntity<ApiResponse<NoticeResponse>> togglePin(@PathVariable UUID id) {
        NoticeResponse updated = noticeService.togglePin(id);
        return ResponseEntity.ok(ApiResponse.success("Notice pin status updated", updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteNotice(@PathVariable UUID id) {
        noticeService.deleteNotice(id);
        return ResponseEntity.ok(ApiResponse.success("Notice deleted successfully", null));
    }
}
