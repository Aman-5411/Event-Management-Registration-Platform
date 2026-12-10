// Database retry helper for Neon cold-start resilience
// Handles transient P1001 / connection-reset errors on initial wake-up

export async function withDbRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 1,
  delayMs: number = 1500
): Promise<T> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error: any) {
      lastError = error;
      
      // Only retry on connection errors (P1001, ECONNRESET, etc.)
      const isConnectionError =
        error.code === 'P1001' ||
        error.message?.includes('ECONNRESET') ||
        error.message?.includes('Connection') ||
        error.message?.includes('connection');
      
      // Don't retry on last attempt or non-connection errors
      if (attempt === maxRetries || !isConnectionError) {
        throw error;
      }
      
      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }
  
  throw lastError || new Error('Database operation failed');
}
