package com.smartshop.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.smartshop.entity.Role;
import com.smartshop.repository.RoleRepository;

@Service 
public class RoleService {
    
    @Autowired 
    public RoleRepository roleRepository;
    
    public void addRole(Role role) {
        roleRepository.save(role);
    }
}
