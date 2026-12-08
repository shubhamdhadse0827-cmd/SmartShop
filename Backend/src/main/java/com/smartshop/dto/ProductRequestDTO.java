package com.smartshop.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Getter;
import lombok.Setter;

@Getter 
@Setter 
public class ProductRequestDTO {
    
    @NotBlank(message = "Product name is required")
    private String productName;
   
    private String description;

    @NotNull  (message = "Price is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Price must be greater than 0")
    private BigDecimal price;
    
    @NotBlank(message = "Category is required")
    private String category;

    private String image1Url;
    private String image2Url;
    private String image3Url;
    @NotNull(message = "Stock quantity is required")
    @PositiveOrZero(message = "Stock quantity must be a positive integer")
    private Integer stockQuantity;

    @AssertTrue(message = "Description cannot exceed 50 words")
    public boolean isDescriptionValid() {
        if (description == null || description.isBlank()) {
            return true;
        }
        return description.trim().split("\\s+").length <= 50;
    }

    @AssertTrue(message = "At least one image is required")
    public boolean isImageValid() {
        return (image1Url != null && !image1Url.isBlank())
            || (image2Url != null && !image2Url.isBlank())
            || (image3Url != null && !image3Url.isBlank());
    }
}
