package com.pgplatform.modules.inventory;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BedRepository extends JpaRepository<Bed, UUID> {
    List<Bed> findByPropertyId(UUID propertyId);
    List<Bed> findByRoomId(UUID roomId);
    List<Bed> findByPropertyIdAndStatus(UUID propertyId, String status);
    Optional<Bed> findByRoomIdAndBedCode(UUID roomId, String bedCode);

    @Query("SELECT b FROM Bed b JOIN FETCH b.room r WHERE b.property.id = :propertyId AND b.status = 'AVAILABLE' ORDER BY r.floorNumber ASC, r.roomNumber ASC, b.bedCode ASC")
    List<Bed> findAvailableBedsWithRoom(@Param("propertyId") UUID propertyId);

    long countByPropertyId(UUID propertyId);
    long countByPropertyIdAndStatus(UUID propertyId, String status);
}
