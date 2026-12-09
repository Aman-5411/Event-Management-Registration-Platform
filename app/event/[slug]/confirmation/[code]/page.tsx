'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { 
  Calendar, Clock, MapPin, Download, Loader2, XCircle, 
  CheckCircle2, Mail, Phone, User, Ticket, Share2 
} from 'lucide-react';
import { generateQRCodeDataURL } from '@/lib/qr-code';
import { FormField } from '@/lib/builder-types';

export default function ConfirmationPage() {
  const params = useParams();
  const slug = params.slug as string;
  const code = params.code as string;
  
  const [registration, setRegistration] = useState<any>(null);
  const [qrCodeDataURL, setQrCodeDataURL] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  
  useEffect(() => {
    fetchRegistration();
  }, [code]);
  
  const fetchRegistration = async () => {
    try {
      const response = await fetch(`/api/public/registrations/${code}`);
      const data = await response.json();
      
      if (response.ok) {
        setRegistration(data.data.registration);
        
        // Generate QR code
        const qrData = `${window.location.origin}/event/${slug}/confirmation/${code}`;
        const qrURL = await generateQRCodeDataURL({ data: qrData, width: 300 });
        setQrCodeDataURL(qrURL);
      } else {
        setError(data.error || 'Registration not found');
      }
    } catch (err) {
      setError('Failed to load registration');
    } finally {
      setLoading(false);
    }
  };
  
  const handleDownloadTicket = async () => {
    if (!registration || !qrCodeDataURL) return;
    
    setDownloading(true);
    try {
      // Create canvas for ticket
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 1000;
      const ctx = canvas.getContext('2d')!;
      
      // Background
      ctx.fillStyle = '#FAF9F6';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Header background
      const gradient = ctx.createLinearGradient(0, 0, 0, 200);
      gradient.addColorStop(0, '#0F5132');
      gradient.addColorStop(1, '#0A3622');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, 200);
      
      // Header text
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 32px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Event Ticket', canvas.width / 2, 80);
      
      ctx.font = '20px Inter, sans-serif';
      ctx.fillText(registration.event.name, canvas.width / 2, 130);
      
      // Registration code box
      ctx.fillStyle = '#ECFDF5';
      ctx.fillRect(100, 220, 600, 100);
      ctx.strokeStyle = '#0F5132';
      ctx.lineWidth = 3;
      ctx.strokeRect(100, 220, 600, 100);
      
      ctx.fillStyle = '#374151';
      ctx.font = '16px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('REGISTRATION CODE', canvas.width / 2, 250);
      
      ctx.fillStyle = '#0F5132';
      ctx.font = 'bold 36px "JetBrains Mono", monospace';
      ctx.fillText(registration.registrationCode, canvas.width / 2, 295);
      
      // Event details
      ctx.fillStyle = '#111827';
      ctx.font = '18px Inter, sans-serif';
      ctx.textAlign = 'left';
      
      const details = [
        {
          icon: '📅',
          label: 'Date',
          value: new Date(registration.event.eventDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
        },
        {
          icon: '🕐',
          label: 'Time',
          value: `${registration.event.startTime} - ${registration.event.endTime}`,
        },
        {
          icon: '📍',
          label: registration.event.mode === 'ONLINE' ? 'Platform' : 'Venue',
          value: registration.event.venue || registration.event.mode,
        },
        {
          icon: '🎫',
          label: 'Ticket',
          value: registration.ticketCategory.name,
        },
        {
          icon: '👤',
          label: 'Participant',
          value: registration.participantName,
        },
      ];
      
      let yPos = 370;
      details.forEach((detail) => {
        ctx.fillStyle = '#6B7280';
        ctx.font = '14px Inter, sans-serif';
        ctx.fillText(`${detail.icon} ${detail.label}`, 120, yPos);
        
        ctx.fillStyle = '#111827';
        ctx.font = '16px Inter, sans-serif';
        ctx.fillText(detail.value, 120, yPos + 25);
        
        yPos += 65;
      });
      
      // QR Code
      const qrImage = new Image();
      qrImage.onload = () => {
        // QR Code background
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(200, 700, 400, 400);
        ctx.strokeStyle = '#E5E7EB';
        ctx.lineWidth = 2;
        ctx.strokeRect(200, 700, 400, 400);
        
        // Draw QR code
        ctx.drawImage(qrImage, 250, 750, 300, 300);
        
        // QR Code label
        ctx.fillStyle = '#6B7280';
        ctx.font = '14px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Scan at event entrance', canvas.width / 2, 1080);
        
        // Download
        canvas.toBlob((blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `ticket-${registration.registrationCode}.png`;
          document.body.appendChild(a);
          a.click();
          URL.revokeObjectURL(url);
          document.body.removeChild(a);
          setDownloading(false);
        }, 'image/png');
      };
      qrImage.src = qrCodeDataURL;
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download ticket');
      setDownloading(false);
    }
  };
  
  const handleShare = async () => {
    if (!registration) return;
    
    const shareData = {
      title: `Registration Confirmed - ${registration.event.name}`,
      text: `My registration code: ${registration.registrationCode}`,
      url: window.location.href,
    };
    
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy link
      navigator.clipboard.writeText(window.location.href);
      alert('Confirmation link copied to clipboard!');
    }
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-forest-emerald" />
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
            Registration Not Found
          </h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <a
            href="/"
            className="inline-block px-6 py-3 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover transition-colors font-medium"
          >
            Go to Homepage
          </a>
        </div>
      </div>
    );
  }
  
  if (!registration) return null;
  
  const event = registration.event;
  const formSchema = (event.formSchema as FormField[]) || [];
  
  return (
    <div className="min-h-screen bg-canvas py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircle2 className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-4xl font-heading font-bold text-gray-900 mb-2">
            Registration Confirmed!
          </h1>
          <p className="text-xl text-gray-600">
            You're all set for {event.name}
          </p>
        </div>
        
        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden mb-6">
          {/* Registration Code Section */}
          <div className="bg-gradient-to-r from-forest-emerald to-forest-emerald-hover p-8 text-center">
            <p className="text-white text-sm font-semibold uppercase tracking-wide mb-3">
              Your Registration Code
            </p>
            <div className="inline-block bg-white rounded-lg px-8 py-4">
              <p className="text-4xl font-bold text-forest-emerald tracking-wider" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {registration.registrationCode}
              </p>
            </div>
            <p className="text-white text-sm mt-4 opacity-90">
              Please save this code and show it at the event entrance
            </p>
          </div>
          
          {/* QR Code Section */}
          <div className="p-8 bg-gray-50 border-y border-gray-200">
            <div className="max-w-md mx-auto text-center">
              <h2 className="text-xl font-heading font-bold text-gray-900 mb-4">
                Your QR Ticket
              </h2>
              {qrCodeDataURL ? (
                <div className="bg-white p-6 rounded-lg inline-block border-4 border-forest-emerald">
                  <img src={qrCodeDataURL} alt="QR Code" className="w-64 h-64" />
                </div>
              ) : (
                <div className="bg-white p-6 rounded-lg inline-block border-2 border-gray-200">
                  <Loader2 className="h-64 w-64 animate-spin text-forest-emerald" />
                </div>
              )}
              <p className="text-sm text-gray-600 mt-4">
                Scan this code at the event entrance for quick check-in
              </p>
              
              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 justify-center mt-6">
                <button
                  onClick={handleDownloadTicket}
                  disabled={downloading || !qrCodeDataURL}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
                >
                  {downloading ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Preparing...
                    </>
                  ) : (
                    <>
                      <Download size={20} />
                      Download Ticket
                    </>
                  )}
                </button>
                
                <button
                  onClick={handleShare}
                  className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
                >
                  <Share2 size={20} />
                  Share
                </button>
              </div>
            </div>
          </div>
          
          {/* Event Details */}
          <div className="p-8">
            <h2 className="text-2xl font-heading font-bold text-gray-900 mb-6">
              Event Details
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="flex items-start gap-3">
                <Calendar size={20} className="text-forest-emerald mt-0.5" />
                <div>
                  <p className="text-sm text-gray-600">Date</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(event.eventDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Clock size={20} className="text-forest-emerald mt-0.5" />
                <div>
                  <p className="text-sm text-gray-600">Time</p>
                  <p className="font-semibold text-gray-900">
                    {event.startTime} - {event.endTime}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <MapPin size={20} className="text-forest-emerald mt-0.5" />
                <div>
                  <p className="text-sm text-gray-600">
                    {event.mode === 'ONLINE' ? 'Platform' : 'Venue'}
                  </p>
                  <p className="font-semibold text-gray-900">
                    {event.venue || event.mode}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Ticket size={20} className="text-forest-emerald mt-0.5" />
                <div>
                  <p className="text-sm text-gray-600">Ticket Category</p>
                  <p className="font-semibold text-gray-900">
                    {registration.ticketCategory.name}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Participant Info */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-heading font-bold text-gray-900 mb-4">
                Participant Information
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <User size={18} className="text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Name</p>
                    <p className="font-medium text-gray-900">{registration.participantName}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Mail size={18} className="text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium text-gray-900">{registration.participantEmail}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Phone size={18} className="text-gray-500 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-600">Phone</p>
                    <p className="font-medium text-gray-900">{registration.participantPhone}</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Additional Form Responses */}
            {formSchema.length > 3 && (
              <div className="border-t mt-6 pt-6">
                <h3 className="text-lg font-heading font-bold text-gray-900 mb-4">
                  Additional Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {formSchema
                    .filter((field) => !['name', 'email', 'phone'].includes(field.id))
                    .map((field) => {
                      const value = registration.responses[field.id];
                      if (!value) return null;
                      
                      let displayValue = value;
                      if (Array.isArray(value)) {
                        displayValue = value.join(', ');
                      } else if (field.type === 'date') {
                        displayValue = new Date(value).toLocaleDateString();
                      } else if (field.type === 'file') {
                        displayValue = (
                          <a
                            href={value}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-forest-emerald hover:underline"
                          >
                            View file
                          </a>
                        );
                      }
                      
                      return (
                        <div key={field.id}>
                          <p className="text-sm text-gray-600">{field.label}</p>
                          <p className="font-medium text-gray-900">{displayValue}</p>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Important Notice */}
        <div className="bg-terracotta-soft border-l-4 border-terracotta rounded-lg p-6 mb-6">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-terracotta" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">
                Important Information
              </h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Please arrive 15 minutes before the event starts</li>
                <li>• Bring your ticket (digital or printed) for entry</li>
                <li>• A confirmation email has been sent to {registration.participantEmail}</li>
                <li>• For any questions, contact: {event.contactEmail}</li>
              </ul>
            </div>
          </div>
        </div>
        
        {/* Footer Actions */}
        <div className="text-center">
          <a
            href={`/event/${slug}`}
            className="text-forest-emerald hover:underline font-medium"
          >
            ← Back to Event Page
          </a>
        </div>
      </div>
    </div>
  );
}
