package com.smartshop.dto;
import java.time.LocalDateTime;
import java.util.Set;
import com.smartshop.entity.Role;
import com.smartshop.enums.UserStatus;
import lombok.Getter;
import lombok.Setter;

@Getter 
@Setter 
public class UserResponseDTO {
    
    private Long userId;
    private String name;
    private String email;
    private String phone;
    private String imageUrl;
    private Set<Role> roles;
    private UserStatus status;
    private LocalDateTime createdAt;
    private String message;
    private String recoveryCode;
}
