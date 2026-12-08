package com.smartshop.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class StoreRequestDTO {
    
    private String name;
    private String email;
    private String phone;
    private String description;
    private String bannerUrl;
    private String tagline;
}
