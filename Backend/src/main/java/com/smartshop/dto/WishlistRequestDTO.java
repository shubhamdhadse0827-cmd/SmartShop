package com.smartshop.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class WishlistRequestDTO {
    
    @NotNull (message = "Product ID is required")
    private Long productId;
}
