package com.smartshop.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController 
@RequestMapping("/api/test")
public class TestCtrl {
    
      @GetMapping("/hello")
    public String hello() {
        return "JWT Authentication Successful!";
    }
}
	