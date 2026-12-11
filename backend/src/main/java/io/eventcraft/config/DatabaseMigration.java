package io.eventcraft.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@Order(1)
@RequiredArgsConstructor
@Slf4j
public class DatabaseMigration implements CommandLineRunner {
    
    private final JdbcTemplate jdbcTemplate;
    
    @Override
    public void run(String... args) {
        log.info("Running database migrations...");
        
        migrateVarcharToText("events", "banner_url");
        migrateVarcharToText("events", "logo_url");
        migrateVarcharToText("events", "promo_video_url");
        migrateVarcharToText("events", "venue");
        migrateVarcharToText("events", "description");
        
        migrateVarcharToText("organizations", "logo_url");
        migrateVarcharToText("organizations", "description");
        
        migrateVarcharToText("ticket_categories", "description");
        
        unwrapFormSchemaFields();
        
        log.info("Database migrations completed successfully!");
    }
    
    private void migrateVarcharToText(String tableName, String columnName) {
        try {
            String checkSql = 
                "SELECT data_type FROM information_schema.columns " +
                "WHERE table_name = ? AND column_name = ?";
            
            String dataType = jdbcTemplate.queryForObject(
                checkSql, 
                String.class, 
                tableName, 
                columnName
            );
            
            if (dataType != null && dataType.equals("character varying")) {
                String alterSql = String.format(
                    "ALTER TABLE %s ALTER COLUMN %s TYPE TEXT",
                    tableName,
                    columnName
                );
                
                jdbcTemplate.execute(alterSql);
                log.info("Migrated {}.{} from varchar to TEXT", tableName, columnName);
            } else {
                log.debug("Column {}.{} is already TEXT or doesn't exist", tableName, columnName);
            }
        } catch (Exception e) {
            log.debug("Column {}.{} migration skipped: {}", tableName, columnName, e.getMessage());
        }
    }
    
    private void unwrapFormSchemaFields() {
        try {
            String updateSql = 
                "UPDATE events " +
                "SET form_schema = form_schema->'fields' " +
                "WHERE form_schema ? 'fields' " +
                "AND jsonb_typeof(form_schema->'fields') = 'array'";
            
            int updated = jdbcTemplate.update(updateSql);
            if (updated > 0) {
                log.info("Unwrapped formSchema 'fields' wrapper for {} events", updated);
            }
        } catch (Exception e) {
            log.debug("FormSchema unwrap migration skipped: {}", e.getMessage());
        }
    }
}
