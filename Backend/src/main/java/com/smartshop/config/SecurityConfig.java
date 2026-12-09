package com.smartshop.config;
import java.util.Base64;
import java.util.List;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.smartshop.service.CustomOidcUserService;
import com.smartshop.service.CustomUserDetailsService;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity 
public class SecurityConfig {
    
    @Bean 
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean 
    public DaoAuthenticationProvider authenticationProvider(CustomUserDetailsService userDetailsService,
        PasswordEncoder passwordEncoder) {

            DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
            provider.setPasswordEncoder(passwordEncoder);

            return provider;
    }

    @Bean 
    public SecurityFilterChain securityFilterChain(HttpSecurity httpSecurity, 
        DaoAuthenticationProvider provider, JwtAuthenticationConverter jwtAuthenticationConverter,
        CustomOidcUserService customOidcUserService, GoogleAuthSuccessHandler googleAuthSuccessHandler) throws Exception {
        
        httpSecurity
        	.cors(cors -> cors.configurationSource(corsConfigurationSource()))
        	.csrf(csrf -> csrf.disable())
        .authenticationProvider(provider)

        .authorizeHttpRequests(auth -> auth

            .requestMatchers(
    "/api/auth/signup",
                "/api/auth/login",
                "/api/role",
                "/api/auth/",
                "/api/images/upload"
            ).permitAll()

            // Seller's own products - first
            .requestMatchers(HttpMethod.GET, "/api/products/my-products")
            .hasRole("SELLER")

            .requestMatchers(HttpMethod.GET, "/api/products/my-products/count")
            .hasRole("SELLER")

            // Seller Store APIs
            .requestMatchers("/api/store/**")
            .hasRole("SELLER")
            
            .requestMatchers(HttpMethod.POST, "/api/products/with-images")
            .hasRole("SELLER")

            // Public product APIs
            .requestMatchers(HttpMethod.GET, "/api/products", "/api/products/**")
            .permitAll()

            // Seller product creation
            .requestMatchers(HttpMethod.POST, "/api/products")
            .hasRole("SELLER")

            // Seller/Admin product update and delete
            .requestMatchers(HttpMethod.PUT, "/api/products/**")
            .hasAnyRole("SELLER", "ADMIN")

            .requestMatchers(HttpMethod.DELETE, "/api/products/**")
            .hasAnyRole("SELLER", "ADMIN")

            // Seller Order APIs
            .requestMatchers("/api/orders/seller/**")
            .hasRole("SELLER")

            // Customer Order APIs
            .requestMatchers("/api/orders/customer/**")
            .hasRole("CUSTOMER")

            // Product Offer APIs

            // Customer - View active offers
            .requestMatchers(HttpMethod.GET, "/api/product-offers/active",
                "/api/product-offers/product/**").permitAll()

            // Seller - View own offers
            .requestMatchers(HttpMethod.GET, "/api/product-offers/my-offers")
            .hasRole("SELLER")

            // Seller - Create or update offers
            .requestMatchers(HttpMethod.POST, "/api/product-offers")
            .hasRole("SELLER")

            // Seller - Delete offers
            .requestMatchers(HttpMethod.DELETE, "/api/product-offers/**")
            .hasRole("SELLER")

            // Customer Reviews APIs

            // Anyone can view customer reviews
            .requestMatchers(HttpMethod.GET, "/api/reviews")
            .permitAll()

            // Only logged-in customers can submit or update reviews
            .requestMatchers(HttpMethod.POST, "/api/reviews")
            .hasRole("CUSTOMER")

            .requestMatchers(HttpMethod.GET, "/api/auth/captcha").permitAll()
            .requestMatchers(HttpMethod.POST, "/api/auth/forgot-password").permitAll()

            .anyRequest().authenticated()
        )

        .sessionManagement(session -> session.sessionCreationPolicy(
            SessionCreationPolicy.IF_REQUIRED))
        
        .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> 
            jwt.jwtAuthenticationConverter(jwtAuthenticationConverter)))

        .oauth2Login(oauth -> oauth
    .userInfoEndpoint(userInfo ->
        userInfo.oidcUserService(customOidcUserService)
    )
    .successHandler(googleAuthSuccessHandler)
);

        return httpSecurity.build();
    }
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
            List.of(
                "http://localhost:5173",
                "https://smart-shop-kappa-two.vercel.app"
            )
        );

        configuration.setAllowedMethods(
            List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(
            List.of("*")
        );

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean 
    public SecretKey jwtSecretKey(@Value("${jwt.secret}") String secret) {
        byte[] decodedKey = Base64.getDecoder().decode(secret);

        return new SecretKeySpec(decodedKey, "HmacSHA256");
    }

    @Bean 
    public AuthenticationManager authenticationManager(
        DaoAuthenticationProvider authenticationProvider){

            return new ProviderManager(authenticationProvider);
    }

    @Bean 
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtGrantedAuthoritiesConverter authoritiesConverter = new JwtGrantedAuthoritiesConverter();
        authoritiesConverter.setAuthoritiesClaimName("authorities");
        authoritiesConverter.setAuthorityPrefix("");

        JwtAuthenticationConverter authenticationConverter = new JwtAuthenticationConverter();
        authenticationConverter.setJwtGrantedAuthoritiesConverter(authoritiesConverter);
        return authenticationConverter;
    }

    @Bean 
    public JwtEncoder jwtEncoder(SecretKey secretKey) {
        return NimbusJwtEncoder.withSecretKey(secretKey)
            .algorithm(MacAlgorithm.HS256).build();
    }

    @Bean 
    public JwtDecoder jwtDecoder(SecretKey secretKey, 
    	@Value("${jwt.issuer}") String issuer) {
    	
    	NimbusJwtDecoder decoder = NimbusJwtDecoder.withSecretKey(secretKey)
    	.macAlgorithm(MacAlgorithm.HS256).build();
    	
    	decoder.setJwtValidator(JwtValidators.createDefaultWithIssuer(issuer));
    	return decoder;
    }
}
