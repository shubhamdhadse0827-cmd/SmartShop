package com.smartshop.dto;
import com.smartshop.enums.OrderStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class OrderStatusUpdateRequestDTO {
    @NotNull(message = "Order status is required")
    private OrderStatus orderStatus;
}
