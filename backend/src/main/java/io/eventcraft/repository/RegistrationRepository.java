package io.eventcraft.repository;

import io.eventcraft.model.Registration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RegistrationRepository extends JpaRepository<Registration, String> {
    Optional<Registration> findByRegistrationCode(String registrationCode);
    
    List<Registration> findByEventIdOrderByCreatedAtDesc(String eventId);
    
    @Query("SELECT r FROM Registration r WHERE r.eventId IN (SELECT e.id FROM Event e WHERE e.organizationId = :organizationId) ORDER BY r.createdAt DESC")
    List<Registration> findRecentByOrganization(String organizationId);
    
    @Query("SELECT COUNT(r) FROM Registration r WHERE r.eventId IN (SELECT e.id FROM Event e WHERE e.organizationId = :organizationId)")
    Long countByOrganization(String organizationId);
    
    @Query("SELECT COUNT(r) FROM Registration r WHERE r.eventId = :eventId")
    Long countByEventId(String eventId);
}
