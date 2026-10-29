package com.pgplatform.modules.notice;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface NoticeRepository extends JpaRepository<Notice, UUID> {

    List<Notice> findByPropertyIdOrderByPinnedDescCreatedAtDesc(UUID propertyId);

    List<Notice> findByPropertyIdAndCategoryOrderByPinnedDescCreatedAtDesc(UUID propertyId, String category);

    List<Notice> findByPropertyIdAndPinnedTrueOrderByCreatedAtDesc(UUID propertyId);

    long countByPropertyId(UUID propertyId);

    long countByPropertyIdAndPinnedTrue(UUID propertyId);

    long countByPropertyIdAndPriority(UUID propertyId, String priority);
}
