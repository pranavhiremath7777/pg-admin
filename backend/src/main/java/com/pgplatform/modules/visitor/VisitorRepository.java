package com.pgplatform.modules.visitor;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Repository
public interface VisitorRepository extends JpaRepository<Visitor, UUID> {

    List<Visitor> findByPropertyIdOrderByCheckInTimeDesc(UUID propertyId);

    List<Visitor> findByPropertyIdAndStatusOrderByCheckInTimeDesc(UUID propertyId, String status);

    long countByPropertyIdAndStatus(UUID propertyId, String status);

    long countByPropertyIdAndCheckInTimeAfter(UUID propertyId, Instant since);
}
