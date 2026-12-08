package com.smartshop.mapper;

import org.springframework.stereotype.Component;

import com.smartshop.dto.StoreRequestDTO;
import com.smartshop.dto.StoreResponseDTO;
import com.smartshop.entity.Store;

@Component 
public class StoreMapper {
    
    public Store MapToStoreEntity(StoreRequestDTO storeReqDTO) {

        Store store = new Store();
        store.setName(storeReqDTO.getName());
        store.setEmail(storeReqDTO.getEmail());
        store.setPhone(storeReqDTO.getPhone());
        store.setDescription(storeReqDTO.getDescription());
        store.setBannerUrl(storeReqDTO.getBannerUrl());
        store.setTagline(storeReqDTO.getTagline());

        return store;
    }

    public StoreResponseDTO MapToStoreDTO(Store store) {

        StoreResponseDTO responseDTO = new StoreResponseDTO();
        
        responseDTO.setStoreId(store.getStoreId());
        responseDTO.setName(store.getName());
        responseDTO.setEmail(store.getEmail());
        responseDTO.setPhone(store.getPhone());
        responseDTO.setDescription(store.getDescription());
        responseDTO.setBannerUrl(store.getBannerUrl());
        responseDTO.setTagline(store.getTagline());
        responseDTO.setStatus(store.getStatus());
        responseDTO.setAcceptingOrders(store.getAcceptingOrders());
        responseDTO.setSellerId(store.getSeller().getUserId());
        responseDTO.setCreatedAt(store.getCreatedAt());
        responseDTO.setUpdatedAt(store.getUpdatedAt());

        return responseDTO;
    }
}
