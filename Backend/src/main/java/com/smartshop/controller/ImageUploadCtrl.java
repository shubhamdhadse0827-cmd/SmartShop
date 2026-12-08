package com.smartshop.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.smartshop.service.CloudinaryService;

@RestController 
@RequestMapping ("/api/images")
public class ImageUploadCtrl {
    
    @Autowired 
    private CloudinaryService cloudinaryService;
    
    // profile image upload
    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    public ResponseEntity<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) throws Exception {
        
            String imageUrl = cloudinaryService.uploadImage(file);
            return ResponseEntity.ok(Map.of("imageUrl", imageUrl));
    }

    // product image upload 
    @PostMapping(value = "/product-upload",consumes = "multipart/form-data")
    public ResponseEntity<Map<String, String>> uploadProductImage(@RequestParam("file") MultipartFile file) throws Exception {
        
        String imageUrl = cloudinaryService.uploadProductImage(file);
        return ResponseEntity.ok(Map.of("imageUrl", imageUrl));
    }

    // Store Banner Upload
    @PostMapping(value = "/store-banner-upload", consumes = "multipart/form-data")
    public ResponseEntity<Map<String, String>> uploadStoreBanner(@RequestParam("file") MultipartFile file) throws Exception {

        String imageUrl = cloudinaryService.uploadStoreBanner(file);        
        return ResponseEntity.ok(Map.of("imageUrl", imageUrl));
    }
}
