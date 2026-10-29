package com.pgplatform.modules.complaint;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, UUID> {
    List<Complaint> findByPropertyIdOrderByCreatedAtDesc(UUID propertyId);
    List<Complaint> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);

    @Query("SELECT c FROM Complaint c JOIN c.tenant t WHERE c.property.id = :propertyId AND " +
           "(:status IS NULL OR c.status = :status) AND " +
           "(:category IS NULL OR c.category = :category) AND " +
           "(:priority IS NULL OR c.priority = :priority) AND " +
           "(:search IS NULL OR :search = '' OR LOWER(t.fullName) LIKE CONCAT('%', :search, '%') OR LOWER(c.ticketNumber) LIKE CONCAT('%', :search, '%') OR LOWER(c.title) LIKE CONCAT('%', :search, '%')) " +
           "ORDER BY CASE c.priority WHEN 'URGENT' THEN 1 WHEN 'HIGH' THEN 2 WHEN 'MEDIUM' THEN 3 ELSE 4 END, c.createdAt DESC")
    List<Complaint> searchComplaints(@Param("propertyId") UUID propertyId,
                                     @Param("status") String status,
                                     @Param("category") String category,
                                     @Param("priority") String priority,
                                     @Param("search") String search);

    long countByPropertyId(UUID propertyId);
    long countByPropertyIdAndStatus(UUID propertyId, String status);
}
