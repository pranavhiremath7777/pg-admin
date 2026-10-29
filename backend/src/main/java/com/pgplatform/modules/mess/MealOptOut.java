package com.pgplatform.modules.mess;

import com.pgplatform.modules.property.Property;
import com.pgplatform.modules.tenant.Tenant;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "meal_opt_outs", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"property_id", "tenant_id", "meal_date", "meal_type"})
})
public class MealOptOut {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    private Property property;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Column(name = "meal_date", nullable = false)
    private LocalDate mealDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "meal_type", nullable = false, length = 20)
    private MealType mealType;

    @Column(length = 255)
    private String reason;

    @CreationTimestamp
    @Column(name = "opted_out_at", updatable = false)
    private LocalDateTime optedOutAt;

    public MealOptOut() {}

    public MealOptOut(Property property, Tenant tenant, LocalDate mealDate, MealType mealType, String reason) {
        this.property = property;
        this.tenant = tenant;
        this.mealDate = mealDate;
        this.mealType = mealType;
        this.reason = reason;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public Property getProperty() { return property; }
    public void setProperty(Property property) { this.property = property; }

    public Tenant getTenant() { return tenant; }
    public void setTenant(Tenant tenant) { this.tenant = tenant; }

    public LocalDate getMealDate() { return mealDate; }
    public void setMealDate(LocalDate mealDate) { this.mealDate = mealDate; }

    public MealType getMealType() { return mealType; }
    public void setMealType(MealType mealType) { this.mealType = mealType; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public LocalDateTime getOptedOutAt() { return optedOutAt; }
}
