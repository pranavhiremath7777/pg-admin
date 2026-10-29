package com.pgplatform.modules.mess;

import com.pgplatform.modules.property.Property;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "food_menus", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"property_id", "day_of_week", "meal_type"})
})
public class FoodMenu {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false)
    private Property property;

    @Enumerated(EnumType.STRING)
    @Column(name = "day_of_week", nullable = false, length = 20)
    private DayOfWeek dayOfWeek;

    @Enumerated(EnumType.STRING)
    @Column(name = "meal_type", nullable = false, length = 20)
    private MealType mealType;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(name = "items_description", columnDefinition = "TEXT")
    private String itemsDescription;

    @Column(length = 50)
    private String timings;

    @Column(name = "cutoff_time", length = 50)
    private String cutoffTime;

    @Column(name = "is_special", nullable = false)
    private Boolean isSpecial = false;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public FoodMenu() {}

    public FoodMenu(Property property, DayOfWeek dayOfWeek, MealType mealType, String title, String itemsDescription, String timings, String cutoffTime, Boolean isSpecial) {
        this.property = property;
        this.dayOfWeek = dayOfWeek;
        this.mealType = mealType;
        this.title = title;
        this.itemsDescription = itemsDescription;
        this.timings = timings;
        this.cutoffTime = cutoffTime;
        this.isSpecial = isSpecial != null ? isSpecial : false;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public Property getProperty() { return property; }
    public void setProperty(Property property) { this.property = property; }

    public DayOfWeek getDayOfWeek() { return dayOfWeek; }
    public void setDayOfWeek(DayOfWeek dayOfWeek) { this.dayOfWeek = dayOfWeek; }

    public MealType getMealType() { return mealType; }
    public void setMealType(MealType mealType) { this.mealType = mealType; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getItemsDescription() { return itemsDescription; }
    public void setItemsDescription(String itemsDescription) { this.itemsDescription = itemsDescription; }

    public String getTimings() { return timings; }
    public void setTimings(String timings) { this.timings = timings; }

    public String getCutoffTime() { return cutoffTime; }
    public void setCutoffTime(String cutoffTime) { this.cutoffTime = cutoffTime; }

    public Boolean getIsSpecial() { return isSpecial; }
    public void setIsSpecial(Boolean special) { isSpecial = special; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
