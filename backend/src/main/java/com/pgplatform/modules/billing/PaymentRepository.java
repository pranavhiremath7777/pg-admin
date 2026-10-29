package com.pgplatform.modules.billing;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, UUID> {
    List<Payment> findByInvoiceIdOrderByPaymentTimestampDesc(UUID invoiceId);
    List<Payment> findByPropertyIdOrderByPaymentTimestampDesc(UUID propertyId);
    List<Payment> findByTenantIdOrderByPaymentTimestampDesc(UUID tenantId);
}
