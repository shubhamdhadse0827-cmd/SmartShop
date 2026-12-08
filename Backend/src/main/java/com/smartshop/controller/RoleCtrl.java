package com.smartshop.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartshop.entity.Role;
import com.smartshop.service.RoleService;

@RestController 
@RequestMapping("/api/role")
public class RoleCtrl {
    
    @Autowired 
    private RoleService roleService;

    @PostMapping 
    public ResponseEntity<String> addRole(@RequestBody Role role) {
        roleService.addRole(role);
        return ResponseEntity.ok("Done...");
    }
}
