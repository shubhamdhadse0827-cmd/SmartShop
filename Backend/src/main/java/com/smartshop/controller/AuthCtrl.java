package com.smartshop.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartshop.dto.ChangePasswordRequestDTO;
import com.smartshop.dto.ForgotPasswordRequestDTO;
import com.smartshop.dto.LoginRequestDTO;
import com.smartshop.dto.LoginResponseDTO;
import com.smartshop.dto.SignupRequestDTO;
import com.smartshop.dto.UpdateProfileRequestDTO;
import com.smartshop.dto.UserResponseDTO;
import com.smartshop.entity.User;
import com.smartshop.service.AuthService;
import com.smartshop.service.CaptchaService;
import com.smartshop.service.JwtService;

import jakarta.validation.Valid;


@RestController 
@RequestMapping("/api/auth")
public class AuthCtrl {

    @Autowired 
    private AuthService authService;

    @Autowired 
    private CaptchaService captchaService;

    @Autowired 
    private AuthenticationManager authenticationManager;

    @Autowired 
    public JwtService jwtService;
    
    @PostMapping("/signup")
    public ResponseEntity<UserResponseDTO> signup(@Valid @RequestBody SignupRequestDTO signupRequestDTO ) {
       UserResponseDTO responseDTO =  authService.signup(signupRequestDTO);
       return ResponseEntity.status(HttpStatus.CREATED).body(responseDTO);
    }   

    @GetMapping("/captcha")
    public ResponseEntity<?> generateCaptcha() throws Exception {
        Map<String, String> captcha = captchaService.generateCaptcha();
        return ResponseEntity.ok(captcha);
    }

    @PostMapping("/generate-recovery-code")
    public ResponseEntity<?> generateRecoveryCode(@AuthenticationPrincipal Jwt jwt) {

        Long userId = jwt.getClaim("userId");
        String recoveryCode = authService.generateRecoveryCode(userId);
        return ResponseEntity.ok( Map.of(
                "message", "Recovery code generated successfully. Save it safely.",
                "recoveryCode", recoveryCode
            )
        );
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@Valid @RequestBody ForgotPasswordRequestDTO requestDTO) {

        authService.forgotPassword(requestDTO);
        return ResponseEntity.ok(
            Map.of("message", "Password updated successfully."));
    }

    @PostMapping("/login")
    public LoginResponseDTO login(@Valid @RequestBody LoginRequestDTO loginRequestDTO) {
        Authentication authenticationRequest = UsernamePasswordAuthenticationToken.unauthenticated(
            loginRequestDTO.getEmail(), loginRequestDTO.getPassword());
            
        Authentication authentication = authenticationManager.authenticate(authenticationRequest);
        
        String token = jwtService.generateToken(authentication);
        return new LoginResponseDTO(token);
    }

    @GetMapping("/")
    public String home() {
        return """
					Public Home	
					
					Login Using : localhost:8080/oauth2/authorization/google
				""";
    }

    // @GetMapping("/profile")
    // public Map<String, Object> profile(@AuthenticationPrincipal OidcUser oidcUser) {

    //     User user = authService.findByProviderAndSubject("google", oidcUser.getSubject()) 
    //                 .orElseThrow();

    //     Map<String, Object> response = new HashMap<>();
    //     response.put("internalUserId", user.getUserId());
    //     response.put("provider", user.getProvider());
    //     response.put("subject", oidcUser.getSubject());
    //     response.put("name", oidcUser.getClaimAsString("name"));
    //     response.put("email", oidcUser.getClaimAsString("email"));

    //     return response;
    // }

    @GetMapping("/profile")
    public ResponseEntity<?> profile(@AuthenticationPrincipal Jwt jwt) {

        Long userId = jwt.getClaim("userId");
        User user = authService.findByUserId(userId).orElseThrow();

        Map<String, Object> response = new HashMap<>();

        response.put("userId", user.getUserId());
        response.put("name", user.getName());
        response.put("email", user.getEmail());
        response.put("phone", user.getPhone());
        response.put("imageUrl", user.getImageUrl());
        response.put("status", user.getStatus());
        response.put("createdAt", user.getCreatedAt());

        return ResponseEntity.ok(response);
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@AuthenticationPrincipal Jwt jwt, 
        @Valid @RequestBody UpdateProfileRequestDTO updateProfileReqDTO) {

            Long userId = jwt.getClaim("userId");

            User updatedUser = authService.updateProfile(userId, updateProfileReqDTO);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Profile updated successfully.");
            response.put("userId", updatedUser.getUserId());
            response.put("name", updatedUser.getName());
            response.put("email", updatedUser.getEmail());
            response.put("phone", updatedUser.getPhone());
            response.put("imageUrl", updatedUser.getImageUrl());

            return ResponseEntity.ok(response);
    }

    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(@Valid @RequestBody ChangePasswordRequestDTO changePasswordReqDTO,
        @AuthenticationPrincipal Jwt jwt) {
    
        Long userId = jwt.getClaim("userId");
        authService.changePassword(userId, changePasswordReqDTO);

        return ResponseEntity.ok(
            Map.of("message", "Password changed successfully."));

    }

    @GetMapping("/token")
	public CsrfToken getCsrfToken(CsrfToken csrfToken) {
		return csrfToken;
	}
}
