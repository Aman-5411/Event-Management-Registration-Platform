// QR Code generation utility (client-side only)
import QRCode from 'qrcode';

export interface GenerateQRCodeOptions {
  data: string;
  width?: number;
  margin?: number;
  color?: {
    dark?: string;
    light?: string;
  };
}

/**
 * Generate QR code as data URL (client-side only)
 */
export async function generateQRCodeDataURL(options: GenerateQRCodeOptions): Promise<string> {
  const { data, width = 300, margin = 2, color } = options;
  
  try {
    const dataURL = await QRCode.toDataURL(data, {
      width,
      margin,
      color: color || {
        dark: '#0F5132', // Deep Forest Emerald
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    });
    
    return dataURL;
  } catch (error) {
    console.error('QR code generation error:', error);
    throw new Error('Failed to generate QR code');
  }
}
