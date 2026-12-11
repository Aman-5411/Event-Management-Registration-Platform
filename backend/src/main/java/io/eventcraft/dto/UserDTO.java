package io.eventcraft.dto;

import io.eventcraft.model.Organization;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {
    private String id;
    private String name;
    private String email;
    private String phone;
    private String logoUrl;
    private String description;
    private String role;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public static UserDTO from(Organization org) {
        return UserDTO.builder()
                .id(org.getId())
                .name(org.getName())
                .email(org.getEmail())
                .phone(org.getPhone())
                .logoUrl(org.getLogoUrl())
                .description(org.getDescription())
                .role(org.getRole().name())
                .isActive(org.getIsActive())
                .createdAt(org.getCreatedAt())
                .updatedAt(org.getUpdatedAt())
                .build();
    }
}
