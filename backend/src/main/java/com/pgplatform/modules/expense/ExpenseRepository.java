package com.pgplatform.modules.expense;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface ExpenseRepository extends JpaRepository<PropertyExpense, UUID> {

    List<PropertyExpense> findByPropertyIdOrderByExpenseDateDesc(UUID propertyId);

    List<PropertyExpense> findByPropertyIdAndExpenseDateBetweenOrderByExpenseDateDesc(
            UUID propertyId, LocalDate startDate, LocalDate endDate
    );

    List<PropertyExpense> findByPropertyIdAndCategoryOrderByExpenseDateDesc(
            UUID propertyId, String category
    );

    List<PropertyExpense> findByPropertyIdAndCategoryAndExpenseDateBetweenOrderByExpenseDateDesc(
            UUID propertyId, String category, LocalDate startDate, LocalDate endDate
    );
}
