package com.pgplatform.modules.staff;

import com.pgplatform.common.exception.ResourceNotFoundException;
import com.pgplatform.modules.property.Property;
import com.pgplatform.modules.property.PropertyRepository;
import com.pgplatform.modules.staff.dto.StaffRequest;
import com.pgplatform.modules.staff.dto.StaffResponse;
import com.pgplatform.modules.staff.dto.StaffStatsResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.Random;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class StaffService {

    private final StaffRepository staffRepository;
    private final PropertyRepository propertyRepository;

    private static final String[] AVATAR_COLORS = {
            "#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899", "#06B6D4"
    };

    public StaffService(StaffRepository staffRepository, PropertyRepository propertyRepository) {
        this.staffRepository = staffRepository;
        this.propertyRepository = propertyRepository;
    }

    @Transactional(readOnly = true)
    public List<StaffResponse> getStaffMembers(UUID propertyId, String role, String status, String search) {
        String roleFilter = (role != null && !role.trim().isEmpty() && !role.equalsIgnoreCase("ALL")) ? role.trim() : null;
        String statusFilter = (status != null && !status.trim().isEmpty() && !status.equalsIgnoreCase("ALL")) ? status.trim() : null;
        String searchFilter = (search != null && !search.trim().isEmpty()) ? search.trim().toLowerCase() : null;

        return staffRepository.findFiltered(propertyId, roleFilter, statusFilter, searchFilter)
                .stream()
                .map(StaffResponse::new)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public StaffStatsResponse getStaffStats(UUID propertyId) {
        long total = staffRepository.countByPropertyId(propertyId);
        long maintenance = staffRepository.countByPropertyIdAndRole(propertyId, "Maintenance");
        long housekeeping = staffRepository.countByPropertyIdAndRole(propertyId, "Housekeeping");
        long security = staffRepository.countByPropertyIdAndRole(propertyId, "Security");
        long cookMess = staffRepository.countByPropertyIdAndRole(propertyId, "Cook / Mess");
        long other = total - (maintenance + housekeeping + security);

        long available = staffRepository.countByPropertyIdAndStatus(propertyId, "Available");
        long working = staffRepository.countByPropertyIdAndStatus(propertyId, "Working");
        long onDuty = staffRepository.countByPropertyIdAndStatus(propertyId, "On Duty");
        long onLeave = staffRepository.countByPropertyIdAndStatus(propertyId, "Leave");

        return new StaffStatsResponse(total, maintenance, housekeeping, security, cookMess, Math.max(0, other),
                available, working, onDuty, onLeave);
    }

    @Transactional
    public StaffResponse createStaff(UUID propertyId, StaffRequest request) {
        UUID nonNullPropId = Objects.requireNonNull(propertyId, "Property ID is required");
        Property property = propertyRepository.findById(nonNullPropId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + propertyId));

        Staff staff = new Staff();
        staff.setProperty(property);
        staff.setName(request.getName().trim());
        staff.setRole(request.getRole().trim());
        staff.setPhone(request.getPhone().trim());
        staff.setStatus(request.getStatus() != null ? request.getStatus().trim() : "Available");

        if (request.getAvatarColor() != null && !request.getAvatarColor().trim().isEmpty()) {
            staff.setAvatarColor(request.getAvatarColor().trim());
        } else {
            staff.setAvatarColor(AVATAR_COLORS[new Random().nextInt(AVATAR_COLORS.length)]);
        }

        staff.setSalary(request.getSalary());
        staff.setEmergencyContact(request.getEmergencyContact());

        Staff saved = staffRepository.save(Objects.requireNonNull(staff));
        return new StaffResponse(saved);
    }

    @Transactional
    public StaffResponse updateStaffStatus(UUID id, String status) {
        UUID nonNullId = Objects.requireNonNull(id, "Staff ID is required");
        Staff staff = staffRepository.findById(nonNullId)
                .orElseThrow(() -> new ResourceNotFoundException("Staff member not found with id: " + id));

        staff.setStatus(status.trim());
        Staff saved = staffRepository.save(Objects.requireNonNull(staff));
        return new StaffResponse(saved);
    }

    @Transactional
    public StaffResponse updateStaff(UUID id, StaffRequest request) {
        UUID nonNullId = Objects.requireNonNull(id, "Staff ID is required");
        Staff staff = staffRepository.findById(nonNullId)
                .orElseThrow(() -> new ResourceNotFoundException("Staff member not found with id: " + id));

        if (request.getName() != null) staff.setName(request.getName().trim());
        if (request.getRole() != null) staff.setRole(request.getRole().trim());
        if (request.getPhone() != null) staff.setPhone(request.getPhone().trim());
        if (request.getStatus() != null) staff.setStatus(request.getStatus().trim());
        if (request.getAvatarColor() != null) staff.setAvatarColor(request.getAvatarColor().trim());
        if (request.getSalary() != null) staff.setSalary(request.getSalary());
        if (request.getEmergencyContact() != null) staff.setEmergencyContact(request.getEmergencyContact().trim());

        Staff saved = staffRepository.save(Objects.requireNonNull(staff));
        return new StaffResponse(saved);
    }

    @Transactional
    public void deleteStaff(UUID id) {
        UUID nonNullId = Objects.requireNonNull(id, "Staff ID is required");
        if (!staffRepository.existsById(nonNullId)) {
            throw new ResourceNotFoundException("Staff member not found with id: " + id);
        }
        staffRepository.deleteById(nonNullId);
    }
}
