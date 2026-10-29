package com.pgplatform.modules.billing;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface RentInvoiceRepository extends JpaRepository<RentInvoice, UUID> {
    List<RentInvoice> findByPropertyIdOrderByCreatedAtDesc(UUID propertyId);
    List<RentInvoice> findByPropertyIdAndBillingMonthYearOrderByCreatedAtDesc(UUID propertyId, String billingMonthYear);
    List<RentInvoice> findByPropertyIdAndStatusOrderByCreatedAtDesc(UUID propertyId, String status);
    List<RentInvoice> findByTenantIdOrderByCreatedAtDesc(UUID tenantId);

    boolean existsByAllocationIdAndBillingMonthYear(UUID allocationId, String billingMonthYear);
    Optional<RentInvoice> findByInvoiceNumber(String invoiceNumber);

    @Query("SELECT i FROM RentInvoice i JOIN i.tenant t WHERE i.property.id = :propertyId AND " +
           "(:monthYear IS NULL OR i.billingMonthYear = :monthYear) AND " +
           "(:status IS NULL OR i.status = :status) AND " +
           "(:search IS NULL OR :search = '' OR LOWER(t.fullName) LIKE CONCAT('%', :search, '%') OR t.phone LIKE CONCAT('%', :search, '%') OR LOWER(i.invoiceNumber) LIKE CONCAT('%', :search, '%')) " +
           "ORDER BY i.dueDate ASC, i.createdAt DESC")
    List<RentInvoice> searchInvoices(@Param("propertyId") UUID propertyId,
                                     @Param("monthYear") String monthYear,
                                     @Param("status") String status,
                                     @Param("search") String search);

    long countByPropertyIdAndBillingMonthYear(UUID propertyId, String billingMonthYear);
    long countByPropertyIdAndBillingMonthYearAndStatus(UUID propertyId, String billingMonthYear, String status);
}
