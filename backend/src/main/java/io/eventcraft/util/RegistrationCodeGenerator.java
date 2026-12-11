package io.eventcraft.util;

import io.eventcraft.repository.RegistrationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.Year;
import java.util.Random;

@Component
@RequiredArgsConstructor
public class RegistrationCodeGenerator {
    
    private final RegistrationRepository registrationRepository;
    private static final String CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final Random RANDOM = new Random();
    
    public String generateUniqueCode() {
        for (int attempt = 0; attempt < 10; attempt++) {
            String code = generateCode();
            if (registrationRepository.findByRegistrationCode(code).isEmpty()) {
                return code;
            }
        }
        throw new RuntimeException("Failed to generate unique registration code");
    }
    
    private String generateCode() {
        int year = Year.now().getValue();
        StringBuilder sb = new StringBuilder("EVT-");
        sb.append(year).append("-");
        
        for (int i = 0; i < 6; i++) {
            sb.append(CHARS.charAt(RANDOM.nextInt(CHARS.length())));
        }
        
        return sb.toString();
    }
}
