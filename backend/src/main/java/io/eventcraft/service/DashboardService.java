package io.eventcraft.service;

import io.eventcraft.dto.UserDTO;
import io.eventcraft.model.Event;
import io.eventcraft.model.Organization;
import io.eventcraft.model.Registration;
import io.eventcraft.repository.EventRepository;
import io.eventcraft.repository.OrganizationRepository;
import io.eventcraft.repository.RegistrationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {
    
    private final OrganizationRepository organizationRepository;
    private final EventRepository eventRepository;
    private final RegistrationRepository registrationRepository;
    
    public Map<String, Object> getDashboardData(String userId) {
        Organization organization = organizationRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Organization not found"));
        
        List<Event> allEvents = eventRepository.findByOrganizationIdOrderByCreatedAtDesc(userId);
        List<Event> upcomingEvents = eventRepository.findUpcomingEventsByOrganization(userId, LocalDateTime.now());
        List<Event> pastEvents = eventRepository.findPastEventsByOrganization(userId, LocalDateTime.now());
        List<Event> activeEvents = eventRepository.findActiveEventsByOrganization(userId);
        Long totalRegistrations = registrationRepository.countByOrganization(userId);
        
        List<Registration> recentRegistrations = registrationRepository.findRecentByOrganization(userId)
                .stream()
                .limit(10)
                .collect(Collectors.toList());
        
        Map<String, Object> kpis = new HashMap<>();
        kpis.put("totalEvents", allEvents.size());
        kpis.put("activeEvents", activeEvents.size());
        kpis.put("totalRegistrations", totalRegistrations);
        kpis.put("avgRegistrationsPerEvent", allEvents.isEmpty() ? 0 : totalRegistrations / allEvents.size());
        
        Map<String, Object> result = new HashMap<>();
        result.put("organization", UserDTO.from(organization));
        result.put("kpis", kpis);
        result.put("upcomingEvents", upcomingEvents.stream().map(this::toEventSummary).collect(Collectors.toList()));
        result.put("pastEvents", pastEvents.stream().map(this::toEventSummary).collect(Collectors.toList()));
        result.put("recentRegistrations", recentRegistrations.stream().map(this::toRegistrationSummary).collect(Collectors.toList()));
        
        return result;
    }
    
    private Map<String, Object> toEventSummary(Event event) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", event.getId());
        map.put("name", event.getName());
        map.put("slug", event.getSlug());
        map.put("status", event.getStatus().name());
        map.put("eventDate", event.getEventDate());
        map.put("maxCapacity", event.getMaxCapacity());
        map.put("createdAt", event.getCreatedAt());
        
        Long regCount = registrationRepository.countByEventId(event.getId());
        map.put("_count", Map.of("registrations", regCount));
        
        return map;
    }
    
    private Map<String, Object> toRegistrationSummary(Registration reg) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", reg.getId());
        map.put("registrationCode", reg.getRegistrationCode());
        map.put("participantName", reg.getParticipantName());
        map.put("participantEmail", reg.getParticipantEmail());
        map.put("participantPhone", reg.getParticipantPhone());
        map.put("createdAt", reg.getCreatedAt());
        
        if (reg.getEvent() != null) {
            map.put("event", Map.of(
                "name", reg.getEvent().getName(),
                "slug", reg.getEvent().getSlug()
            ));
        }
        
        if (reg.getTicketCategory() != null) {
            map.put("ticketCategory", Map.of(
                "name", reg.getTicketCategory().getName()
            ));
        }
        
        return map;
    }
}
