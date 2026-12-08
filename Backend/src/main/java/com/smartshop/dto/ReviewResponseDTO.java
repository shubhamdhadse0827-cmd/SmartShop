package com.smartshop.dto;

import java.time.LocalDateTime;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class ReviewResponseDTO {

    private Long reviewId;
    private String customerName;
    private String imageUrl;
    private Integer rating;
    private String review;
    private LocalDateTime createdAt;
}
