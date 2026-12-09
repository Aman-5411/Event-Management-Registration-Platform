'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  Loader2, Save, Calendar, Clock, MapPin, Users, 
  Plus, Trash2, ChevronUp, ChevronDown, AlertCircle 
} from 'lucide-react';
import EventWorkspaceNav from '@/components/events/EventWorkspaceNav';

interface TicketCategory {
  id?: string;
  name: string;
  description: string;
  quantity: number;
  registeredCount?: number;
  sortOrder: number;
}

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;
  
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'tickets'>('details');
  
  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [mode, setMode] = useState<'ONLINE' | 'OFFLINE'>('OFFLINE');
  const [venue, setVenue] = useState('');
  const [organizerName, setOrganizerName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [maxCapacity, setMaxCapacity] = useState(100);
  const [regStartDate, setRegStartDate] = useState('');
  const [regEndDate, setRegEndDate] = useState('');
  
  const [ticketCategories, setTicketCategories] = useState<TicketCategory[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  useEffect(() => {
    fetchEvent();
  }, [eventId]);
  
  const fetchEvent = async () => {
    try {
      const response = await fetch(`/api/events/${eventId}`);
      const data = await response.json();
      
      if (response.ok) {
        const evt = data.data.event;
        setEvent(evt);
        
        // Populate form
        setName(evt.name);
        setDescription(evt.description);
        setCategory(evt.category);
        setEventDate(new Date(evt.eventDate).toISOString().split('T')[0]);
        setStartTime(evt.startTime);
        setEndTime(evt.endTime);
        setMode(evt.mode);
        setVenue(evt.venue || '');
        setOrganizerName(evt.organizerName);
        setContactEmail(evt.contactEmail);
        setContactPhone(evt.contactPhone);
        setMaxCapacity(evt.maxCapacity);
        setRegStartDate(new Date(evt.regStartDate).toISOString().split('T')[0]);
        setRegEndDate(new Date(evt.regEndDate).toISOString().split('T')[0]);
        setTicketCategories(evt.ticketCategories || []);
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Failed to load event:', error);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };
  
  const handleSaveDetails = async () => {
    setErrors({});
    setSaving(true);
    
    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          category,
          eventDate,
          startTime,
          endTime,
          mode,
          venue: mode === 'ONLINE' ? null : venue,
          organizerName,
          contactEmail,
          contactPhone,
          maxCapacity,
          regStartDate,
          regEndDate,
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        alert('Event details updated successfully!');
        setEvent(data.data.event);
      } else {
        if (data.errors) {
          setErrors(data.errors);
        } else {
          alert(data.error || 'Failed to update event');
        }
      }
    } catch (error) {
      alert('Error updating event');
    } finally {
      setSaving(false);
    }
  };
  
  const handleSaveTickets = async () => {
    setErrors({});
    
    // Validate ticket categories
    const totalTickets = ticketCategories.reduce((sum, cat) => sum + cat.quantity, 0);
    if (totalTickets > maxCapacity) {
      alert(`Total ticket capacity (${totalTickets}) exceeds event max capacity (${maxCapacity})`);
      return;
    }
    
    // Validate that quantities aren't reduced below registered counts
    for (const cat of ticketCategories) {
      if (cat.registeredCount && cat.quantity < cat.registeredCount) {
        alert(`Cannot reduce "${cat.name}" quantity below ${cat.registeredCount} (current registrations)`);
        return;
      }
    }
    
    setSaving(true);
    
    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketCategories: ticketCategories.map((cat, index) => ({
            name: cat.name,
            description: cat.description,
            quantity: cat.quantity,
            sortOrder: index,
          })),
        }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        alert('Ticket categories updated successfully!');
        setEvent(data.data.event);
        setTicketCategories(data.data.event.ticketCategories);
      } else {
        alert(data.error || 'Failed to update tickets');
      }
    } catch (error) {
      alert('Error updating tickets');
    } finally {
      setSaving(false);
    }
  };
  
  const addTicketCategory = () => {
    setTicketCategories([
      ...ticketCategories,
      {
        name: `Category ${ticketCategories.length + 1}`,
        description: '',
        quantity: 50,
        registeredCount: 0,
        sortOrder: ticketCategories.length,
      },
    ]);
  };
  
  const removeTicketCategory = (index: number) => {
    const cat = ticketCategories[index];
    if (cat.registeredCount && cat.registeredCount > 0) {
      alert(`Cannot remove "${cat.name}" as it has ${cat.registeredCount} registered participants`);
      return;
    }
    
    setTicketCategories(ticketCategories.filter((_, i) => i !== index));
  };
  
  const moveTicketUp = (index: number) => {
    if (index === 0) return;
    const newCategories = [...ticketCategories];
    [newCategories[index - 1], newCategories[index]] = [newCategories[index], newCategories[index - 1]];
    setTicketCategories(newCategories);
  };
  
  const moveTicketDown = (index: number) => {
    if (index === ticketCategories.length - 1) return;
    const newCategories = [...ticketCategories];
    [newCategories[index], newCategories[index + 1]] = [newCategories[index + 1], newCategories[index]];
    setTicketCategories(newCategories);
  };
  
  const updateTicketCategory = (index: number, field: keyof TicketCategory, value: any) => {
    const newCategories = [...ticketCategories];
    (newCategories[index] as any)[field] = value;
    setTicketCategories(newCategories);
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-forest-emerald" />
      </div>
    );
  }
  
  if (!event) return null;
  
  return (
    <div className="min-h-screen bg-canvas">
      <EventWorkspaceNav eventId={eventId} eventName={event.name} currentPage="overview" />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold text-gray-900 mb-2">
            Edit Event
          </h1>
          <p className="text-gray-600">
            Update event details and ticket categories
          </p>
        </div>
        
        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('details')}
              className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'details'
                  ? 'border-forest-emerald text-forest-emerald'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Event Details
            </button>
            <button
              onClick={() => setActiveTab('tickets')}
              className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'tickets'
                  ? 'border-forest-emerald text-forest-emerald'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Ticket Categories
            </button>
          </div>
        </div>
        
        {/* Event Details Tab */}
        {activeTab === 'details' && (
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <form onSubmit={(e) => { e.preventDefault(); handleSaveDetails(); }} className="space-y-6">
              {/* Basic Info */}
              <div>
                <h3 className="text-lg font-heading font-semibold text-gray-900 mb-4">
                  Basic Information
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Event Name *
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 ${
                        errors.name ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-forest-emerald'
                      }`}
                      required
                    />
                    {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description *
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={4}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 resize-none ${
                        errors.description ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-forest-emerald'
                      }`}
                      required
                    />
                    {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category *
                    </label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="e.g., Technology, Workshop, Conference"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                      required
                    />
                  </div>
                </div>
              </div>
              
              {/* Date & Time */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-heading font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Calendar size={20} className="text-forest-emerald" />
                  Date & Time
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Event Date *
                    </label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Time *
                    </label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Time *
                    </label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                      required
                    />
                  </div>
                </div>
              </div>
              
              {/* Venue */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-heading font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <MapPin size={20} className="text-forest-emerald" />
                  Venue/Mode
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Event Mode *
                    </label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          value="OFFLINE"
                          checked={mode === 'OFFLINE'}
                          onChange={(e) => setMode(e.target.value as 'OFFLINE')}
                          className="h-4 w-4 text-forest-emerald focus:ring-forest-emerald"
                        />
                        <span className="text-gray-700">Offline</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          value="ONLINE"
                          checked={mode === 'ONLINE'}
                          onChange={(e) => setMode(e.target.value as 'ONLINE')}
                          className="h-4 w-4 text-forest-emerald focus:ring-forest-emerald"
                        />
                        <span className="text-gray-700">Online</span>
                      </label>
                    </div>
                  </div>
                  
                  {mode === 'OFFLINE' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Venue Address *
                      </label>
                      <textarea
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                        rows={2}
                        placeholder="Enter venue address"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald resize-none"
                        required
                      />
                    </div>
                  )}
                  
                  {mode === 'ONLINE' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Platform/Link
                      </label>
                      <input
                        type="text"
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                        placeholder="e.g., Zoom, Google Meet, Custom Link"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                      />
                    </div>
                  )}
                </div>
              </div>
              
              {/* Organizer Contact */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-heading font-semibold text-gray-900 mb-4">
                  Organizer Contact
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Organizer Name *
                    </label>
                    <input
                      type="text"
                      value={organizerName}
                      onChange={(e) => setOrganizerName(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contact Email *
                      </label>
                      <input
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contact Phone *
                      </label>
                      <input
                        type="tel"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Capacity & Registration */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-heading font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Users size={20} className="text-forest-emerald" />
                  Capacity & Registration Period
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Maximum Capacity *
                    </label>
                    <input
                      type="number"
                      value={maxCapacity}
                      onChange={(e) => setMaxCapacity(parseInt(e.target.value))}
                      min={event._count?.registrations || 1}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                      required
                    />
                    {event._count?.registrations > 0 && (
                      <p className="mt-1 text-sm text-gray-600">
                        Current registrations: {event._count.registrations}
                      </p>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Registration Start Date *
                      </label>
                      <input
                        type="date"
                        value={regStartDate}
                        onChange={(e) => setRegStartDate(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Registration End Date *
                      </label>
                      <input
                        type="date"
                        value={regEndDate}
                        onChange={(e) => setRegEndDate(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Submit Button */}
              <div className="flex justify-end gap-3 pt-6 border-t">
                <button
                  type="button"
                  onClick={() => router.push(`/dashboard/events/${eventId}`)}
                  className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        )}
        
        {/* Ticket Categories Tab */}
        {activeTab === 'tickets' && (
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-heading font-semibold text-gray-900">
                  Ticket Categories
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Manage ticket tiers and pricing for your event
                </p>
              </div>
              
              <button
                onClick={addTicketCategory}
                className="inline-flex items-center gap-2 px-4 py-2 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover transition-colors font-medium"
              >
                <Plus size={18} />
                Add Category
              </button>
            </div>
            
            {ticketCategories.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No ticket categories yet</p>
                <button
                  onClick={addTicketCategory}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover transition-colors font-medium"
                >
                  <Plus size={20} />
                  Create First Category
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-4 mb-6">
                  {ticketCategories.map((cat, index) => (
                    <div
                      key={index}
                      className="p-4 border-2 border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        {/* Reorder buttons */}
                        <div className="flex flex-col gap-1 mt-2">
                          <button
                            onClick={() => moveTicketUp(index)}
                            disabled={index === 0}
                            className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"
                          >
                            <ChevronUp size={16} />
                          </button>
                          <button
                            onClick={() => moveTicketDown(index)}
                            disabled={index === ticketCategories.length - 1}
                            className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"
                          >
                            <ChevronDown size={16} />
                          </button>
                        </div>
                        
                        {/* Category fields */}
                        <div className="flex-1 space-y-3">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Category Name *
                              </label>
                              <input
                                type="text"
                                value={cat.name}
                                onChange={(e) => updateTicketCategory(index, 'name', e.target.value)}
                                placeholder="e.g., General, Student, VIP"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                              />
                            </div>
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Quantity *
                              </label>
                              <input
                                type="number"
                                value={cat.quantity}
                                onChange={(e) => updateTicketCategory(index, 'quantity', parseInt(e.target.value))}
                                min={cat.registeredCount || 1}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                              />
                              {cat.registeredCount !== undefined && cat.registeredCount > 0 && (
                                <p className="text-xs text-gray-600 mt-1">
                                  {cat.registeredCount} already registered
                                </p>
                              )}
                            </div>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Description (optional)
                            </label>
                            <input
                              type="text"
                              value={cat.description}
                              onChange={(e) => updateTicketCategory(index, 'description', e.target.value)}
                              placeholder="Brief description of this ticket tier"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                            />
                          </div>
                        </div>
                        
                        {/* Delete button */}
                        <button
                          onClick={() => removeTicketCategory(index)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors mt-2"
                          title="Remove category"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Warning about total capacity */}
                {ticketCategories.reduce((sum, cat) => sum + cat.quantity, 0) > maxCapacity && (
                  <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
                    <div>
                      <p className="font-semibold text-orange-900">
                        Warning: Total tickets exceed event capacity
                      </p>
                      <p className="text-sm text-orange-700 mt-1">
                        Total tickets: {ticketCategories.reduce((sum, cat) => sum + cat.quantity, 0)} | 
                        Max capacity: {maxCapacity}
                      </p>
                    </div>
                  </div>
                )}
                
                {/* Submit Button */}
                <div className="flex justify-end gap-3 pt-6 border-t">
                  <button
                    type="button"
                    onClick={() => router.push(`/dashboard/events/${eventId}`)}
                    className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveTickets}
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                  >
                    {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                    Save Ticket Categories
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
