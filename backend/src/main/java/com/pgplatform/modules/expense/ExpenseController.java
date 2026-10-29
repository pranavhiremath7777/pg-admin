package com.pgplatform.modules.expense;

import com.pgplatform.common.api.ApiResponse;
import com.pgplatform.modules.expense.dto.CreateExpenseRequest;
import com.pgplatform.modules.expense.dto.ExpenseResponse;
import com.pgplatform.modules.expense.dto.ProfitLossResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/expenses")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ExpenseResponse>> createExpense(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @Valid @RequestBody CreateExpenseRequest request) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null && request.getPropertyId() != null) {
            propertyId = request.getPropertyId();
        }

        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        try {
            ExpenseResponse res = expenseService.createExpense(propertyId, request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Expense logged successfully", res));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to log expense: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ExpenseResponse>>> getExpenses(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestParam(value = "monthYear", required = false) String monthYear,
            @RequestParam(value = "category", required = false) String category) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        List<ExpenseResponse> list = expenseService.getExpenses(propertyId, monthYear, category);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteExpense(@PathVariable UUID id) {
        try {
            expenseService.deleteExpense(id);
            return ResponseEntity.ok(ApiResponse.success("Expense deleted successfully", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to delete expense: " + e.getMessage()));
        }
    }

    @GetMapping("/pnl")
    public ResponseEntity<ApiResponse<ProfitLossResponse>> getMonthlyProfitLoss(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestParam(value = "monthYear", required = false) String monthYear) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        ProfitLossResponse pnl = expenseService.getMonthlyProfitLoss(propertyId, monthYear);
        return ResponseEntity.ok(ApiResponse.success(pnl));
    }
}
