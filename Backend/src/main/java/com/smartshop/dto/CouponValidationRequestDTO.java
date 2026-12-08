package com.smartshop.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class CouponValidationRequestDTO {
    
    @NotBlank(message = "Coupon code is required")
    @Size(max = 30, message = "Coupon code cannot exceed 30 characters")
    private String couponCode;

    @NotEmpty(message = "Cart must contain at least one item")
    @Valid
    private List<OrderItemRequestDTO> orderItems;
}
