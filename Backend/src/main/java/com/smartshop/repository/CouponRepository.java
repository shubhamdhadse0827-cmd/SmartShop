package com.smartshop.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smartshop.entity.Coupon;

@Repository 
public interface CouponRepository extends JpaRepository<Coupon, Long>{
    
    boolean existsByCouponCode(String couponCode);
    
    Optional<Coupon> findByCouponCode(String couponCode);

    List<Coupon> findBySeller_UserId(Long sellerId);

    List<Coupon> findBySeller_UserIdAndActiveTrue(Long sellerId);

    List<Coupon> findByActiveTrue();
}
