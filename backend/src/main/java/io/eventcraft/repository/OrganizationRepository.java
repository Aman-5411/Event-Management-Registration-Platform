package io.eventcraft.repository;

import io.eventcraft.model.Organization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrganizationRepository extends JpaRepository<Organization, String> {
    Optional<Organization> findByEmail(String email);
    
    @Query("SELECT o FROM Organization o WHERE o.role = 'ORG' ORDER BY o.createdAt DESC")
    List<Organization> findAllOrganizations();
    
    @Query("SELECT COUNT(o) FROM Organization o WHERE o.role = 'ORG'")
    Long countOrganizations();
    
    @Query("SELECT COUNT(o) FROM Organization o WHERE o.role = 'ORG' AND o.isActive = true")
    Long countActiveOrganizations();
}
