// POST /api/upload - File upload endpoint
import { NextRequest } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { requireRequestAuth } from '@/lib/auth';
import { apiHandler, successResponse, errorResponse } from '@/lib/api-response';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const POST = apiHandler(async (request: NextRequest) => {
  // Require authentication
  await requireRequestAuth(request);
  
  const formData = await request.formData();
  const file = formData.get('file') as File;
  
  if (!file) {
    return errorResponse('No file provided', 400);
  }
  
  // Validate file size (2MB for Vercel compatibility)
  const maxSize = 2 * 1024 * 1024; // 2MB
  if (file.size > maxSize) {
    return errorResponse('File size exceeds 2MB limit', 400);
  }
  
  // Validate file type
  if (!ALLOWED_TYPES.includes(file.type)) {
    return errorResponse(
      'Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed',
      400
    );
  }
  
  try {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // Try filesystem upload first (works locally)
    if (!process.env.VERCEL) {
      try {
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(2, 8);
        const extension = file.name.split('.').pop();
        const filename = `${timestamp}-${randomStr}.${extension}`;
        
        const uploadsDir = join(process.cwd(), 'public', 'uploads');
        if (!existsSync(uploadsDir)) {
          await mkdir(uploadsDir, { recursive: true });
        }
        
        const filepath = join(uploadsDir, filename);
        await writeFile(filepath, buffer);
        
        const url = `/uploads/${filename}`;
        return successResponse(
          { url, filename, size: file.size, type: file.type },
          'File uploaded successfully'
        );
      } catch (fsError: any) {
        // Filesystem failed, fall through to data URI
        if (fsError.code !== 'EROFS') {
          throw fsError;
        }
      }
    }
    
    // Fallback: Return base64 data URI for Vercel
    const base64 = buffer.toString('base64');
    const dataUri = `data:${file.type};base64,${base64}`;
    
    return successResponse(
      {
        url: dataUri,
        filename: file.name,
        size: file.size,
        type: file.type,
      },
      'File uploaded successfully (data URI)'
    );
  } catch (error: any) {
    console.error('Upload error:', error);
    return errorResponse('Failed to upload file', 500);
  }
});

export const config = {
  api: {
    bodyParser: false,
  },
};
