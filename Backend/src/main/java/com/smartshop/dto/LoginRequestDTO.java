package com.smartshop.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter 
@Setter 
public class LoginRequestDTO {
    
    @NotBlank(message = "Email is required")
	@Email(message = "Please enter a valid email")
    private String email;

    @NotBlank(message = "Password is required")
    @Size (min = 6, message = "Password must be at least 6 characters")
    @Pattern (
	    regexp = "^(?=.*[0-9])(?=.*[@#$%^&+=!]).*$",
	    message = "Password should include at least one number and one special character"
	)    
    private String password;
}
