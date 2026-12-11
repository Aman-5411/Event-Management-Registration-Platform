package io.eventcraft.service;

import io.eventcraft.dto.LoginRequest;
import io.eventcraft.dto.SignupRequest;
import io.eventcraft.dto.UserDTO;
import io.eventcraft.model.Organization;
import io.eventcraft.model.UserRole;
import io.eventcraft.repository.OrganizationRepository;
import io.eventcraft.security.JwtService;
import io.eventcraft.security.UserPrincipal;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {
    
    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    
    public UserDTO signup(SignupRequest request, HttpServletResponse response) {
        if (organizationRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Email already registered");
        }
        
        Organization organization = new Organization();
        organization.setName(request.getName());
        organization.setEmail(request.getEmail());
        organization.setPhone(request.getPhone());
        organization.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        organization.setDescription(request.getDescription());
        organization.setLogoUrl(request.getLogoUrl());
        organization.setRole(UserRole.ORG);
        organization.setIsActive(true);
        
        organization = organizationRepository.save(organization);
        
        String token = jwtService.generateToken(organization.getId(), organization.getEmail(), organization.getRole().name());
        setAuthCookie(response, token);
        
        return UserDTO.from(organization);
    }
    
    public UserDTO login(LoginRequest request, HttpServletResponse response) {
        Organization organization = organizationRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));
        
        if (!passwordEncoder.matches(request.getPassword(), organization.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password");
        }
        
        if (!organization.getIsActive()) {
            throw new SecurityException("Account is deactivated");
        }
        
        String token = jwtService.generateToken(organization.getId(), organization.getEmail(), organization.getRole().name());
        setAuthCookie(response, token);
        
        return UserDTO.from(organization);
    }
    
    public void logout(HttpServletResponse response) {
        clearAuthCookie(response);
    }
    
    public UserDTO getCurrentUser(UserPrincipal principal) {
        Organization organization = organizationRepository.findById(principal.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        
        if (!organization.getIsActive()) {
            throw new SecurityException("Account is deactivated");
        }
        
        return UserDTO.from(organization);
    }
    
    private void setAuthCookie(HttpServletResponse response, String token) {
        Cookie cookie = new Cookie("auth-token", token);
        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setMaxAge(7 * 24 * 60 * 60);
        cookie.setAttribute("SameSite", "Lax");
        response.addCookie(cookie);
    }
    
    private void clearAuthCookie(HttpServletResponse response) {
        Cookie cookie = new Cookie("auth-token", "");
        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }
}
