// POST /api/public/upload - Public file upload (unauthenticated)
// For dynamic form file fields on public registration
import { NextRequest } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { apiHandler, successResponse, errorResponse } from '@/lib/api-response';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf',
];

export const POST = apiHandler(async (request: NextRequest) => {
  const formData = await request.formData();
  const file = formData.get('file') as File;
  
  if (!file) {
    return errorResponse('No file provided', 400);
  }
  
  // Validate file size
  if (file.size > MAX_FILE_SIZE) {
    return errorResponse('File size exceeds 5MB limit', 400);
  }
  
  // Validate file type
  if (!ALLOWED_TYPES.includes(file.type)) {
    return errorResponse(
      'Invalid file type. Only JPEG, PNG, WebP, and PDF are allowed',
      400
    );
  }
  
  try {
    // Generate unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const extension = file.name.split('.').pop();
    const filename = `${timestamp}-${randomStr}.${extension}`;
    
    // Ensure uploads directory exists
    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true });
    }
    
    // Save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filepath = join(uploadsDir, filename);
    
    await writeFile(filepath, buffer);
    
    // Return public URL
    const url = `/uploads/${filename}`;
    
    return successResponse(
      {
        url,
        filename,
        size: file.size,
        type: file.type,
      },
      'File uploaded successfully'
    );
  } catch (error: any) {
    console.error('Upload error:', error);
    return errorResponse('Failed to upload file', 500);
  }
});
