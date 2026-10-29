package com.pgplatform.modules.mess;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.DayOfWeek;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FoodMenuRepository extends JpaRepository<FoodMenu, UUID> {

    List<FoodMenu> findByPropertyIdOrderByDayOfWeekAscMealTypeAsc(UUID propertyId);

    List<FoodMenu> findByPropertyIdAndDayOfWeek(UUID propertyId, DayOfWeek dayOfWeek);

    Optional<FoodMenu> findByPropertyIdAndDayOfWeekAndMealType(UUID propertyId, DayOfWeek dayOfWeek, MealType mealType);
}
