package com.smartshop.service;

import java.security.SecureRandom;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;

import com.smartshop.dto.ChangePasswordRequestDTO;
import com.smartshop.dto.ForgotPasswordRequestDTO;
import com.smartshop.dto.LoginRequestDTO;
import com.smartshop.dto.SignupRequestDTO;
import com.smartshop.dto.UpdateProfileRequestDTO;
import com.smartshop.dto.UserResponseDTO;
import com.smartshop.entity.Role;
import com.smartshop.entity.User;
import com.smartshop.enums.UserStatus;
import com.smartshop.exception.DuplicateResourceEx;
import com.smartshop.exception.ResourceNotFoundEx;
import com.smartshop.mapper.UserMapper;
import com.smartshop.repository.RoleRepository;
import com.smartshop.repository.UserRepository;

@Service 
public class AuthService {

    private static final String RECOVERY_CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private final SecureRandom secureRandom = new SecureRandom();

    @Autowired 
    private UserMapper userMapper;

    @Autowired 
    private UserRepository userRepository;

    @Autowired 
    private RoleRepository roleRepository;

    @Autowired 
    private PasswordEncoder passwordEncoder;

    @Autowired
    private CaptchaService captchaService;
    
    public UserResponseDTO signup(SignupRequestDTO signupRequestDTO) {
        User user = userMapper.mapToEntity(signupRequestDTO);
        user.setEmail(user.getEmail().trim().toLowerCase());
    
        if(emailExists(user)) {
            throw new DuplicateResourceEx("User with email " + user.getEmail() + " already exists.");
        }

        // Encode Password
        String encodedPassword = passwordEncoder.encode(signupRequestDTO.getPassword());
        user.setPassword(encodedPassword);
        user.setStatus(UserStatus.ACTIVE);
        user.setProvider("LOCAL");

        // Assign Selected Role
        Role role = roleRepository.findByRoleName(signupRequestDTO.getRole().name())
        .orElseThrow(() -> new ResourceNotFoundEx("Selected role not found"));
        user.getRoles().add(role);

        // Generate 16-character Recovery Code
        StringBuilder recoveryCode = new StringBuilder();

        for(int i=0; i<16; i++) {
            int index = secureRandom.nextInt(RECOVERY_CHARACTERS.length());
            recoveryCode.append(RECOVERY_CHARACTERS.charAt(index));        
        }
        String generatedCode = recoveryCode.toString();

        // Store BCrypt encoded recovery code
        user.setRecoveryCodeHash(passwordEncoder.encode(generatedCode));
        
        //Save User
        User savedUser = userRepository.save(user);;
        
        // Prepare Response
        UserResponseDTO responseDTO = userMapper.mapToDto(savedUser);
        
        // Send Original Recovery Code Only Once
        responseDTO.setRecoveryCode(generatedCode); // Set the original recovery code in the response

        return responseDTO;
    }

    public UserResponseDTO login(LoginRequestDTO loginRequestDTO) {

        User user = userRepository.findByEmail(
                        loginRequestDTO.getEmail().trim().toLowerCase()
                    )
                    .orElseThrow(
                        () -> new ResourceNotFoundEx("Invalid email or password")
                    );
        
        if(!passwordEncoder.matches(loginRequestDTO.getPassword(), user.getPassword())) {
            throw new ResourceNotFoundEx("Invalid email or password");
        }

        return userMapper.mapToDto(user);
    }

    public User registerOrUpdate(String provider, OidcUser oidcUser) {
        String providerSubject = oidcUser.getSubject();
        String name = oidcUser.getClaimAsString("name");
        String email = oidcUser.getClaimAsString("email");
        String imageUrl = oidcUser.getClaimAsString("picture");
        Optional<User> existingUser = userRepository.findByProviderAndProviderSubject(
                                            provider, providerSubject);
        
        if(existingUser.isPresent()) {
            User user = existingUser.get();
            user.setName(name);
            user.setEmail(email);
            user.setImageUrl(imageUrl);

            return userRepository.save(user);
        }

        User newUser = new User();
        newUser.setName(name);
        newUser.setEmail(email);
        newUser.setPassword(null);
        newUser.setImageUrl(imageUrl);
        newUser.setProvider(provider);
        newUser.setProviderSubject(providerSubject);
        newUser.setStatus(UserStatus.ACTIVE);

        Role role = roleRepository.findByRoleName("ROLE_CUSTOMER").orElseThrow(
                        () -> new ResourceNotFoundEx("Default role not found"));

        newUser.getRoles().add(role);

        return userRepository.save(newUser);
    }

    public Optional<User> findByProviderAndSubject(String provider, String subject) {
    	
    	return userRepository.findByProviderAndProviderSubject(provider, subject);
    }

    public Optional<User> findByUserId(Long userId) {
        return userRepository.findById(userId);
    }

    private boolean emailExists(User user) {
        return userRepository.existsByEmail(user.getEmail());
    }

    public User updateProfile(Long userId, UpdateProfileRequestDTO updateProfileReqDTO) {

        User user = userRepository.findById(userId).orElseThrow(
            () -> new RuntimeException("User not found."));
        
        String email = updateProfileReqDTO.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmailAndUserIdNot(email, userId)) {
            throw new DuplicateResourceEx("Email is already registered.");
        }

        user.setName(updateProfileReqDTO.getName().trim());
        user.setEmail(email);
        user.setPhone(updateProfileReqDTO.getPhone().trim());
        user.setImageUrl(updateProfileReqDTO.getImageUrl());

        return userRepository.save(user);
    }

    public void changePassword(Long userId, ChangePasswordRequestDTO changePasswordReqDTO) {

        User user = userRepository.findById(userId).orElseThrow(
            () -> new RuntimeException("User not found"));

        // verify current password
        if(!passwordEncoder.matches(changePasswordReqDTO .getCurrentPassword(), user.getPassword())) {
            throw new RuntimeException("Current password is incorrect.");
        }

        // Encode new password
        String encodedPassword = passwordEncoder.encode(changePasswordReqDTO.getNewPassword());
        user.setPassword(encodedPassword);
        userRepository.save(user);
    }

    public void forgotPassword(ForgotPasswordRequestDTO forgetreqDTO) {

        // Step 1: Check password confirmation
        if (!forgetreqDTO.getNewPassword().equals(
                forgetreqDTO.getConfirmPassword())) {

            throw new RuntimeException(
                "New password and confirm password do not match."
            );
        }

        // Step 2: Find user by email
        String email = forgetreqDTO.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new ResourceNotFoundEx("Email does not exist.")
                );

        // Step 3: Verify Recovery Code
        if (user.getRecoveryCodeHash() == null ||
                !passwordEncoder.matches(
                    forgetreqDTO.getRecoveryCode().trim(),
                    user.getRecoveryCodeHash())) {

            throw new RuntimeException("Invalid recovery code.");
        }

        // Step 4: Validate CAPTCHA
        if (!captchaService.validateCaptcha(
                forgetreqDTO.getCaptchaId(),
                forgetreqDTO.getCaptchaCode())) {

            throw new RuntimeException(
                "Invalid or expired CAPTCHA. Please generate a new CAPTCHA."
            );
        }

        // Step 5: Encode new password
        String encodedPassword = passwordEncoder.encode(forgetreqDTO.getNewPassword());

        // Step 6: Update password
        user.setPassword(encodedPassword);

        // Step 7: Invalidate Recovery Code
        user.setRecoveryCodeHash(null);
        userRepository.save(user);
    }

    public String generateRecoveryCode(Long userId) {

        // Find logged-in user
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundEx("User not found."));

        // Generate 16-character recovery code
        StringBuilder recoveryCode = new StringBuilder();

        for (int i = 0; i < 16; i++) {

            int index = secureRandom.nextInt(RECOVERY_CHARACTERS.length());

            recoveryCode.append(RECOVERY_CHARACTERS.charAt(index));
        }

        String generatedCode = recoveryCode.toString();

        // Store BCrypt encoded recovery code
        user.setRecoveryCodeHash(passwordEncoder.encode(generatedCode));

        userRepository.save(user);

        // Return original code only once
        return generatedCode;
    }
}

