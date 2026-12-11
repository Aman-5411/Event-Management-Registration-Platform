package io.eventcraft.repository;

import io.eventcraft.model.Event;
import io.eventcraft.model.EventStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface EventRepository extends JpaRepository<Event, String> {
    Optional<Event> findBySlug(String slug);
    
    List<Event> findByOrganizationIdOrderByCreatedAtDesc(String organizationId);
    
    @Query("SELECT e FROM Event e WHERE e.organizationId = :organizationId AND e.eventDate >= :now AND e.status != 'CLOSED' ORDER BY e.eventDate ASC")
    List<Event> findUpcomingEventsByOrganization(String organizationId, LocalDateTime now);
    
    @Query("SELECT e FROM Event e WHERE e.organizationId = :organizationId AND (e.eventDate < :now OR e.status = 'CLOSED') ORDER BY e.eventDate DESC")
    List<Event> findPastEventsByOrganization(String organizationId, LocalDateTime now);
    
    @Query("SELECT e FROM Event e WHERE e.organizationId = :organizationId AND e.status IN ('PUBLISHED', 'DRAFT')")
    List<Event> findActiveEventsByOrganization(String organizationId);
    
    @Query("SELECT COUNT(e) FROM Event e WHERE e.slug LIKE :slugPattern")
    Long countBySlugPattern(String slugPattern);
    
    @Query("SELECT e FROM Event e ORDER BY e.createdAt DESC")
    List<Event> findAllOrderByCreatedAtDesc();
    
    Long countByStatus(EventStatus status);
}
