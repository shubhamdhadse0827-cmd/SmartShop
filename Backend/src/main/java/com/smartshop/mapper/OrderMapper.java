package com.smartshop.mapper;

import org.springframework.stereotype.Component;

import com.smartshop.dto.OrderItemResponseDTO;
import com.smartshop.dto.OrderResponseDTO;
import com.smartshop.entity.Order;
import com.smartshop.entity.OrderItem;

@Component 
public class OrderMapper {
    
    // public Order mapToOrderEntity(OrderResponseDTO orderRespDTO) {
    //     Order order = new Order();
    //     return order;
    // }

    public OrderResponseDTO mapToOrderDTO(Order order) {
        OrderResponseDTO responseDTO = new OrderResponseDTO();
        responseDTO.setOrderId(order.getOrderId());
        responseDTO.setOrderNumber(order.getOrderNumber());
        responseDTO.setCustomerName(order.getCustomer().getName());
        responseDTO.setCustomerEmail(order.getCustomer().getEmail());
        responseDTO.setCustomerPhone(order.getCustomer().getPhone());
        responseDTO.setOrderDate(order.getOrderDate());
        responseDTO.setTotalAmount(order.getTotalAmount());
        responseDTO.setPaymentMethod(order.getPaymentMethod());
        responseDTO.setPaymentStatus(order.getPaymentStatus());
        responseDTO.setOrderStatus(order.getOrderStatus());
        responseDTO.setShippingAddress(order.getShippingAddress());
        responseDTO.setOrderItems(order.getOrderItems().stream()
        .map(this::mapToOrderItemDTO).toList());        
        return responseDTO;
    }

     // OrderItem Entity to OrderItemResponseDTO
    public OrderItemResponseDTO mapToOrderItemDTO(OrderItem item) {

        OrderItemResponseDTO dto = new OrderItemResponseDTO();

        dto.setOrderItemId(item.getOrderItemId());
        dto.setProductId(item.getProduct().getProductId());
        dto.setProductName(item.getProductName());
        dto.setProductImage(item.getProductImage());
        dto.setQuantity(item.getQuantity());
        dto.setPrice(item.getPrice());
        dto.setSubtotal(item.getSubtotal());

        return dto;
    }
}
