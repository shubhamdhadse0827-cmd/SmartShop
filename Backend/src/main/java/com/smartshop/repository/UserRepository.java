package com.smartshop.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smartshop.entity.User;

@Repository 
public interface UserRepository extends JpaRepository<User, Long> {

    public boolean existsByEmail(String email);

    public boolean existsByEmailAndUserIdNot(String email, Long userId);

    @EntityGraph(attributePaths = "roles")
    public Optional<User> findByEmail(String email);
    
    @EntityGraph(attributePaths = "roles")
    public Optional<User> findByProviderAndProviderSubject(String provider, String providerSubject);
}
