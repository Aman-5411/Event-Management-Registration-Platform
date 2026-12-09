'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  Calendar, Clock, MapPin, Users, Loader2, AlertCircle, 
  CheckCircle2, XCircle, Upload 
} from 'lucide-react';
import LandingPageRenderer from '@/components/event/LandingPageRenderer';
import DynamicFormRenderer from '@/components/event/DynamicFormRenderer';
import { FormField } from '@/lib/builder-types';

export default function PublicEventPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [selectedTicketCategoryId, setSelectedTicketCategoryId] = useState('');
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  
  useEffect(() => {
    fetchEvent();
  }, [slug]);
  
  const fetchEvent = async () => {
    try {
      const response = await fetch(`/api/public/events/${slug}`);
      const data = await response.json();
      
      if (response.ok) {
        setEvent(data.data.event);
        
        // Pre-select first available ticket category
        const availableCategory = data.data.event.ticketCategories?.find(
          (cat: any) => cat.remainingSeats > 0
        );
        if (availableCategory) {
          setSelectedTicketCategoryId(availableCategory.id);
        }
      } else {
        setError(data.error || 'Event not found');
      }
    } catch (err) {
      setError('Failed to load event');
    } finally {
      setLoading(false);
    }
  };
  
  const handleFileUpload = async (fieldId: string, file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/public/upload', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (response.ok) {
        return data.data.url;
      } else {
        throw new Error(data.error || 'Upload failed');
      }
    } catch (error: any) {
      console.error('File upload error:', error);
      throw error;
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedTicketCategoryId) {
      alert('Please select a ticket category');
      return;
    }
    
    setSubmitting(true);
    setFormErrors({});
    
    try {
      // Handle file uploads
      const formSchema = (event.formSchema as FormField[]) || [];
      const processedData: Record<string, any> = { ...formData };
      
      for (const field of formSchema) {
        if (field.type === 'file' && formData[field.id] instanceof File) {
          try {
            const url = await handleFileUpload(field.id, formData[field.id]);
            processedData[field.id] = url;
          } catch (error: any) {
            setFormErrors(prev => ({
              ...prev,
              [field.id]: error.message || 'File upload failed',
            }));
            setSubmitting(false);
            return;
          }
        }
      }
      
      const response = await fetch(`/api/public/events/${slug}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketCategoryId: selectedTicketCategoryId,
          participantName: formData.name || '',
          participantEmail: formData.email || '',
          participantPhone: formData.phone || '',
          responses: processedData,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Redirect to confirmation page
        router.push(data.data.confirmationUrl);
      } else {
        if (data.errors) {
          setFormErrors(data.errors);
        } else {
          alert(data.error || 'Registration failed');
        }
      }
    } catch (error) {
      alert('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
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
            Event Not Available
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
  
  if (!event) return null;
  
  // Render landing page if landingConfig exists
  if (event.landingConfig) {
    return (
      <div className="min-h-screen bg-canvas">
        <LandingPageRenderer
          config={event.landingConfig}
          eventData={event}
          previewMode={false}
        />
        
        {/* Registration Section */}
        <section id="register" className="py-20 px-6 bg-white">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-4xl font-heading font-bold text-gray-900 mb-4 text-center">
              Register Now
            </h2>
            
            {/* Registration Status Banner */}
            {!event.registrationOpen && (
              <div className="mb-8 p-6 rounded-lg border-2 flex items-start gap-3" style={{
                backgroundColor: event.status === 'CLOSED' ? '#FEE2E2' : '#FEF3C7',
                borderColor: event.status === 'CLOSED' ? '#EF4444' : '#F59E0B',
              }}>
                <AlertCircle className="mt-0.5" style={{
                  color: event.status === 'CLOSED' ? '#EF4444' : '#F59E0B',
                }} />
                <div>
                  <p className="font-semibold" style={{
                    color: event.status === 'CLOSED' ? '#7F1D1D' : '#78350F',
                  }}>
                    Registration {event.status === 'CLOSED' ? 'Closed' : 'Not Available'}
                  </p>
                  <p className="text-sm mt-1" style={{
                    color: event.status === 'CLOSED' ? '#991B1B' : '#92400E',
                  }}>
                    {event.status === 'CLOSED' && 'Registration for this event has been closed.'}
                    {event.remainingCapacity === 0 && event.status !== 'CLOSED' && 'Event is fully booked.'}
                    {event.remainingCapacity > 0 && event.status !== 'CLOSED' && new Date() < new Date(event.regStartDate) && 
                      `Registration opens on ${new Date(event.regStartDate).toLocaleDateString()}`}
                    {event.remainingCapacity > 0 && event.status !== 'CLOSED' && new Date() > new Date(event.regEndDate) && 
                      'Registration period has ended.'}
                  </p>
                </div>
              </div>
            )}
            
            {event.registrationOpen ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Ticket Category Selection */}
                <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-heading font-semibold text-gray-900 mb-4">
                    Select Ticket Category
                  </h3>
                  <div className="space-y-3">
                    {event.ticketCategories?.map((category: any) => (
                      <label
                        key={category.id}
                        className={`block p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                          selectedTicketCategoryId === category.id
                            ? 'border-forest-emerald bg-forest-emerald-soft'
                            : 'border-gray-200 hover:border-gray-300'
                        } ${category.remainingSeats === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <input
                          type="radio"
                          name="ticketCategory"
                          value={category.id}
                          checked={selectedTicketCategoryId === category.id}
                          onChange={(e) => setSelectedTicketCategoryId(e.target.value)}
                          disabled={category.remainingSeats === 0}
                          className="sr-only"
                        />
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-gray-900">{category.name}</p>
                            {category.description && (
                              <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className={`text-sm font-medium ${
                              category.remainingSeats > 0 ? 'text-forest-emerald' : 'text-red-600'
                            }`}>
                              {category.remainingSeats > 0 ? (
                                `${category.remainingSeats} seats left`
                              ) : (
                                'Sold Out'
                              )}
                            </p>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                  <p className="text-sm text-gray-600 mt-4">
                    <Users size={16} className="inline mr-1" />
                    {event.remainingCapacity} of {event.maxCapacity} total seats remaining
                  </p>
                </div>
                
                {/* Dynamic Form Fields */}
                <div className="space-y-6">
                  {((event.formSchema as FormField[]) || []).map((field) => {
                    const error = formErrors[field.id];
                    
                    return (
                      <div key={field.id}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {field.label}
                          {field.required && <span className="text-red-500 ml-1">*</span>}
                        </label>
                        
                        {field.type === 'file' ? (
                          <div>
                            <input
                              type="file"
                              accept=".png,.jpg,.jpeg,.webp,.pdf"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  // Validate file size
                                  if (file.size > 5 * 1024 * 1024) {
                                    setFormErrors(prev => ({
                                      ...prev,
                                      [field.id]: 'File size must be less than 5MB',
                                    }));
                                    return;
                                  }
                                  
                                  setFormData(prev => ({ ...prev, [field.id]: file }));
                                  setFormErrors(prev => {
                                    const newErrors = { ...prev };
                                    delete newErrors[field.id];
                                    return newErrors;
                                  });
                                }
                              }}
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                            />
                            {formData[field.id] && (
                              <p className="mt-2 text-sm text-gray-600">
                                Selected: {(formData[field.id] as File).name}
                              </p>
                            )}
                          </div>
                        ) : field.type === 'short_text' ? (
                          <input
                            type="text"
                            value={formData[field.id] || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, [field.id]: e.target.value }))}
                            placeholder={field.placeholder}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                              error ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-forest-emerald'
                            }`}
                          />
                        ) : field.type === 'long_text' ? (
                          <textarea
                            value={formData[field.id] || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, [field.id]: e.target.value }))}
                            placeholder={field.placeholder}
                            rows={4}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 resize-none ${
                              error ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-forest-emerald'
                            }`}
                          />
                        ) : field.type === 'email' ? (
                          <input
                            type="email"
                            value={formData[field.id] || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, [field.id]: e.target.value }))}
                            placeholder={field.placeholder || 'you@example.com'}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                              error ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-forest-emerald'
                            }`}
                          />
                        ) : field.type === 'phone' ? (
                          <input
                            type="tel"
                            value={formData[field.id] || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, [field.id]: e.target.value }))}
                            placeholder={field.placeholder || '+1 (555) 000-0000'}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                              error ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-forest-emerald'
                            }`}
                          />
                        ) : field.type === 'number' ? (
                          <input
                            type="number"
                            value={formData[field.id] || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, [field.id]: e.target.value }))}
                            placeholder={field.placeholder}
                            min={field.validation?.min}
                            max={field.validation?.max}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                              error ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-forest-emerald'
                            }`}
                          />
                        ) : field.type === 'date' ? (
                          <input
                            type="date"
                            value={formData[field.id] || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, [field.id]: e.target.value }))}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                              error ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-forest-emerald'
                            }`}
                          />
                        ) : field.type === 'dropdown' ? (
                          <select
                            value={formData[field.id] || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, [field.id]: e.target.value }))}
                            className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                              error ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-forest-emerald'
                            }`}
                          >
                            <option value="">Select an option</option>
                            {field.options?.map((option, index) => (
                              <option key={index} value={option}>{option}</option>
                            ))}
                          </select>
                        ) : field.type === 'radio' ? (
                          <div className="space-y-2">
                            {field.options?.map((option, index) => (
                              <label key={index} className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name={field.id}
                                  value={option}
                                  checked={formData[field.id] === option}
                                  onChange={(e) => setFormData(prev => ({ ...prev, [field.id]: e.target.value }))}
                                  className="h-4 w-4 text-forest-emerald focus:ring-forest-emerald"
                                />
                                <span className="text-gray-700">{option}</span>
                              </label>
                            ))}
                          </div>
                        ) : field.type === 'checkbox' ? (
                          <div className="space-y-2">
                            {field.options?.map((option, index) => {
                              const checkedValues = Array.isArray(formData[field.id]) ? formData[field.id] : [];
                              return (
                                <label key={index} className="flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    value={option}
                                    checked={checkedValues.includes(option)}
                                    onChange={(e) => {
                                      const newValues = e.target.checked
                                        ? [...checkedValues, option]
                                        : checkedValues.filter((v: string) => v !== option);
                                      setFormData(prev => ({ ...prev, [field.id]: newValues }));
                                    }}
                                    className="h-4 w-4 text-forest-emerald focus:ring-forest-emerald rounded"
                                  />
                                  <span className="text-gray-700">{option}</span>
                                </label>
                              );
                            })}
                          </div>
                        ) : null}
                        
                        {field.helperText && (
                          <p className="mt-1 text-sm text-gray-500">{field.helperText}</p>
                        )}
                        {error && (
                          <p className="mt-1 text-sm text-red-600">{error}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
                
                <button
                  type="submit"
                  disabled={submitting || !selectedTicketCategoryId}
                  className="w-full py-4 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold text-lg flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={20} />
                      Complete Registration
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600">
                  Registration is currently closed for this event.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }
  
  // Fallback if no landing config - simple event page
  return (
    <div className="min-h-screen bg-canvas py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <h1 className="text-4xl font-heading font-bold text-gray-900 mb-4">
            {event.name}
          </h1>
          <p className="text-gray-600 mb-8">{event.description}</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="flex items-start gap-3">
              <Calendar size={20} className="text-forest-emerald mt-0.5" />
              <div>
                <p className="text-sm text-gray-600">Date</p>
                <p className="font-medium text-gray-900">
                  {new Date(event.eventDate).toLocaleDateString()}
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <Clock size={20} className="text-forest-emerald mt-0.5" />
              <div>
                <p className="text-sm text-gray-600">Time</p>
                <p className="font-medium text-gray-900">
                  {event.startTime} - {event.endTime}
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <MapPin size={20} className="text-forest-emerald mt-0.5" />
              <div>
                <p className="text-sm text-gray-600">Mode</p>
                <p className="font-medium text-gray-900">{event.mode}</p>
              </div>
            </div>
            
            {event.venue && (
              <div className="flex items-start gap-3">
                <MapPin size={20} className="text-forest-emerald mt-0.5" />
                <div>
                  <p className="text-sm text-gray-600">Venue</p>
                  <p className="font-medium text-gray-900">{event.venue}</p>
                </div>
              </div>
            )}
          </div>
          
          <p className="text-center text-gray-600">
            Registration form is being configured. Please check back later.
          </p>
        </div>
      </div>
    </div>
  );
}
