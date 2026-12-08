package com.smartshop.mapper;

import org.springframework.stereotype.Component;

import com.smartshop.dto.ProductRequestDTO;
import com.smartshop.dto.ProductResponseDTO;
import com.smartshop.entity.Product;

@Component 
public class ProductMapper {

    public Product mapToProductEntity(ProductRequestDTO productReqDTO) {
        Product product = new Product();
        product.setProductName(productReqDTO.getProductName());
        product.setDescription(productReqDTO.getDescription());
        product.setPrice(productReqDTO.getPrice());
        product.setCategory(productReqDTO.getCategory());
        product.setImage1Url(productReqDTO.getImage1Url());
        product.setImage2Url(productReqDTO.getImage2Url());
        product.setImage3Url(productReqDTO.getImage3Url());
        product.setStockQuantity(productReqDTO.getStockQuantity());
        return product;
    }

    public ProductResponseDTO mapToProductResponseDTO(Product product) {
        ProductResponseDTO responseDTO = new ProductResponseDTO();
        responseDTO.setProductId(product.getProductId());
        responseDTO.setProductName(product.getProductName());
        responseDTO.setDescription(product.getDescription());
        responseDTO.setPrice(product.getPrice());
        responseDTO.setCategory(product.getCategory());
        responseDTO.setImage1Url(product.getImage1Url());
        responseDTO.setImage2Url(product.getImage2Url());
        responseDTO.setImage3Url(product.getImage3Url());
        responseDTO.setStockQuantity(product.getStockQuantity());
        responseDTO.setStatus(product.getStatus());

        responseDTO.setCreatedAt(product.getCreatedAt());
        responseDTO.setUpdatedAt(product.getUpdatedAt());
        
        if (product.getSeller() != null) {
            responseDTO.setSellerId(product.getSeller().getUserId());
        }
        return responseDTO;
    }

    public void updateProductEntity(Product existingProduct, ProductRequestDTO productReqDTO) {
        existingProduct.setProductName(productReqDTO.getProductName());
        existingProduct.setDescription(productReqDTO.getDescription());
        existingProduct.setPrice(productReqDTO.getPrice());
        existingProduct.setCategory(productReqDTO.getCategory());
        existingProduct.setImage1Url(productReqDTO.getImage1Url());
        existingProduct.setImage2Url(productReqDTO.getImage2Url());
        existingProduct.setImage3Url(productReqDTO.getImage3Url());
        existingProduct.setStockQuantity(productReqDTO.getStockQuantity());
    }
    
}
