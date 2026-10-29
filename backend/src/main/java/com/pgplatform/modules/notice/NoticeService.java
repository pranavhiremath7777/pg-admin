package com.pgplatform.modules.notice;

import com.pgplatform.common.exception.ResourceNotFoundException;
import com.pgplatform.modules.notice.dto.CreateNoticeRequest;
import com.pgplatform.modules.notice.dto.NoticeResponse;
import com.pgplatform.modules.notice.dto.NoticeStatsResponse;
import com.pgplatform.modules.property.Property;
import com.pgplatform.modules.property.PropertyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
@SuppressWarnings("null")
public class NoticeService {

    private final NoticeRepository noticeRepository;
    private final PropertyRepository propertyRepository;

    public NoticeService(NoticeRepository noticeRepository, PropertyRepository propertyRepository) {
        this.noticeRepository = noticeRepository;
        this.propertyRepository = propertyRepository;
    }

    public NoticeResponse createNotice(CreateNoticeRequest req) {
        Property property = propertyRepository.findById(req.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + req.getPropertyId()));

        Notice notice = new Notice(
                property,
                req.getTitle(),
                req.getContent(),
                req.getCategory(),
                req.getPriority(),
                req.isPinned(),
                req.getAuthorName(),
                req.getExpiresAt()
        );

        Notice saved = noticeRepository.save(notice);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<NoticeResponse> getNotices(UUID propertyId, String category, String priority, Boolean pinnedOnly, String search) {
        List<Notice> notices;
        if (category != null && !category.isBlank() && !"ALL".equalsIgnoreCase(category)) {
            notices = noticeRepository.findByPropertyIdAndCategoryOrderByPinnedDescCreatedAtDesc(propertyId, category.toUpperCase());
        } else if (Boolean.TRUE.equals(pinnedOnly)) {
            notices = noticeRepository.findByPropertyIdAndPinnedTrueOrderByCreatedAtDesc(propertyId);
        } else {
            notices = noticeRepository.findByPropertyIdOrderByPinnedDescCreatedAtDesc(propertyId);
        }

        if (priority != null && !priority.isBlank() && !"ALL".equalsIgnoreCase(priority)) {
            String pUpper = priority.toUpperCase();
            notices = notices.stream()
                    .filter(n -> pUpper.equalsIgnoreCase(n.getPriority()))
                    .collect(Collectors.toList());
        }

        if (search != null && !search.isBlank()) {
            String q = search.trim().toLowerCase();
            notices = notices.stream()
                    .filter(n -> (n.getTitle() != null && n.getTitle().toLowerCase().contains(q)) ||
                                 (n.getContent() != null && n.getContent().toLowerCase().contains(q)) ||
                                 (n.getAuthorName() != null && n.getAuthorName().toLowerCase().contains(q)))
                    .collect(Collectors.toList());
        }

        return notices.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public NoticeStatsResponse getNoticeStats(UUID propertyId) {
        long total = noticeRepository.countByPropertyId(propertyId);
        long pinned = noticeRepository.countByPropertyIdAndPinnedTrue(propertyId);
        long urgent = noticeRepository.countByPropertyIdAndPriority(propertyId, "URGENT") +
                      noticeRepository.countByPropertyIdAndPriority(propertyId, "HIGH");

        return new NoticeStatsResponse(total, pinned, urgent);
    }

    public NoticeResponse togglePin(UUID noticeId) {
        Notice notice = noticeRepository.findById(noticeId)
                .orElseThrow(() -> new ResourceNotFoundException("Notice not found with id: " + noticeId));

        notice.setPinned(!notice.isPinned());
        Notice saved = noticeRepository.save(notice);
        return mapToResponse(saved);
    }

    public void deleteNotice(UUID noticeId) {
        if (!noticeRepository.existsById(noticeId)) {
            throw new ResourceNotFoundException("Notice not found with id: " + noticeId);
        }
        noticeRepository.deleteById(noticeId);
    }

    private NoticeResponse mapToResponse(Notice n) {
        boolean expired = n.getExpiresAt() != null && n.getExpiresAt().isBefore(Instant.now());
        return new NoticeResponse(
                n.getId(),
                n.getProperty().getId(),
                n.getProperty().getName(),
                n.getTitle(),
                n.getContent(),
                n.getCategory(),
                n.getPriority(),
                n.isPinned(),
                n.getAuthorName(),
                n.getExpiresAt(),
                n.getCreatedAt(),
                expired
        );
    }
}
