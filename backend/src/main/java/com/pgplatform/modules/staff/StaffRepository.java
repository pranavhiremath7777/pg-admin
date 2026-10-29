package com.pgplatform.modules.staff;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface StaffRepository extends JpaRepository<Staff, UUID> {

    List<Staff> findByPropertyIdOrderByCreatedAtDesc(UUID propertyId);

    List<Staff> findByPropertyIdAndRoleOrderByCreatedAtDesc(UUID propertyId, String role);

    @Query("SELECT s FROM Staff s WHERE s.property.id = :propertyId " +
           "AND (:role IS NULL OR s.role = :role) " +
           "AND (:status IS NULL OR s.status = :status) " +
           "AND (:search IS NULL OR :search = '' OR LOWER(s.name) LIKE CONCAT('%', :search, '%') OR s.phone LIKE CONCAT('%', :search, '%')) " +
           "ORDER BY s.createdAt DESC")
    List<Staff> findFiltered(@Param("propertyId") UUID propertyId,
                             @Param("role") String role,
                             @Param("status") String status,
                             @Param("search") String search);

    long countByPropertyId(UUID propertyId);

    long countByPropertyIdAndRole(UUID propertyId, String role);

    long countByPropertyIdAndStatus(UUID propertyId, String status);
}
