package com.smartshop.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smartshop.dto.OrderRequestDTO;
import com.smartshop.dto.OrderResponseDTO;
import com.smartshop.dto.OrderStatusUpdateRequestDTO;
import com.smartshop.dto.OrderSummaryDTO;
import com.smartshop.dto.SalesChartDTO;
import com.smartshop.service.OrderService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController 
@RequestMapping("/api/orders")
@RequiredArgsConstructor 
public class OrderCtrl {

    private final OrderService orderService;

    @GetMapping("/seller/my-orders")
    public ResponseEntity<List<OrderResponseDTO>> getSellerOrders(@AuthenticationPrincipal Jwt jwt) {
        Number userIdClaim = jwt.getClaim("userId");
        Long sellerId = userIdClaim.longValue();
        List<OrderResponseDTO> orders = orderService.getSellerOrders(sellerId);
        return ResponseEntity.ok(orders);
    }   

    @GetMapping("/seller/my-orders/summary")
    public ResponseEntity<OrderSummaryDTO> getOrderSummary(@AuthenticationPrincipal Jwt jwt) {
        Number userIdClaim = jwt.getClaim("userId");
        Long sellerId = userIdClaim.longValue();
        OrderSummaryDTO summary = orderService.getOrderSummary(sellerId);
        return ResponseEntity.ok(summary);
    }

    @GetMapping("/seller/my-orders/sales")
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public ResponseEntity<List<SalesChartDTO>> getSellerSales(@RequestParam(defaultValue = "week")
        String period, @AuthenticationPrincipal Jwt jwt ) {

            Number userIdClaim = jwt.getClaim("userId");
            Long sellerId = userIdClaim.longValue();

            List<SalesChartDTO> salesData = orderService.getSellerSales(sellerId, period);
            return ResponseEntity.ok(salesData);
    }

    @PutMapping("/seller/my-orders/{orderId}/status")
    public ResponseEntity<OrderResponseDTO> updateOrderStatus(@PathVariable Long orderId,
        @Valid @RequestBody OrderStatusUpdateRequestDTO requestDTO, @AuthenticationPrincipal Jwt jwt) {
            
        Number userIdClaim = jwt.getClaim("userId");
        Long sellerId = userIdClaim.longValue();
        OrderResponseDTO updateOrder = orderService.updateOrderStatus(orderId, sellerId, requestDTO.getOrderStatus());
        return ResponseEntity.ok(updateOrder);
    }

    @PostMapping("/customer/place-order")
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public ResponseEntity<OrderResponseDTO> placeOrder(@Valid @RequestBody OrderRequestDTO requestDTO, 
        @AuthenticationPrincipal Jwt jwt) {
    
        Number userIdClaim = jwt.getClaim("userId");
        Long customerId = userIdClaim.longValue();

        OrderResponseDTO order = orderService.placeOrder(customerId, requestDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }

    @GetMapping("/customer/my-orders")
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public ResponseEntity<List<OrderResponseDTO>> getCustomerOrders(@AuthenticationPrincipal Jwt jwt) {

        Number userIdClaim = jwt.getClaim("userId");
        Long customerId = userIdClaim.longValue();

        List<OrderResponseDTO> orders = orderService.getCustomerOrders(customerId);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/customer/my-orders/{orderId}")
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public ResponseEntity<OrderResponseDTO> getCustomerOrderDetails(@PathVariable Long orderId,
        @AuthenticationPrincipal Jwt jwt) {

        Number userIdClaim = jwt.getClaim("userId");
        Long customerId = userIdClaim.longValue();
        OrderResponseDTO order = orderService.getCustomerOrderDetails(orderId, customerId);
        return ResponseEntity.ok(order);
    }

    @PostMapping("/customer/{orderId}/dummy-payment/confirm")
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public ResponseEntity<OrderResponseDTO> confirmDummyUpiPayment(@PathVariable Long orderId,
        @AuthenticationPrincipal Jwt jwt) {

        Number userIdClaim = jwt.getClaim("userId");
        Long customerId = userIdClaim.longValue();
        OrderResponseDTO order = orderService.confirmDummyUpiPayment(orderId, customerId);
        return ResponseEntity.ok(order);
    }
}
