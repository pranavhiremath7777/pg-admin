package com.pgplatform.modules.inventory;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface RoomRepository extends JpaRepository<Room, UUID> {
    List<Room> findByPropertyIdOrderByFloorNumberAscRoomNumberAsc(UUID propertyId);
    Optional<Room> findByPropertyIdAndRoomNumber(UUID propertyId, String roomNumber);
}
