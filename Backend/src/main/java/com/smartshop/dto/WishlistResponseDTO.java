package com.smartshop.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class WishlistResponseDTO {
    
    private Long wishlistId;
    private Long productId;
    private String productName;
    private String description;
    private BigDecimal price;
    private String category;
    private String image1Url;
    private Integer stockQuantity;
    private String status;
    private Long sellerId;
    private LocalDateTime addedAt;
}
