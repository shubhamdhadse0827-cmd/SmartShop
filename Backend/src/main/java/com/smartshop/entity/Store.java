package com.smartshop.entity;

import java.time.LocalDateTime;
import com.smartshop.enums.StoreStatus;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 

@Entity 
public class Store {
    
    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long storeId;
    private String name;
    private String email;
    private String phone;
    private String description;
    private String bannerUrl;
    private String tagline;

    @Enumerated(EnumType.STRING)
    private StoreStatus status = StoreStatus.ACTIVE;

    @OneToOne
    @JoinColumn(name = "seller_id", unique = true, nullable = false)
    private User seller;

    private Boolean acceptingOrders = true;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist 
    public void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate 
    public void onUpdate() {
       this.updatedAt = LocalDateTime.now();
    } 
}
