package io.eventcraft.service;

import io.eventcraft.model.Event;
import io.eventcraft.model.EventStatus;
import io.eventcraft.model.Organization;
import io.eventcraft.repository.EventRepository;
import io.eventcraft.repository.OrganizationRepository;
import io.eventcraft.repository.RegistrationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {
    
    private final OrganizationRepository organizationRepository;
    private final EventRepository eventRepository;
    private final RegistrationRepository registrationRepository;
    
    public Map<String, Object> getAdminDashboard() {
        List<Organization> organizations = organizationRepository.findAllOrganizations();
        List<Event> events = eventRepository.findAllOrderByCreatedAtDesc();
        
        Long totalOrgs = organizationRepository.countOrganizations();
        Long activeOrgs = organizationRepository.countActiveOrganizations();
        Long totalEvents = (long) events.size();
        Long totalRegistrations = registrationRepository.count();
        
        Map<String, Object> kpis = new HashMap<>();
        kpis.put("totalOrganizations", totalOrgs);
        kpis.put("activeOrganizations", activeOrgs);
        kpis.put("totalEvents", totalEvents);
        kpis.put("totalRegistrations", totalRegistrations);
        
        Map<String, Object> result = new HashMap<>();
        result.put("kpis", kpis);
        result.put("organizations", organizations.stream().map(this::toOrgSummary).collect(Collectors.toList()));
        result.put("events", events.stream().map(this::toEventSummary).collect(Collectors.toList()));
        
        return result;
    }
    
    public Map<String, Object> updateOrganizationStatus(String orgId, Boolean isActive) {
        Organization organization = organizationRepository.findById(orgId)
                .orElseThrow(() -> new IllegalArgumentException("Organization not found"));
        
        organization.setIsActive(isActive);
        organization = organizationRepository.save(organization);
        
        Map<String, Object> orgData = toOrgSummary(organization);
        
        String message = isActive ? 
                "Organization activated successfully" : 
                "Organization deactivated successfully";
        
        return Map.of("organization", orgData, "message", message);
    }
    
    public Map<String, Object> updateEventStatus(String eventId, String status) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        
        event.setStatus(EventStatus.valueOf(status));
        event = eventRepository.save(event);
        
        Map<String, Object> eventData = new HashMap<>();
        eventData.put("id", event.getId());
        eventData.put("name", event.getName());
        eventData.put("slug", event.getSlug());
        eventData.put("status", event.getStatus().name());
        
        String message = "TAKEN_DOWN".equals(status) ? 
                "Event taken down successfully" : 
                "Event restored successfully";
        
        return Map.of("event", eventData, "message", message);
    }
    
    private Map<String, Object> toOrgSummary(Organization org) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", org.getId());
        map.put("name", org.getName());
        map.put("email", org.getEmail());
        map.put("phone", org.getPhone());
        map.put("isActive", org.getIsActive());
        map.put("createdAt", org.getCreatedAt());
        
        Long eventCount = eventRepository.findByOrganizationIdOrderByCreatedAtDesc(org.getId())
                .stream().count();
        map.put("_count", Map.of("events", eventCount));
        
        return map;
    }
    
    private Map<String, Object> toEventSummary(Event event) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", event.getId());
        map.put("name", event.getName());
        map.put("slug", event.getSlug());
        map.put("status", event.getStatus().name());
        map.put("eventDate", event.getEventDate());
        map.put("createdAt", event.getCreatedAt());
        
        if (event.getOrganization() != null) {
            map.put("organization", Map.of(
                "name", event.getOrganization().getName(),
                "email", event.getOrganization().getEmail()
            ));
        }
        
        Long regCount = registrationRepository.countByEventId(event.getId());
        map.put("_count", Map.of("registrations", regCount));
        
        return map;
    }
}
