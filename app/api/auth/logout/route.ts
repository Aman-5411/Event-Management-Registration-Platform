// POST /api/auth/logout - User logout
import { clearAuthCookie } from '@/lib/auth';
import { apiHandler, successResponse } from '@/lib/api-response';

export const POST = apiHandler(async () => {
  await clearAuthCookie();
  
  return successResponse(
    null,
    'Logged out successfully'
  );
});
