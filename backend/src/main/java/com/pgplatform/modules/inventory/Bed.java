package com.pgplatform.modules.inventory;

import com.pgplatform.modules.property.Property;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "beds", uniqueConstraints = {
    @UniqueConstraint(name = "uq_room_bed", columnNames = {"room_id", "bed_code"})
})
public class Bed {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    private Property property;

    @Column(name = "bed_code", nullable = false, length = 20)
    private String bedCode; // 'A', 'B', 'C', 'D'

    @Column(name = "monthly_rent", nullable = false, precision = 10, scale = 2)
    private BigDecimal monthlyRent;

    @Column(name = "status", length = 30)
    private String status = "AVAILABLE"; // 'AVAILABLE', 'RESERVED', 'OCCUPIED', 'MAINTENANCE'

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public Bed() {}

    public Bed(Room room, Property property, String bedCode, BigDecimal monthlyRent) {
        this.room = room;
        this.property = property;
        this.bedCode = bedCode;
        this.monthlyRent = monthlyRent;
        this.status = "AVAILABLE";
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public Room getRoom() {
        return room;
    }

    public void setRoom(Room room) {
        this.room = room;
    }

    public Property getProperty() {
        return property;
    }

    public void setProperty(Property property) {
        this.property = property;
    }

    public String getBedCode() {
        return bedCode;
    }

    public void setBedCode(String bedCode) {
        this.bedCode = bedCode;
    }

    public BigDecimal getMonthlyRent() {
        return monthlyRent;
    }

    public void setMonthlyRent(BigDecimal monthlyRent) {
        this.monthlyRent = monthlyRent;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
