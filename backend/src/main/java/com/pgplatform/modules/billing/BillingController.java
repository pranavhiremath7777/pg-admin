package com.pgplatform.modules.billing;

import com.pgplatform.common.api.ApiResponse;
import com.pgplatform.modules.billing.dto.BillingStatsResponse;
import com.pgplatform.modules.billing.dto.GenerateInvoicesRequest;
import com.pgplatform.modules.billing.dto.InvoiceResponse;
import com.pgplatform.modules.billing.dto.RecordPaymentRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/billing")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    @PostMapping("/invoices/generate")
    public ResponseEntity<ApiResponse<List<InvoiceResponse>>> generateInvoices(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestBody(required = false) GenerateInvoicesRequest req) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        String monthYear = req != null ? req.getMonthYear() : null;
        try {
            List<InvoiceResponse> invoices = billingService.generateMonthlyInvoices(propertyId, monthYear);
            return ResponseEntity.ok(ApiResponse.success("Monthly invoices generated successfully", invoices));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Failed to generate invoices: " + e.getMessage()));
        }
    }

    @GetMapping("/invoices")
    public ResponseEntity<ApiResponse<List<InvoiceResponse>>> getInvoices(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestParam(value = "monthYear", required = false) String monthYear,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "search", required = false) String search) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        List<InvoiceResponse> invoices = billingService.getInvoices(propertyId, monthYear, status, search);
        return ResponseEntity.ok(ApiResponse.success(invoices));
    }

    @GetMapping("/invoices/{id}")
    public ResponseEntity<ApiResponse<InvoiceResponse>> getInvoiceById(@PathVariable("id") UUID id) {
        try {
            InvoiceResponse invoice = billingService.getInvoiceById(id);
            return ResponseEntity.ok(ApiResponse.success(invoice));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/invoices/{id}/payments")
    public ResponseEntity<ApiResponse<InvoiceResponse>> recordPayment(
            @PathVariable("id") UUID id,
            @RequestBody RecordPaymentRequest req) {

        try {
            InvoiceResponse updatedInvoice = billingService.recordPayment(id, req);
            return ResponseEntity.ok(ApiResponse.success("Payment recorded successfully", updatedInvoice));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to record payment: " + e.getMessage()));
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<BillingStatsResponse>> getStats(
            @RequestHeader(value = "X-Property-Id", required = false) UUID headerPropId,
            @RequestParam(value = "propertyId", required = false) UUID paramPropId,
            @RequestParam(value = "monthYear", required = false) String monthYear) {

        UUID propertyId = headerPropId != null ? headerPropId : paramPropId;
        if (propertyId == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Property ID must be specified"));
        }

        BillingStatsResponse stats = billingService.getBillingStats(propertyId, monthYear);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
