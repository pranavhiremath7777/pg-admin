package com.pgplatform.modules.billing;

import com.pgplatform.modules.billing.dto.BillingStatsResponse;
import com.pgplatform.modules.billing.dto.InvoiceResponse;
import com.pgplatform.modules.billing.dto.RecordPaymentRequest;
import com.pgplatform.modules.property.Property;
import com.pgplatform.modules.property.PropertyRepository;
import com.pgplatform.modules.tenant.BedAllocation;
import com.pgplatform.modules.tenant.BedAllocationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class BillingService {

    private final RentInvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;
    private final BedAllocationRepository allocationRepository;
    private final PropertyRepository propertyRepository;

    public BillingService(RentInvoiceRepository invoiceRepository,
                          PaymentRepository paymentRepository,
                          BedAllocationRepository allocationRepository,
                          PropertyRepository propertyRepository) {
        this.invoiceRepository = invoiceRepository;
        this.paymentRepository = paymentRepository;
        this.allocationRepository = allocationRepository;
        this.propertyRepository = propertyRepository;
    }

    @Transactional
    public List<InvoiceResponse> generateMonthlyInvoices(UUID propertyId, String monthYear) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalArgumentException("Property not found: " + propertyId));

        String targetMonthYear = (monthYear != null && !monthYear.trim().isEmpty())
                ? monthYear.trim()
                : YearMonth.now().format(DateTimeFormatter.ofPattern("yyyy-MM"));

        List<BedAllocation> activeAllocations = allocationRepository.findAllActiveWithDetails(propertyId);

        YearMonth ym = YearMonth.parse(targetMonthYear);
        LocalDate dueDate = ym.atDay(Math.min(5, ym.lengthOfMonth()));

        for (BedAllocation allocation : activeAllocations) {
            boolean alreadyBilled = invoiceRepository.existsByAllocationIdAndBillingMonthYear(
                    allocation.getId(), targetMonthYear
            );

            if (!alreadyBilled) {
                RentInvoice invoice = new RentInvoice();
                String invSuffix = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
                invoice.setInvoiceNumber("INV-" + targetMonthYear.replace("-", "") + "-" + invSuffix);
                invoice.setProperty(property);
                invoice.setTenant(allocation.getTenant());
                invoice.setAllocation(allocation);
                invoice.setBillingMonthYear(targetMonthYear);
                invoice.setBaseRent(allocation.getAgreedMonthlyRent());
                invoice.setElectricityCharge(BigDecimal.ZERO);
                invoice.setMaintenanceCharge(BigDecimal.ZERO);
                invoice.setOtherAddons(BigDecimal.ZERO);
                invoice.setLateFee(BigDecimal.ZERO);
                invoice.setDiscount(BigDecimal.ZERO);
                invoice.setTotalAmount(allocation.getAgreedMonthlyRent());
                invoice.setPaidAmount(BigDecimal.ZERO);
                invoice.setDueDate(dueDate);
                invoice.setStatus("PENDING");

                invoiceRepository.save(invoice);
            }
        }

        return getInvoices(propertyId, targetMonthYear, null, null);
    }

    @Transactional
    public List<InvoiceResponse> getInvoices(UUID propertyId, String monthYear, String status, String search) {
        String queryMonth = (monthYear != null && !monthYear.trim().isEmpty() && !"ALL".equalsIgnoreCase(monthYear))
                ? monthYear.trim() : null;
        String queryStatus = (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status))
                ? status.trim().toUpperCase() : null;
        String querySearch = (search != null && !search.trim().isEmpty())
                ? search.trim().toLowerCase() : "";

        List<RentInvoice> invoices = invoiceRepository.searchInvoices(propertyId, queryMonth, queryStatus, querySearch);

        // Dynamic Overdue & Late Fee update
        LocalDate today = LocalDate.now();
        for (RentInvoice inv : invoices) {
            if (!"PAID".equalsIgnoreCase(inv.getStatus())) {
                if (today.isAfter(inv.getDueDate())) {
                    long overdueDays = ChronoUnit.DAYS.between(inv.getDueDate(), today);
                    BigDecimal lateFeePerDay = inv.getProperty().getLateFeePerDay() != null
                            ? inv.getProperty().getLateFeePerDay()
                            : new BigDecimal("100.00");
                    BigDecimal calculatedLateFee = lateFeePerDay.multiply(new BigDecimal(overdueDays));

                    inv.setLateFee(calculatedLateFee);
                    BigDecimal newTotal = inv.getBaseRent()
                            .add(inv.getElectricityCharge())
                            .add(inv.getMaintenanceCharge())
                            .add(inv.getOtherAddons())
                            .add(calculatedLateFee)
                            .subtract(inv.getDiscount());
                    inv.setTotalAmount(newTotal);

                    if (!"PARTIALLY_PAID".equalsIgnoreCase(inv.getStatus())) {
                        inv.setStatus("OVERDUE");
                    }
                    invoiceRepository.save(inv);
                }
            }
        }

        return invoices.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public InvoiceResponse getInvoiceById(UUID invoiceId) {
        RentInvoice inv = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found: " + invoiceId));
        return mapToResponse(inv);
    }

    @Transactional
    public InvoiceResponse recordPayment(UUID invoiceId, RecordPaymentRequest req) {
        RentInvoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found: " + invoiceId));

        if (req.getAmount() == null || req.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Payment amount must be greater than zero");
        }

        Payment payment = new Payment();
        String payNumber = "PAY-" + System.currentTimeMillis();
        payment.setPaymentNumber(payNumber);
        payment.setProperty(invoice.getProperty());
        payment.setTenant(invoice.getTenant());
        payment.setInvoice(invoice);
        payment.setAmount(req.getAmount());
        payment.setPaymentMethod(req.getPaymentMethod() != null ? req.getPaymentMethod().toUpperCase() : "UPI");
        payment.setPaymentGatewayRef(req.getPaymentGatewayRef());
        payment.setNotes(req.getNotes());
        payment.setStatus("SUCCESS");

        paymentRepository.save(payment);

        // Update Invoice status
        BigDecimal newPaidAmount = invoice.getPaidAmount().add(req.getAmount());
        invoice.setPaidAmount(newPaidAmount);

        if (newPaidAmount.compareTo(invoice.getTotalAmount()) >= 0) {
            invoice.setStatus("PAID");
        } else {
            invoice.setStatus("PARTIALLY_PAID");
        }

        RentInvoice saved = invoiceRepository.save(invoice);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public BillingStatsResponse getBillingStats(UUID propertyId, String monthYear) {
        String targetMonthYear = (monthYear != null && !monthYear.trim().isEmpty() && !"ALL".equalsIgnoreCase(monthYear))
                ? monthYear.trim()
                : YearMonth.now().format(DateTimeFormatter.ofPattern("yyyy-MM"));

        List<RentInvoice> invoices = invoiceRepository.findByPropertyIdAndBillingMonthYearOrderByCreatedAtDesc(
                propertyId, targetMonthYear
        );

        BillingStatsResponse stats = new BillingStatsResponse();
        BigDecimal totalBilled = BigDecimal.ZERO;
        BigDecimal totalCollected = BigDecimal.ZERO;
        long paidCount = 0;
        long pendingCount = 0;
        long overdueCount = 0;

        for (RentInvoice inv : invoices) {
            totalBilled = totalBilled.add(inv.getTotalAmount());
            totalCollected = totalCollected.add(inv.getPaidAmount());

            if ("PAID".equalsIgnoreCase(inv.getStatus())) {
                paidCount++;
            } else if ("OVERDUE".equalsIgnoreCase(inv.getStatus())) {
                overdueCount++;
            } else {
                pendingCount++;
            }
        }

        stats.setTotalBilledAmount(totalBilled);
        stats.setTotalCollectedAmount(totalCollected);
        stats.setTotalOutstandingAmount(totalBilled.subtract(totalCollected));
        stats.setTotalInvoicesCount(invoices.size());
        stats.setPaidInvoicesCount(paidCount);
        stats.setPendingInvoicesCount(pendingCount);
        stats.setOverdueInvoicesCount(overdueCount);

        if (totalBilled.compareTo(BigDecimal.ZERO) > 0) {
            int pct = totalCollected.multiply(new BigDecimal(100))
                    .divide(totalBilled, 0, RoundingMode.HALF_UP).intValue();
            stats.setCollectionPercentage(pct);
        }

        return stats;
    }

    private InvoiceResponse mapToResponse(RentInvoice inv) {
        InvoiceResponse res = new InvoiceResponse();
        res.setId(inv.getId());
        res.setInvoiceNumber(inv.getInvoiceNumber());
        res.setBillingMonthYear(inv.getBillingMonthYear());
        res.setBaseRent(inv.getBaseRent());
        res.setElectricityCharge(inv.getElectricityCharge());
        res.setMaintenanceCharge(inv.getMaintenanceCharge());
        res.setOtherAddons(inv.getOtherAddons());
        res.setLateFee(inv.getLateFee());
        res.setDiscount(inv.getDiscount());
        res.setTotalAmount(inv.getTotalAmount());
        res.setPaidAmount(inv.getPaidAmount());
        res.setBalanceDue(inv.getTotalAmount().subtract(inv.getPaidAmount()));
        res.setDueDate(inv.getDueDate());
        res.setStatus(inv.getStatus());
        res.setCreatedAt(inv.getCreatedAt());

        if (inv.getTenant() != null) {
            res.setTenantId(inv.getTenant().getId());
            res.setTenantName(inv.getTenant().getFullName());
            res.setTenantPhone(inv.getTenant().getPhone());
            res.setTenantEmail(inv.getTenant().getEmail());
        }

        if (inv.getAllocation() != null && inv.getAllocation().getBed() != null) {
            res.setBedCode(inv.getAllocation().getBed().getBedCode());
            if (inv.getAllocation().getBed().getRoom() != null) {
                res.setRoomNumber(inv.getAllocation().getBed().getRoom().getRoomNumber());
                res.setFloorNumber(inv.getAllocation().getBed().getRoom().getFloorNumber());
            }
        }

        if (inv.getProperty() != null) {
            res.setPropertyId(inv.getProperty().getId());
            res.setPropertyName(inv.getProperty().getName());
        }

        List<Payment> payments = paymentRepository.findByInvoiceIdOrderByPaymentTimestampDesc(inv.getId());
        List<InvoiceResponse.PaymentDto> paymentDtos = payments.stream().map(p -> new InvoiceResponse.PaymentDto(
                p.getId(),
                p.getPaymentNumber(),
                p.getAmount(),
                p.getPaymentMethod(),
                p.getPaymentGatewayRef(),
                p.getStatus(),
                p.getPaymentTimestamp(),
                p.getNotes()
        )).collect(Collectors.toList());
        res.setPayments(paymentDtos);

        return res;
    }
}
