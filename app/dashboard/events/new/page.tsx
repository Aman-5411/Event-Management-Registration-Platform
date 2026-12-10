'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Save } from 'lucide-react';
import BasicDetailsStep from '@/components/events/wizard/BasicDetailsStep';
import MediaStep from '@/components/events/wizard/MediaStep';
import TicketsStep from '@/components/events/wizard/TicketsStep';

type StepType = 'basic' | 'media' | 'tickets';

interface EventFormData {
  // Basic Details
  name: string;
  description: string;
  category: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  mode: 'ONLINE' | 'OFFLINE';
  venue: string;
  organizerName: string;
  contactEmail: string;
  contactPhone: string;
  maxCapacity: number;
  regStartDate: string;
  regEndDate: string;
  
  // Media
  bannerUrl: string;
  logoUrl: string;
  promoVideoUrl: string;
  galleryUrls: string[];
  
  // Tickets
  ticketCategories: Array<{
    name: string;
    description: string;
    quantity: number;
  }>;
}

const STEPS: { id: StepType; title: string; description: string }[] = [
  {
    id: 'basic',
    title: 'Basic Details',
    description: 'Event information and schedule',
  },
  {
    id: 'media',
    title: 'Media & Branding',
    description: 'Visuals and promotional content',
  },
  {
    id: 'tickets',
    title: 'Tickets & Registration',
    description: 'Ticket categories and capacity',
  },
];

export default function NewEventPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<StepType>('basic');
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState('');
  const [formData, setFormData] = useState<EventFormData>({
    name: '',
    description: '',
    category: '',
    eventDate: '',
    startTime: '',
    endTime: '',
    mode: 'OFFLINE',
    venue: '',
    organizerName: '',
    contactEmail: '',
    contactPhone: '',
    maxCapacity: 100,
    regStartDate: '',
    regEndDate: '',
    bannerUrl: '',
    logoUrl: '',
    promoVideoUrl: '',
    galleryUrls: [],
    ticketCategories: [
      { name: 'General', description: 'General admission', quantity: 100 },
    ],
  });
  
  const currentStepIndex = STEPS.findIndex((s) => s.id === currentStep);
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === STEPS.length - 1;
  
  const updateFormData = (data: Partial<EventFormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
    // Clear validation errors for updated fields
    setValidationErrors((prev) => {
      const updated = { ...prev };
      Object.keys(data).forEach(key => delete updated[key]);
      return updated;
    });
  };
  
  const validateBasicStep = (): boolean => {
    const errors: Record<string, string> = {};
    
    if (!formData.name || formData.name.trim().length < 3) {
      errors.name = 'Event name must be at least 3 characters';
    }
    if (!formData.description || formData.description.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters';
    }
    if (!formData.category) {
      errors.category = 'Category is required';
    }
    if (!formData.eventDate) {
      errors.eventDate = 'Event date is required';
    }
    if (!formData.startTime) {
      errors.startTime = 'Start time is required';
    }
    if (!formData.endTime) {
      errors.endTime = 'End time is required';
    }
    if (!formData.venue || formData.venue.trim().length < 1) {
      errors.venue = 'Venue/Platform is required';
    }
    if (!formData.organizerName || formData.organizerName.trim().length < 1) {
      errors.organizerName = 'Organizer name is required';
    }
    if (!formData.contactEmail) {
      errors.contactEmail = 'Contact email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
      errors.contactEmail = 'Invalid email address';
    }
    if (!formData.contactPhone || formData.contactPhone.trim().length < 10) {
      errors.contactPhone = 'Phone must be at least 10 characters';
    }
    if (!formData.maxCapacity || formData.maxCapacity < 1) {
      errors.maxCapacity = 'Capacity must be at least 1';
    }
    if (!formData.regStartDate) {
      errors.regStartDate = 'Registration start date is required';
    }
    if (!formData.regEndDate) {
      errors.regEndDate = 'Registration end date is required';
    }
    
    setValidationErrors(errors);
    setGeneralError('');
    return Object.keys(errors).length === 0;
  };
  
  const goToNextStep = () => {
    if (currentStep === 'basic') {
      // Validate basic step before proceeding
      if (!validateBasicStep()) {
        setGeneralError('Please fix the errors above before proceeding');
        return;
      }
    }
    
    if (!isLastStep) {
      setCurrentStep(STEPS[currentStepIndex + 1].id);
      setGeneralError('');
    }
  };
  
  const goToPreviousStep = () => {
    if (!isFirstStep) {
      setCurrentStep(STEPS[currentStepIndex - 1].id);
    }
  };
  
  const handleSaveDraft = async () => {
    setLoading(true);
    setValidationErrors({});
    setGeneralError('');
    
    try {
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, status: 'DRAFT' }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        // Display server validation errors
        if (data.details) {
          setValidationErrors(data.details);
          setGeneralError('Please fix the validation errors below');
        } else {
          setGeneralError(data.error || 'Failed to save draft');
        }
        return;
      }
      
      // Extract event ID from correct JSON path: { success: true, data: { event: { id } } }
      const eventId = data?.data?.event?.id;
      if (!eventId) {
        setGeneralError('Event created but ID is missing. Please refresh the dashboard.');
        router.push('/dashboard');
        return;
      }
      
      router.push(`/dashboard/events/${eventId}`);
    } catch (error) {
      setGeneralError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handlePublish = async () => {
    setLoading(true);
    setValidationErrors({});
    setGeneralError('');
    
    try {
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, status: 'PUBLISHED' }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        // Display server validation errors
        if (data.details) {
          setValidationErrors(data.details);
          setGeneralError('Please fix the validation errors below');
        } else {
          setGeneralError(data.error || 'Failed to publish event');
        }
        return;
      }
      
      // Extract event ID from correct JSON path: { success: true, data: { event: { id } } }
      const eventId = data?.data?.event?.id;
      if (!eventId) {
        setGeneralError('Event published but ID is missing. Please refresh the dashboard.');
        router.push('/dashboard');
        return;
      }
      
      router.push(`/dashboard/events/${eventId}`);
    } catch (error) {
      setGeneralError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-canvas">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button
            onClick={() => router.push('/dashboard')}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-heading font-bold text-gray-900">
            Create New Event
          </h1>
          <p className="text-gray-600 mt-2">
            Follow the steps to create your event
          </p>
        </div>
      </div>
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Step Indicator */}
        <div className="mb-8">
          <div className="flex items-center gap-2 md:gap-4">
            {STEPS.map((step, index) => {
              const isActive = step.id === currentStep;
              const isCompleted = index < currentStepIndex;
              
              return (
                <div
                  key={step.id}
                  className="flex-1 flex items-center min-w-0"
                >
                  <div className="flex items-center flex-1 min-w-0">
                    <div
                      className={`h-10 w-10 flex-shrink-0 rounded-full flex items-center justify-center font-semibold ${
                        isActive
                          ? 'bg-forest-emerald text-white'
                          : isCompleted
                          ? 'bg-forest-emerald text-white'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {index + 1}
                    </div>
                    <div className="ml-2 md:ml-3 flex-1 min-w-0 hidden sm:block">
                      <p
                        className={`text-sm font-medium truncate ${
                          isActive ? 'text-forest-emerald' : 'text-gray-900'
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="text-xs text-gray-500 truncate hidden md:block">{step.description}</p>
                    </div>
                  </div>
                  {index !== STEPS.length - 1 && (
                    <div
                      className={`h-0.5 w-6 md:w-12 flex-shrink-0 ml-2 md:ml-4 ${
                        isCompleted ? 'bg-forest-emerald' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Error Banner */}
        {generalError && (
          <div className="mb-6 p-4 bg-terracotta/10 border-2 border-terracotta rounded-lg">
            <p className="text-sm font-medium text-terracotta">{generalError}</p>
            {Object.keys(validationErrors).length > 0 && (
              <ul className="mt-2 ml-4 list-disc text-sm text-terracotta space-y-1">
                {Object.entries(validationErrors).map(([field, error]) => (
                  <li key={field}>
                    <span className="font-medium">{field}:</span> {Array.isArray(error) ? error[0] : error}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        
        {/* Step Content */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          {currentStep === 'basic' && (
            <BasicDetailsStep formData={formData} updateFormData={updateFormData} errors={validationErrors} />
          )}
          {currentStep === 'media' && (
            <MediaStep formData={formData} updateFormData={updateFormData} />
          )}
          {currentStep === 'tickets' && (
            <TicketsStep formData={formData} updateFormData={updateFormData} />
          )}
        </div>
        
        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between">
          <button
            onClick={goToPreviousStep}
            disabled={isFirstStep}
            className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            <ArrowLeft size={20} />
            Previous
          </button>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleSaveDraft}
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              <Save size={20} />
              Save Draft
            </button>
            
            {!isLastStep ? (
              <button
                onClick={goToNextStep}
                className="inline-flex items-center gap-2 px-6 py-3 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover transition-colors font-medium"
              >
                Next
                <ArrowRight size={20} />
              </button>
            ) : (
              <button
                onClick={handlePublish}
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-3 bg-terracotta text-white rounded-lg hover:bg-terracotta-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                Publish Event
                <ArrowRight size={20} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
