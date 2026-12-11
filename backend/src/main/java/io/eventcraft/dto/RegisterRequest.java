package io.eventcraft.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.Map;

@Data
public class RegisterRequest {
    @NotNull(message = "Ticket category is required")
    private String ticketCategoryId;
    
    @NotBlank(message = "Name is required")
    private String participantName;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String participantEmail;
    
    @NotBlank(message = "Phone is required")
    private String participantPhone;
    
    @NotNull(message = "Responses are required")
    private Map<String, Object> responses;
}
