package com.pgplatform.modules.expense;

import com.pgplatform.common.exception.ResourceNotFoundException;
import com.pgplatform.modules.billing.RentInvoice;
import com.pgplatform.modules.billing.RentInvoiceRepository;
import com.pgplatform.modules.expense.dto.*;
import com.pgplatform.modules.property.Property;
import com.pgplatform.modules.property.PropertyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final PropertyRepository propertyRepository;
    private final RentInvoiceRepository rentInvoiceRepository;

    public ExpenseService(ExpenseRepository expenseRepository,
                          PropertyRepository propertyRepository,
                          RentInvoiceRepository rentInvoiceRepository) {
        this.expenseRepository = expenseRepository;
        this.propertyRepository = propertyRepository;
        this.rentInvoiceRepository = rentInvoiceRepository;
    }

    @Transactional
    public ExpenseResponse createExpense(UUID propertyId, CreateExpenseRequest req) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with ID: " + propertyId));

        PropertyExpense expense = new PropertyExpense(
                property,
                req.getCategory(),
                req.getAmount(),
                req.getExpenseDate(),
                req.getPaymentMode(),
                req.getVendorName(),
                req.getDescription(),
                req.getInvoiceAttachmentUrl()
        );

        PropertyExpense saved = expenseRepository.save(expense);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ExpenseResponse> getExpenses(UUID propertyId, String monthYear, String category) {
        LocalDate startDate = null;
        LocalDate endDate = null;

        if (monthYear != null && !monthYear.isBlank() && !"ALL".equalsIgnoreCase(monthYear)) {
            try {
                YearMonth ym = YearMonth.parse(monthYear);
                startDate = ym.atDay(1);
                endDate = ym.atEndOfMonth();
            } catch (Exception ignored) {}
        }

        boolean hasCategory = category != null && !category.isBlank() && !"ALL".equalsIgnoreCase(category);
        boolean hasDateRange = startDate != null && endDate != null;

        List<PropertyExpense> list;
        if (hasCategory && hasDateRange) {
            list = expenseRepository.findByPropertyIdAndCategoryAndExpenseDateBetweenOrderByExpenseDateDesc(
                    propertyId, category, startDate, endDate
            );
        } else if (hasCategory) {
            list = expenseRepository.findByPropertyIdAndCategoryOrderByExpenseDateDesc(propertyId, category);
        } else if (hasDateRange) {
            list = expenseRepository.findByPropertyIdAndExpenseDateBetweenOrderByExpenseDateDesc(
                    propertyId, startDate, endDate
            );
        } else {
            list = expenseRepository.findByPropertyIdOrderByExpenseDateDesc(propertyId);
        }

        return list.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public void deleteExpense(UUID expenseId) {
        if (!expenseRepository.existsById(expenseId)) {
            throw new ResourceNotFoundException("Expense not found with ID: " + expenseId);
        }
        expenseRepository.deleteById(expenseId);
    }

    @Transactional(readOnly = true)
    public ProfitLossResponse getMonthlyProfitLoss(UUID propertyId, String monthYear) {
        String targetMonthYear = (monthYear != null && !monthYear.isBlank() && !"ALL".equalsIgnoreCase(monthYear))
                ? monthYear
                : YearMonth.now().toString();

        YearMonth ym;
        try {
            ym = YearMonth.parse(targetMonthYear);
        } catch (Exception e) {
            ym = YearMonth.now();
            targetMonthYear = ym.toString();
        }

        LocalDate startDate = ym.atDay(1);
        LocalDate endDate = ym.atEndOfMonth();

        // 1. Invoices & Revenue
        List<RentInvoice> invoices = rentInvoiceRepository
                .findByPropertyIdAndBillingMonthYearOrderByCreatedAtDesc(propertyId, targetMonthYear);

        BigDecimal totalInvoiced = invoices.stream()
                .map(RentInvoice::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalRevenueCollected = invoices.stream()
                .map(RentInvoice::getPaidAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 2. Expenses
        List<PropertyExpense> monthExpenses = expenseRepository
                .findByPropertyIdAndExpenseDateBetweenOrderByExpenseDateDesc(propertyId, startDate, endDate);

        BigDecimal totalExpenses = monthExpenses.stream()
                .map(PropertyExpense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 3. Net Profit = Revenue Collected - Operational Expenses
        BigDecimal netProfit = totalRevenueCollected.subtract(totalExpenses);

        Double profitMarginPercent = 0.0;
        if (totalRevenueCollected.compareTo(BigDecimal.ZERO) > 0) {
            profitMarginPercent = netProfit
                    .divide(totalRevenueCollected, 4, RoundingMode.HALF_UP)
                    .multiply(new BigDecimal(100))
                    .doubleValue();
        }

        // 4. Category Breakdown
        Map<String, List<PropertyExpense>> grouped = monthExpenses.stream()
                .collect(Collectors.groupingBy(PropertyExpense::getCategory));

        List<ExpenseCategoryBreakdownDto> breakdown = new ArrayList<>();
        for (Map.Entry<String, List<PropertyExpense>> entry : grouped.entrySet()) {
            BigDecimal catTotal = entry.getValue().stream()
                    .map(PropertyExpense::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            Double catPct = 0.0;
            if (totalExpenses.compareTo(BigDecimal.ZERO) > 0) {
                catPct = catTotal
                        .divide(totalExpenses, 4, RoundingMode.HALF_UP)
                        .multiply(new BigDecimal(100))
                        .doubleValue();
            }

            breakdown.add(new ExpenseCategoryBreakdownDto(
                    entry.getKey(),
                    catTotal,
                    catPct,
                    entry.getValue().size()
            ));
        }

        // Sort breakdown by highest spending first
        breakdown.sort((a, b) -> b.getTotalAmount().compareTo(a.getTotalAmount()));

        List<ExpenseResponse> recent = monthExpenses.stream()
                .limit(10)
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        ProfitLossResponse response = new ProfitLossResponse();
        response.setPropertyId(propertyId);
        response.setMonthYear(targetMonthYear);
        response.setTotalRentInvoiced(totalInvoiced);
        response.setTotalRevenueCollected(totalRevenueCollected);
        response.setTotalExpenses(totalExpenses);
        response.setNetProfit(netProfit);
        response.setProfitMarginPercent(profitMarginPercent);
        response.setCategoryBreakdown(breakdown);
        response.setRecentExpenses(recent);

        return response;
    }

    private ExpenseResponse mapToResponse(PropertyExpense e) {
        return new ExpenseResponse(
                e.getId(),
                e.getProperty().getId(),
                e.getCategory(),
                e.getAmount(),
                e.getExpenseDate(),
                e.getPaymentMode(),
                e.getVendorName(),
                e.getDescription(),
                e.getInvoiceAttachmentUrl(),
                e.getCreatedAt()
        );
    }
}
