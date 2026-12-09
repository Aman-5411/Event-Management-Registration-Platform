// Standardized API response helpers
import { NextResponse } from 'next/server';

export interface ApiSuccess<T = any> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  error: string;
  details?: any;
}

/**
 * Success response
 */
export function successResponse<T>(
  data: T,
  message?: string,
  status: number = 200
): NextResponse<ApiSuccess<T>> {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(message && { message }),
    },
    { status }
  );
}

/**
 * Error response
 */
export function errorResponse(
  error: string,
  status: number = 400,
  details?: any
): NextResponse<ApiError> {
  return NextResponse.json(
    {
      success: false,
      error,
      ...(details && { details }),
    },
    { status }
  );
}

/**
 * Handle async API route with automatic error handling
 */
export function apiHandler(
  handler: (request: any, context?: any) => Promise<NextResponse<any>>
) {
  return async (request: any, context?: any): Promise<NextResponse<any>> => {
    try {
      return await handler(request, context);
    } catch (error: any) {
      console.error('API Error:', error);
      
      // Handle specific error types
      if (error.message === 'Unauthorized' || error.message.includes('Authentication required')) {
        return errorResponse('Unauthorized', 401);
      }
      
      if (error.message === 'Forbidden' || error.message.includes('access required')) {
        return errorResponse('Forbidden', 403);
      }
      
      // Generic error
      return errorResponse(
        error.message || 'Internal server error',
        500
      );
    }
  };
}
