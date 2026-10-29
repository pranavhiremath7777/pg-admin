package com.pgplatform.modules.property;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PropertyRepository extends JpaRepository<Property, UUID> {
    List<Property> findByOrganizationIdAndIsActiveTrue(UUID organizationId);
    Optional<Property> findByPropertyCode(String propertyCode);
    boolean existsByPropertyCode(String propertyCode);
}
