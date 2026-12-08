package com.smartshop.config;
import java.io.IOException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import com.smartshop.entity.CustomeUserDetails;
import com.smartshop.entity.User;
import com.smartshop.service.AuthService;
import com.smartshop.service.JwtService;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component 
public class GoogleAuthSuccessHandler implements AuthenticationSuccessHandler {

    private AuthService authService;
    private JwtService jwtService;

    public GoogleAuthSuccessHandler(AuthService authService, JwtService jwtService) {
        this.authService = authService;
        this.jwtService = jwtService;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {
       
            OidcUser oidcUser = (OidcUser) authentication.getPrincipal();
            User user = authService.findByProviderAndSubject("google", oidcUser.getSubject())
                        .orElseThrow(() -> new IllegalStateException("Google user not found"));
            
            UserDetails userDetails = new CustomeUserDetails(user);

            Authentication smartShopAuth = new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());  
            String token = jwtService.generateToken(smartShopAuth);

            response.sendRedirect("http://localhost:5173/oauth2/callback#access_token=" + token);
    }    
}
