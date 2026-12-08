package com.smartshop.service;

import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.cloudinary.Cloudinary;

@Service 
public class CloudinaryService {
    
    private final Cloudinary cloudinary;

    public CloudinaryService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    // Profile Image upload
    public String uploadImage(MultipartFile file) throws Exception {
        
        if(file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a image to upload");
        }

        Map<?, ?> uploadResult = cloudinary.uploader().upload(
                file.getBytes(), 
                Map.of("folder", "smrtshop/profile-images",
                			"public_id", UUID.randomUUID().toString(),
                    "resource_type", "image",
                	"overwrite", false));

        return uploadResult.get("secure_url").toString();
    }

    // Product Image upload
    public String uploadProductImage(MultipartFile file) throws Exception {
        
        if(file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a product image");
        }

        Map<?, ?> uploadResult = cloudinary.uploader().upload(
            file.getBytes(), 
            Map.of(
                "folder", "smartshop/products",
                "public_id", UUID.randomUUID().toString(),
                "resource_type", "image",
                "overwrite", false
            )
        );

        return uploadResult.get("secure_url").toString();
    }

    // Store Banner Upload
    public String uploadStoreBanner(MultipartFile file) throws Exception {
     
        if(file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a store banner");
        }

        Map<?, ?> uploadResult = cloudinary.uploader().upload(
            file.getBytes(),
            Map.of(
                "folder", "smartshop/store-banners",
                "public_id", UUID.randomUUID().toString(),
                "resource_type", "image",
                "overwrite", false
            )
        );
        return uploadResult.get("secure_url").toString();
    }
}
