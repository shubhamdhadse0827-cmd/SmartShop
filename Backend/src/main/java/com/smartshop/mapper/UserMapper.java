package com.smartshop.mapper;
import org.springframework.stereotype.Component;
import com.smartshop.dto.SignupRequestDTO;
import com.smartshop.dto.UserResponseDTO;
import com.smartshop.entity.User;

@Component 
public class UserMapper {

    public User mapToEntity(SignupRequestDTO signupReqDTO) {
        User user = new User();
        user.setName(signupReqDTO.getName());
        user.setEmail(signupReqDTO.getEmail());
        user.setPhone(signupReqDTO.getPhone());
        user.setImageUrl(signupReqDTO.getImageUrl());
        return user;
    }

    public UserResponseDTO mapToDto(User user) {
        UserResponseDTO userRespDto = new UserResponseDTO();
        userRespDto.setUserId(user.getUserId());
        userRespDto.setName(user.getName());
        userRespDto.setEmail(user.getEmail());
        userRespDto.setPhone(user.getPhone());
        userRespDto.setImageUrl(user.getImageUrl());
        userRespDto.setRoles(user.getRoles());
        userRespDto.setStatus(user.getStatus());
        userRespDto.setCreatedAt(user.getCreatedAt());
        userRespDto.setMessage("User Added Successfully...");
        return userRespDto;
    }
}