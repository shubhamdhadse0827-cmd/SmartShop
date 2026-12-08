package com.smartshop.dto;
import com.smartshop.enums.RoleName;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter 
@Setter 
public class SignupRequestDTO {
    
    @NotBlank(message = "Name is required")
    @Size(min = 2, max = 25, message = "Name must be between 2 and 25 characters")
    private String name;

    @NotBlank(message = "Email is required")
	@Email(message = "Please enter a valid email")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    @Pattern (
	    regexp = "^(?=.*[0-9])(?=.*[@#$%^&+=!]).*$",
	    message = "Password should include at least one number and one special character"
	)
    private String password;
    
    @NotBlank(message = "Phone number is required")
    @Pattern(
        regexp = "^[6-9]\\d{9}$",
        message = "Enter a valid 10-digit Indian mobile number"
    )
    private String phone;

    @Pattern(
        regexp = "^https?://.+$",
        message = "Please provide a valid image URL"
    )
    @Size(max = 2048)
    private String imageUrl;

    @NotNull(message = "Account type is required")
    private RoleName role;
    }
