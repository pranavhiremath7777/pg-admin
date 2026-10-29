package com.pgplatform.modules.tenant;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TenantRepository extends JpaRepository<Tenant, UUID> {
    List<Tenant> findByPropertyIdOrderByCreatedAtDesc(UUID propertyId);
    List<Tenant> findByPropertyIdAndTenantStatusOrderByCreatedAtDesc(UUID propertyId, String tenantStatus);
    Optional<Tenant> findByPhone(String phone);

    @Query("SELECT t FROM Tenant t WHERE t.property.id = :propertyId AND " +
           "(LOWER(t.fullName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "t.phone LIKE CONCAT('%', :search, '%'))")
    List<Tenant> searchTenants(@Param("propertyId") UUID propertyId, @Param("search") String search);

    long countByPropertyId(UUID propertyId);
    long countByPropertyIdAndTenantStatus(UUID propertyId, String tenantStatus);
}
