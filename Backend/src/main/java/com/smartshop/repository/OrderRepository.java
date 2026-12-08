package com.smartshop.repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.smartshop.entity.Order;
import com.smartshop.enums.OrderStatus;
import com.smartshop.enums.PaymentStatus;

@Repository 
public interface OrderRepository extends JpaRepository<Order, Long>{
    
    // Seller ke saare orders
    @EntityGraph(attributePaths = {
        "customer",
        "orderItems",
        "orderItems.product"
    })
    List<Order> findBySellerUserId(Long sellerId);

    // Seller ke specific status wale orders
    List<Order> findBySellerUserIdAndOrderStatus(Long sellerId, OrderStatus orderStatus);

    // Seller ke total orders count
    Long countBySellerUserId(Long sellerId);

    // Seller ke specific status wale orders count
    Long countBySellerUserIdAndOrderStatus(Long sellerId, OrderStatus orderStatus);

    @Query("""
        SELECT COALESCE(SUM(o.totalAmount), 0)
        FROM Order o
        WHERE o.seller.userId = :sellerId
        AND o.paymentStatus = :paymentStatus
        AND o.orderStatus <> :cancelledStatus """)
    BigDecimal getSellerRevenue(@Param("sellerId") Long sellerId,
    @Param("paymentStatus") PaymentStatus paymentStatus,
    @Param("cancelledStatus") OrderStatus cancelledStatus);

    Optional<Order> findByOrderIdAndSellerUserId(Long orderId, Long sellerId);

    @EntityGraph(attributePaths = {"seller", "orderItems", "orderItems.product"})
    List<Order> findByCustomerUserId(Long customerId);

    @EntityGraph(attributePaths = {"customer", "seller", "orderItems", "orderItems.product"})
    Optional<Order> findByOrderIdAndCustomerUserId(Long orderId, Long customerId);

   // Seller ke paid orders ko date range ke according fetch karna
List<Order> findBySellerUserIdAndPaymentStatusAndOrderStatusNotAndOrderDateBetween(Long sellerId,
PaymentStatus paymentStatus, OrderStatus excludedStatus, LocalDateTime startDate, LocalDateTime endDate);

}
