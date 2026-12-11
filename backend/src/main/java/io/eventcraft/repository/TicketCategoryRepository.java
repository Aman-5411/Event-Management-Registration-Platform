package io.eventcraft.repository;

import io.eventcraft.model.TicketCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TicketCategoryRepository extends JpaRepository<TicketCategory, String> {
    List<TicketCategory> findByEventIdOrderBySortOrder(String eventId);
    
    @Modifying
    @Query("UPDATE TicketCategory t SET t.registeredCount = t.registeredCount + 1 WHERE t.id = :id AND t.registeredCount < t.quantity")
    int reserveSeat(String id);
    
    @Modifying
    @Query("UPDATE TicketCategory t SET t.registeredCount = t.registeredCount - 1 WHERE t.id = :id AND t.registeredCount > 0")
    int releaseSeat(String id);
    
    void deleteByEventId(String eventId);
}
