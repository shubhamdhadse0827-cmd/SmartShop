package com.smartshop.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.smartshop.dto.OrderItemRequestDTO;
import com.smartshop.dto.OrderRequestDTO;
import com.smartshop.dto.OrderResponseDTO;
import com.smartshop.dto.OrderSummaryDTO;
import com.smartshop.dto.SalesChartDTO;
import com.smartshop.entity.Coupon;
import com.smartshop.entity.Order;
import com.smartshop.entity.OrderItem;
import com.smartshop.entity.Product;
import com.smartshop.entity.User;
import com.smartshop.enums.OrderStatus;
import com.smartshop.enums.PaymentMethod;
import com.smartshop.enums.PaymentStatus;
import com.smartshop.enums.ProductStatus;
import com.smartshop.mapper.OrderMapper;
import com.smartshop.repository.CouponRepository;
import com.smartshop.repository.OrderRepository;
import com.smartshop.repository.ProductRepository;
import com.smartshop.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service 
@RequiredArgsConstructor 
public class OrderService {
    
    private final OrderRepository orderRepository;
    private final OrderMapper orderMapper;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CouponRepository couponRepository;

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public List<OrderResponseDTO> getSellerOrders(Long sellerId) {
        return orderRepository.findBySellerUserId(sellerId).stream()
        .map(orderMapper::mapToOrderDTO).toList();
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public List<OrderResponseDTO> getCustomerOrders(Long customerId) {

        return orderRepository.findByCustomerUserId(customerId).stream()
            .map(orderMapper::mapToOrderDTO).toList();
    }

    @Transactional(readOnly = true)
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public OrderResponseDTO getCustomerOrderDetails(Long orderId, Long customerId) {

        Order order = orderRepository.findByOrderIdAndCustomerUserId(orderId, customerId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Order not found"));

        return orderMapper.mapToOrderDTO(order);
    }

    public Long getTotalOrders(Long sellerId) {
        return orderRepository.countBySellerUserId(sellerId);
    }

    public Long getPendingOrders(Long sellerId) {
        return orderRepository.countBySellerUserIdAndOrderStatus(sellerId, OrderStatus.PENDING);
    }

    public Long getProcessingOrders(Long sellerId) {
        return orderRepository.countBySellerUserIdAndOrderStatus(sellerId, OrderStatus.PROCESSING);
    }

    public Long getShippedOrders(Long sellerId) {
        return orderRepository.countBySellerUserIdAndOrderStatus(sellerId, OrderStatus.SHIPPED);
    }

    public Long getDeliveredOrders(Long sellerId) {
        return orderRepository.countBySellerUserIdAndOrderStatus(sellerId, OrderStatus.DELIVERED);
    }    

    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public OrderSummaryDTO getOrderSummary(Long sellerId) {
        OrderSummaryDTO summary = new OrderSummaryDTO();
        summary.setTotalOrders(getTotalOrders(sellerId));
        summary.setPendingOrders(getPendingOrders(sellerId));
        summary.setProcessingOrders(getProcessingOrders(sellerId));
        summary.setShippedOrders(getShippedOrders(sellerId));
        summary.setDeliveredOrders(getDeliveredOrders(sellerId));
        summary.setCancelledOrders(
            orderRepository.countBySellerUserIdAndOrderStatus(sellerId, OrderStatus.CANCELLED)
        );

        summary.setTotalRevenue(getSellerRevenue(sellerId));
        return summary;
    }

    public BigDecimal getSellerRevenue(Long sellerId) {
        return orderRepository.getSellerRevenue
            (sellerId, PaymentStatus.PAID, OrderStatus.CANCELLED);
    }

    @Transactional
    public OrderResponseDTO placeOrder(Long customerId, OrderRequestDTO requestDTO) {

        // Fetch customer
        User customer = userRepository.findById(customerId).orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));

        Order order = new Order();

        order.setOrderNumber("SS-" + UUID.randomUUID().toString().substring(0, 8));
        order.setCustomer(customer);
        order.setOrderDate(java.time.LocalDateTime.now());
        order.setPaymentMethod(requestDTO.getPaymentMethod());
        order.setPaymentStatus(PaymentStatus.PENDING);
        order.setOrderStatus(OrderStatus.PENDING);
        order.setShippingAddress(requestDTO.getShippingAddress());

        BigDecimal totalAmount = BigDecimal.ZERO;
        Long sellerId = null;

        for (OrderItemRequestDTO itemDTO : requestDTO.getOrderItems()) {

            Product product = productRepository.findById(itemDTO.getProductId()).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));

            // Check seller
            if (sellerId == null) {
                sellerId = product.getSeller().getUserId();
                order.setSeller(product.getSeller());
            } 
            else if (!sellerId.equals(product.getSeller().getUserId())) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "All products must belong to the same seller"
                );
            }

            // Check stock
            if (product.getStatus() != ProductStatus.ACTIVE ||
                product.getStockQuantity() < itemDTO.getQuantity()) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product is unavailable or insufficient stock: "
                    + product.getProductName()
                );
            }

            BigDecimal price = product.getPrice();
            BigDecimal subtotal = price.multiply(BigDecimal.valueOf(itemDTO.getQuantity()));

            OrderItem orderItem = new OrderItem();

            orderItem.setProduct(product);
            orderItem.setProductName(product.getProductName());
            orderItem.setProductImage(product.getImage1Url());
            orderItem.setQuantity(itemDTO.getQuantity());
            orderItem.setPrice(price);
            orderItem.setSubtotal(subtotal);

            order.addOrderItem(orderItem);

            totalAmount = totalAmount.add(subtotal);

            // Reduce stock immediately only for non-UPI payments
            if (requestDTO.getPaymentMethod() != PaymentMethod.UPI) {

                int remainingStock =product.getStockQuantity() - itemDTO.getQuantity();
                product.setStockQuantity(remainingStock);

                if (remainingStock == 0) {
                    product.setStatus(ProductStatus.OUT_OF_STOCK);
                }
            }
        }

        BigDecimal subtotalAmount = totalAmount;
        BigDecimal discountAmount = BigDecimal.ZERO;
        String couponCode = requestDTO.getCouponCode();

        if(couponCode != null && !couponCode.trim().isEmpty()) {
            couponCode = couponCode.trim().toUpperCase();
            Coupon coupon = couponRepository.findByCouponCode(couponCode).orElseThrow(
                () -> new RuntimeException("Invalid coupon code!"));

            LocalDateTime now = LocalDateTime.now();

            // check coupon status
            if(!Boolean.TRUE.equals(coupon.getActive())) {
                throw new RuntimeException("This coupon is inactive!");
            }

            if(now.isBefore(coupon.getStartDate()) || !now.isBefore(coupon.getExpiryDate())) {
                throw new RuntimeException("Coupon is exipred or not yet active!");
            }

            if(!coupon.getSeller().getUserId().equals(sellerId)) {
                throw new RuntimeException("This coupon is not valid for this seller's products!");
            }

            if(subtotalAmount.compareTo(coupon.getMinimumOrderAmount()) <0) {
                throw new RuntimeException("Minimum order amount for this coupon is ₹"
                    +coupon.getMinimumOrderAmount()
                );
            }

            // Calculate discount
            discountAmount = subtotalAmount.multiply(coupon.getDiscountPercentage())
                                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

            // Apply maximum discount limit 
            if(coupon.getMaximumDiscount() != null && discountAmount.compareTo(coupon.getMaximumDiscount()) > 0) {
                discountAmount = coupon.getMaximumDiscount();
            }

            order.setCouponCode(couponCode);
        }

        // Set final amounts
        order.setSubtotalAmount(subtotalAmount);
        order.setDiscountAmount(discountAmount);
        order.setTotalAmount(subtotalAmount.subtract(discountAmount));

        Order savedOrder = orderRepository.save(order);
        return orderMapper.mapToOrderDTO(savedOrder);
    }

    @Transactional
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public OrderResponseDTO confirmDummyUpiPayment(
        Long orderId, Long customerId) {

        // Fetch customer's order
        Order order = orderRepository.findByOrderIdAndCustomerUserId(orderId, customerId).orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

        // Check payment method
        if (order.getPaymentMethod() != PaymentMethod.UPI) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "This order does not use UPI payment"
            );
        }

        // Prevent duplicate confirmation
        if (order.getPaymentStatus() != PaymentStatus.PENDING) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Payment is already processed"
            );
        }

        // Check order status
        if (order.getOrderStatus() != OrderStatus.PENDING) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Order cannot be processed"
            );
        }

        // Verify stock again before reducing it
        for (OrderItem item : order.getOrderItems()) {

            Product product = item.getProduct();

            if (product.getStatus() != ProductStatus.ACTIVE ||
                product.getStockQuantity() < item.getQuantity()) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Insufficient stock for product: "
                    + item.getProductName()
                );
            }
        }

        // Reduce stock after dummy payment confirmation
        for (OrderItem item : order.getOrderItems()) {

            Product product = item.getProduct();

            int remainingStock =
                product.getStockQuantity() - item.getQuantity();

            product.setStockQuantity(remainingStock);

            if (remainingStock == 0) {
                product.setStatus(ProductStatus.OUT_OF_STOCK);
            }
        }

        // Update payment and order status
        order.setPaymentStatus(PaymentStatus.PAID);
        order.setOrderStatus(OrderStatus.PROCESSING);

        Order updatedOrder = orderRepository.save(order);

        return orderMapper.mapToOrderDTO(updatedOrder);
    }

    @Transactional
    @PreAuthorize("hasAuthority('ROLE_SELLER')")
    public OrderResponseDTO updateOrderStatus(  
        Long orderId, Long sellerId, OrderStatus newStatus) {
        Order order = orderRepository.findByOrderIdAndSellerUserId(orderId, sellerId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Order not found or you are not authorized to access this order"
                ));

        // First validate
        validateOrderStatusTransition(
            order.getOrderStatus(), newStatus
        );

        // Then update
        order.setOrderStatus(newStatus);
        Order updatedOrder = orderRepository.save(order);
        return orderMapper.mapToOrderDTO(updatedOrder);
    }

    private void validateOrderStatusTransition(OrderStatus currentStatus, OrderStatus newStatus){
        boolean isValid = switch(currentStatus) {
            case PENDING ->
                newStatus == OrderStatus.PROCESSING || 
                newStatus == OrderStatus.CANCELLED;

            case PROCESSING -> 
                newStatus == OrderStatus.SHIPPED || 
                newStatus == OrderStatus.CANCELLED;
            
            case SHIPPED ->
                newStatus == OrderStatus.DELIVERED;
            
            case DELIVERED, CANCELLED -> false;   
        };

        if (!isValid) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid order status transition: "
                + currentStatus + " to " + newStatus
            );
        }
    }

    public List<SalesChartDTO> getSellerSales(Long sellerId, String period) {
        LocalDate today = LocalDate.now();

        LocalDate startDate;
        LocalDate endDate = today;

        String selectedPeriod = period.toLowerCase();

        // Date range according to selected period
        switch (selectedPeriod) {
            case "week":
                startDate = today.minusDays(6);
                break;
            
            case "month":
                startDate = today.withDayOfMonth(1);
                break;

            case "year":
                startDate = today.minusMonths(11).withDayOfMonth(1);
                break;

            default: 
                throw new IllegalArgumentException("Invalid sales period");
        }

        // Fetch seller's paid non-cancelled orders
        List<Order> orders = orderRepository.findBySellerUserIdAndPaymentStatusAndOrderStatusNotAndOrderDateBetween(
            sellerId, PaymentStatus.PAID, OrderStatus.CANCELLED, 
            startDate.atStartOfDay(), endDate.atTime(23, 59, 59));

        Map<String, BigDecimal> revenueMap = new LinkedHashMap<>();

        if(selectedPeriod.equals("week")) {

            for(int i=0; i<7; i++) {
                LocalDate date = startDate.plusDays(i);

                revenueMap.put(date.format(DateTimeFormatter.ofPattern("EEE")), BigDecimal.ZERO);
            }
        } else if(selectedPeriod.equals("month")) {

            for(int i =1; i<= today.getDayOfMonth(); i++) {
                revenueMap.put(String.valueOf(i), BigDecimal.ZERO);
            }
        } else {
            YearMonth startMonth = YearMonth.from(startDate);
            YearMonth currentMonth = YearMonth.from(today);
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM yy");

            while (!startMonth.isAfter(currentMonth)) {
                revenueMap.put(startMonth.format(formatter), BigDecimal.ZERO);
                startMonth = startMonth.plusMonths(1);
            }
        }

        // Calculate revenue for each order
        for (Order order : orders) {
            LocalDate orderDate = order.getOrderDate().toLocalDate();
            String label;

            if (selectedPeriod.equals("week")) {
                label = orderDate.format(DateTimeFormatter.ofPattern("EEE"));
            } else if (selectedPeriod.equals("month")) {
                label = String.valueOf(orderDate.getDayOfMonth());
            } else {
                label = YearMonth.from(orderDate).format(DateTimeFormatter.ofPattern("MMM yy"));
            }

            revenueMap.put(label, revenueMap.get(label).add(order.getTotalAmount()));
        }

        // Convert map into DTO list
        List<SalesChartDTO> salesData = new ArrayList<>();

        revenueMap.forEach((label, revenue) -> {
            salesData.add(new SalesChartDTO(label, selectedPeriod));
        });

        return salesData;   
    }
}
