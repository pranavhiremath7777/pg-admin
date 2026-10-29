package com.pgplatform.modules.tenant;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BedAllocationRepository extends JpaRepository<BedAllocation, UUID> {
    Optional<BedAllocation> findByTenantIdAndIsActiveTrue(UUID tenantId);
    List<BedAllocation> findByPropertyIdAndIsActiveTrue(UUID propertyId);
    Optional<BedAllocation> findByBedIdAndIsActiveTrue(UUID bedId);

    @Query("SELECT ba FROM BedAllocation ba JOIN FETCH ba.tenant t JOIN FETCH ba.bed b JOIN FETCH b.room r WHERE ba.property.id = :propertyId AND ba.isActive = true")
    List<BedAllocation> findAllActiveWithDetails(@Param("propertyId") UUID propertyId);
}
