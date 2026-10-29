package com.pgplatform.modules.inventory;

import com.pgplatform.modules.inventory.dto.BedDto;
import com.pgplatform.modules.inventory.dto.CreateRoomRequest;
import com.pgplatform.modules.inventory.dto.RoomDto;
import com.pgplatform.modules.inventory.dto.UpdateRoomRequest;
import com.pgplatform.modules.property.Property;
import com.pgplatform.modules.property.PropertyRepository;
import com.pgplatform.modules.tenant.BedAllocation;
import com.pgplatform.modules.tenant.BedAllocationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class InventoryService {

    private final RoomRepository roomRepository;
    private final BedRepository bedRepository;
    private final PropertyRepository propertyRepository;
    private final BedAllocationRepository allocationRepository;

    public InventoryService(RoomRepository roomRepository, 
                            BedRepository bedRepository, 
                            PropertyRepository propertyRepository,
                            BedAllocationRepository allocationRepository) {
        this.roomRepository = roomRepository;
        this.bedRepository = bedRepository;
        this.propertyRepository = propertyRepository;
        this.allocationRepository = allocationRepository;
    }

    @Transactional(readOnly = true)
    public List<RoomDto> getRoomsAndBedsByProperty(UUID propertyId) {
        List<Room> rooms = roomRepository.findByPropertyIdOrderByFloorNumberAscRoomNumberAsc(propertyId);
        List<BedAllocation> activeAllocations = allocationRepository.findAllActiveWithDetails(propertyId);
        Map<UUID, BedAllocation> allocationMap = activeAllocations.stream()
                .filter(a -> a.getBed() != null)
                .collect(Collectors.toMap(a -> a.getBed().getId(), a -> a, (a1, a2) -> a1));

        return rooms.stream().map(r -> mapRoomToDto(r, allocationMap)).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<BedDto> getAvailableBeds(UUID propertyId) {
        List<Bed> beds = bedRepository.findAvailableBedsWithRoom(propertyId);
        return beds.stream().map(b -> new BedDto(
                b.getId(),
                b.getRoom().getId(),
                b.getRoom().getRoomNumber(),
                b.getRoom().getFloorNumber(),
                b.getBedCode(),
                b.getMonthlyRent(),
                b.getStatus()
        )).collect(Collectors.toList());
    }

    @Transactional
    public RoomDto createRoom(UUID propertyId, CreateRoomRequest req) {
        UUID nonNullPropertyId = Objects.requireNonNull(propertyId, "Property ID is required");
        Property property = propertyRepository.findById(nonNullPropertyId)
                .orElseThrow(() -> new IllegalArgumentException("Property not found with ID: " + propertyId));

        if (req.getRoomNumber() == null || req.getRoomNumber().trim().isEmpty()) {
            throw new IllegalArgumentException("Room number is required");
        }

        String roomNum = req.getRoomNumber().trim();
        if (roomRepository.findByPropertyIdAndRoomNumber(property.getId(), roomNum).isPresent()) {
            throw new IllegalArgumentException("Room " + roomNum + " already exists in " + property.getName());
        }

        int maxFloors = property.getTotalFloors() != null && property.getTotalFloors() > 0 ? property.getTotalFloors() : 1;
        int reqFloor = req.getFloorNumber() != null ? req.getFloorNumber() : 1;
        if (reqFloor < 1 || reqFloor > maxFloors) {
            throw new IllegalArgumentException("Floor number " + reqFloor + " is invalid. Property '" + property.getName() 
                    + "' is configured with " + maxFloors + " floor(s) in Settings. Please choose a floor between 1 and " 
                    + maxFloors + ", or update 'Total Building Floors' in Property Settings.");
        }

        int capacity = req.getBedCount() != null && req.getBedCount() > 0 ? req.getBedCount() : 2;
        String type = req.getRoomType() != null && !req.getRoomType().trim().isEmpty() 
                ? req.getRoomType() 
                : (capacity == 1 ? "SINGLE" : (capacity == 3 ? "TRIPLE_SHARING" : "DOUBLE_SHARING"));
        BigDecimal rent = req.getBaseRent() != null && req.getBaseRent().compareTo(BigDecimal.ZERO) > 0 
                ? req.getBaseRent() 
                : BigDecimal.valueOf(8500);

        Room room = new Room();
        room.setProperty(property);
        room.setRoomNumber(roomNum);
        room.setFloorNumber(reqFloor);
        room.setRoomType(type);
        room.setBaseRentPerBed(rent);
        room.setHasAirConditioner(Boolean.TRUE.equals(req.getHasAirConditioner()));
        room.setHasAttachedBathroom(req.getHasAttachedBathroom() != null ? req.getHasAttachedBathroom() : true);
        room.setHasBalcony(Boolean.TRUE.equals(req.getHasBalcony()));
        room.setStatus("ACTIVE");

        Room savedRoom = roomRepository.save(room);

        List<Bed> createdBeds = new ArrayList<>();
        for (int i = 0; i < capacity; i++) {
            String bedCode = String.valueOf((char) ('A' + i));
            Bed bed = new Bed(savedRoom, property, bedCode, rent);
            bed.setStatus("AVAILABLE");
            createdBeds.add(bedRepository.save(bed));
        }
        savedRoom.setBeds(createdBeds);

        return mapRoomToDto(savedRoom, Collections.emptyMap());
    }

    @Transactional
    public RoomDto updateRoom(UUID roomId, UpdateRoomRequest req) {
        UUID nonNullRoomId = Objects.requireNonNull(roomId, "Room ID is required");
        Room room = roomRepository.findById(nonNullRoomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found with ID: " + roomId));

        Property property = room.getProperty();
        int maxFloors = property.getTotalFloors() != null && property.getTotalFloors() > 0 ? property.getTotalFloors() : 1;

        if (req.getFloorNumber() != null) {
            int newFloor = req.getFloorNumber();
            if (newFloor < 1 || newFloor > maxFloors) {
                throw new IllegalArgumentException("Floor number " + newFloor + " is invalid. Property '" + property.getName() 
                        + "' has only " + maxFloors + " floor(s) configured in Settings. Please select between 1 and " 
                        + maxFloors + ", or update 'Total Building Floors' in Property Settings.");
            }
            room.setFloorNumber(newFloor);
        }

        if (req.getRoomNumber() != null && !req.getRoomNumber().trim().isEmpty()) {
            String newRoomNum = req.getRoomNumber().trim();
            if (!newRoomNum.equalsIgnoreCase(room.getRoomNumber())) {
                if (roomRepository.findByPropertyIdAndRoomNumber(property.getId(), newRoomNum).isPresent()) {
                    throw new IllegalArgumentException("Room " + newRoomNum + " already exists in " + property.getName());
                }
                room.setRoomNumber(newRoomNum);
            }
        }

        if (req.getRoomType() != null && !req.getRoomType().trim().isEmpty()) {
            room.setRoomType(req.getRoomType().trim());
        }

        if (req.getBaseRent() != null && req.getBaseRent().compareTo(BigDecimal.ZERO) > 0) {
            room.setBaseRentPerBed(req.getBaseRent());
            for (Bed b : room.getBeds()) {
                if ("AVAILABLE".equalsIgnoreCase(b.getStatus())) {
                    b.setMonthlyRent(req.getBaseRent());
                }
            }
        }

        if (req.getHasAirConditioner() != null) {
            room.setHasAirConditioner(req.getHasAirConditioner());
        }
        if (req.getHasAttachedBathroom() != null) {
            room.setHasAttachedBathroom(req.getHasAttachedBathroom());
        }
        if (req.getHasBalcony() != null) {
            room.setHasBalcony(req.getHasBalcony());
        }

        Room savedRoom = roomRepository.save(room);
        return mapRoomToDto(savedRoom, Collections.emptyMap());
    }

    private RoomDto mapRoomToDto(Room room, Map<UUID, BedAllocation> allocationMap) {
        RoomDto dto = new RoomDto();
        dto.setId(room.getId());
        dto.setRoomNumber(room.getRoomNumber());
        dto.setFloorNumber(room.getFloorNumber());
        dto.setRoomType(room.getRoomType());
        dto.setBaseRentPerBed(room.getBaseRentPerBed());
        dto.setHasAttachedBathroom(room.getHasAttachedBathroom());
        dto.setHasAirConditioner(room.getHasAirConditioner());
        dto.setHasBalcony(room.getHasBalcony());
        dto.setStatus(room.getStatus());

        List<BedDto> bedDtos = room.getBeds().stream().map(b -> {
            BedDto bDto = new BedDto(
                    b.getId(),
                    room.getId(),
                    room.getRoomNumber(),
                    room.getFloorNumber(),
                    b.getBedCode(),
                    b.getMonthlyRent(),
                    b.getStatus()
            );
            if (allocationMap != null && allocationMap.containsKey(b.getId())) {
                BedAllocation alloc = allocationMap.get(b.getId());
                if (alloc.getTenant() != null) {
                    bDto.setTenantName(alloc.getTenant().getFullName());
                    bDto.setTenantPhone(alloc.getTenant().getPhone());
                    bDto.setTenantStatus(alloc.getTenant().getTenantStatus());
                }
                bDto.setAgreedMonthlyRent(alloc.getAgreedMonthlyRent());
            }
            return bDto;
        }).collect(Collectors.toList());

        dto.setBeds(bedDtos);
        return dto;
    }

    @Transactional
    public void deleteBed(UUID bedId) {
        UUID nonNullBedId = Objects.requireNonNull(bedId, "Bed ID is required");
        Bed bed = bedRepository.findById(nonNullBedId)
                .orElseThrow(() -> new IllegalArgumentException("Bed not found with ID: " + bedId));

        if ("OCCUPIED".equalsIgnoreCase(bed.getStatus())) {
            throw new IllegalStateException("Cannot remove Bed " + bed.getBedCode() + ": It is currently occupied by an active resident.");
        }

        Optional<BedAllocation> activeAlloc = allocationRepository.findByBedIdAndIsActiveTrue(nonNullBedId);
        if (activeAlloc.isPresent()) {
            throw new IllegalStateException("Cannot remove Bed " + bed.getBedCode() + ": Active resident allocation exists.");
        }

        Room room = bed.getRoom();
        if (room != null) {
            room.getBeds().remove(bed);
            int remaining = room.getBeds().size();
            if (remaining == 1) {
                room.setRoomType("SINGLE");
            } else if (remaining == 2) {
                room.setRoomType("DOUBLE_SHARING");
            } else if (remaining == 3) {
                room.setRoomType("TRIPLE_SHARING");
            } else if (remaining >= 4) {
                room.setRoomType("FOUR_SHARING");
            }
            roomRepository.save(room);
        }

        bedRepository.delete(bed);
    }

    @Transactional
    public BedDto addBedToRoom(UUID roomId) {
        UUID nonNullRoomId = Objects.requireNonNull(roomId, "Room ID is required");
        Room room = roomRepository.findById(nonNullRoomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found with ID: " + roomId));

        List<Bed> existingBeds = bedRepository.findByRoomId(nonNullRoomId);
        char nextCode = 'A';
        boolean codeFound = false;
        while (!codeFound) {
            final String check = String.valueOf(nextCode);
            if (existingBeds.stream().noneMatch(b -> b.getBedCode().equalsIgnoreCase(check))) {
                codeFound = true;
            } else {
                nextCode++;
            }
        }

        BigDecimal rent = room.getBaseRentPerBed() != null ? room.getBaseRentPerBed() : BigDecimal.valueOf(8500);
        Bed newBed = new Bed(room, room.getProperty(), String.valueOf(nextCode), rent);
        newBed.setStatus("AVAILABLE");
        Bed saved = bedRepository.save(newBed);
        room.getBeds().add(saved);

        int total = room.getBeds().size();
        if (total == 1) room.setRoomType("SINGLE");
        else if (total == 2) room.setRoomType("DOUBLE_SHARING");
        else if (total == 3) room.setRoomType("TRIPLE_SHARING");
        else if (total >= 4) room.setRoomType("FOUR_SHARING");
        roomRepository.save(room);

        return new BedDto(saved.getId(), room.getId(), room.getRoomNumber(), room.getFloorNumber(), saved.getBedCode(), saved.getMonthlyRent(), saved.getStatus());
    }

    @Transactional
    public void deleteRoom(UUID roomId) {
        UUID nonNullRoomId = Objects.requireNonNull(roomId, "Room ID is required");
        Room room = roomRepository.findById(nonNullRoomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found with ID: " + roomId));

        for (Bed b : room.getBeds()) {
            if ("OCCUPIED".equalsIgnoreCase(b.getStatus()) || allocationRepository.findByBedIdAndIsActiveTrue(b.getId()).isPresent()) {
                throw new IllegalStateException("Cannot delete Room " + room.getRoomNumber() + ": Bed " + b.getBedCode() + " is currently occupied by an active resident.");
            }
        }

        roomRepository.delete(room);
    }
}
