package com.smartshop.service;


import org.springframework.stereotype.Service;

import com.smartshop.dto.StoreRequestDTO;
import com.smartshop.dto.StoreResponseDTO;
import com.smartshop.entity.Store;
import com.smartshop.entity.User;
import com.smartshop.enums.StoreStatus;
import com.smartshop.mapper.StoreMapper;
import com.smartshop.repository.StoreRepository;
import com.smartshop.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service 
@RequiredArgsConstructor 
public class StoreService {
    
    private final StoreRepository storeRepository;
    private final StoreMapper storeMapper;
    private final UserRepository userRepository;

    public StoreResponseDTO saveStore(StoreRequestDTO storeReqDTO, Long sellerId) {

        User seller = userRepository.findById(sellerId).orElseThrow(
            () -> new RuntimeException("User not found."));

        Store store = storeRepository.findBySellerUserId(sellerId).orElse(null);

        if(store == null) {
            store = storeMapper.MapToStoreEntity(storeReqDTO);
            store.setSeller(seller);
        }
        else {
            updateStoreInfoFromDTO(storeReqDTO, store);
        }
        storeRepository.save(store);
        return storeMapper.MapToStoreDTO(store);
    }

    private void updateStoreInfoFromDTO(StoreRequestDTO storeReqDTO, Store store) {

        store.setName(storeReqDTO.getName());
        store.setEmail(storeReqDTO.getEmail());
        store.setPhone(storeReqDTO.getPhone());
        store.setDescription(storeReqDTO.getDescription());
        store.setBannerUrl(storeReqDTO.getBannerUrl());
        store.setTagline(storeReqDTO.getTagline());
    } 

    public StoreResponseDTO getStoreInfo(Long sellerId) {

        Store store = storeRepository.findBySellerUserId(sellerId)
            .orElseThrow(() -> new RuntimeException("Store not found"));

        return storeMapper.MapToStoreDTO(store);
    }

    public StoreResponseDTO updateStoreStatus(Long sellerId, StoreStatus storeStatus) {

        Store store = storeRepository.findBySellerUserId(sellerId)
            .orElseThrow(() -> new RuntimeException("Store not found"));

        store.setStatus(storeStatus);
        storeRepository.save(store);
        return storeMapper.MapToStoreDTO(store);
    }

    public StoreResponseDTO updateAcceptingOrders(Long sellerId, Boolean acceptingOrders) {

        Store store = storeRepository.findBySellerUserId(sellerId)
            .orElseThrow(() -> new RuntimeException("Store not found"));
        
        store.setAcceptingOrders(acceptingOrders);
        storeRepository.save(store);
        return storeMapper.MapToStoreDTO(store);
    }
}
