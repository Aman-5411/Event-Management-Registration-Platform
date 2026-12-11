package io.eventcraft.service;

import io.eventcraft.model.Event;
import io.eventcraft.model.Registration;
import io.eventcraft.repository.EventRepository;
import io.eventcraft.repository.RegistrationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CSVExportService {
    
    private final EventRepository eventRepository;
    private final RegistrationRepository registrationRepository;
    
    public byte[] exportEventRegistrations(String eventId, String userId, String role) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        
        if (!"ADMIN".equals(role) && !event.getOrganizationId().equals(userId)) {
            throw new SecurityException("Access denied");
        }
        
        List<Registration> registrations = registrationRepository.findByEventIdOrderByCreatedAtDesc(eventId);
        
        StringBuilder csv = new StringBuilder("\uFEFF");
        
        csv.append("Registration ID,Registration Code,Participant Name,Participant Email,Participant Phone,Ticket Category,Registered At");
        
        if (!registrations.isEmpty() && registrations.get(0).getResponses() != null) {
            Map<String, Object> firstResponse = registrations.get(0).getResponses();
            for (String key : firstResponse.keySet()) {
                if (!key.equals("name") && !key.equals("email") && !key.equals("phone")) {
                    csv.append(",").append(escapeCSV(capitalize(key)));
                }
            }
        }
        
        csv.append("\n");
        
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd, yyyy, hh:mm a");
        
        for (Registration reg : registrations) {
            csv.append(escapeCSV(reg.getId()));
            csv.append(",").append(escapeCSV(reg.getRegistrationCode()));
            csv.append(",").append(escapeCSV(reg.getParticipantName()));
            csv.append(",").append(escapeCSV(reg.getParticipantEmail()));
            csv.append(",").append(escapeCSV(reg.getParticipantPhone()));
            csv.append(",").append(escapeCSV(reg.getTicketCategory() != null ? reg.getTicketCategory().getName() : ""));
            csv.append(",").append(escapeCSV(reg.getCreatedAt().format(formatter)));
            
            if (reg.getResponses() != null) {
                for (String key : reg.getResponses().keySet()) {
                    if (!key.equals("name") && !key.equals("email") && !key.equals("phone")) {
                        Object value = reg.getResponses().get(key);
                        csv.append(",").append(escapeCSV(formatValue(value)));
                    }
                }
            }
            
            csv.append("\n");
        }
        
        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }
    
    public String getFilename(String eventId) {
        Event event = eventRepository.findById(eventId).orElse(null);
        String slug = event != null ? event.getSlug() : "event";
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        return "registrations-" + slug + "-" + date + ".csv";
    }
    
    private String escapeCSV(String value) {
        if (value == null) return "";
        
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        
        return value;
    }
    
    private String formatValue(Object value) {
        if (value == null) return "";
        
        if (value instanceof List) {
            List<?> list = (List<?>) value;
            return String.join("; ", list.stream().map(Object::toString).toArray(String[]::new));
        }
        
        return value.toString();
    }
    
    private String capitalize(String str) {
        if (str == null || str.isEmpty()) return str;
        return str.substring(0, 1).toUpperCase() + str.substring(1);
    }
}
