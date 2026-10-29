package com.pgplatform.modules.mess;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MealOptOutRepository extends JpaRepository<MealOptOut, UUID> {

    List<MealOptOut> findByPropertyIdAndMealDate(UUID propertyId, LocalDate mealDate);

    List<MealOptOut> findByPropertyIdAndTenantIdAndMealDate(UUID propertyId, UUID tenantId, LocalDate mealDate);

    Optional<MealOptOut> findByPropertyIdAndTenantIdAndMealDateAndMealType(
            UUID propertyId, UUID tenantId, LocalDate mealDate, MealType mealType
    );

    long countByPropertyIdAndMealDateAndMealType(UUID propertyId, LocalDate mealDate, MealType mealType);

    boolean existsByPropertyIdAndTenantIdAndMealDateAndMealType(
            UUID propertyId, UUID tenantId, LocalDate mealDate, MealType mealType
    );
}
