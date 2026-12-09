import { Calendar, Clock, MapPin, User, Mail, Phone, Users } from 'lucide-react';

interface BasicDetailsStepProps {
  formData: any;
  updateFormData: (data: any) => void;
}

export default function BasicDetailsStep({
  formData,
  updateFormData,
}: BasicDetailsStepProps) {
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    updateFormData({
      [name]: type === 'number' ? parseInt(value) || 0 : value,
    });
  };
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
          Basic Event Details
        </h2>
        <p className="text-gray-600">
          Provide the essential information about your event
        </p>
      </div>
      
      {/* Event Name */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
          Event Name *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
          placeholder="e.g., Tech Conference 2026"
          required
        />
      </div>
      
      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
          Description *
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={4}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald resize-none"
          placeholder="Describe your event, what attendees can expect, and why they should join..."
          required
        />
      </div>
      
      {/* Category */}
      <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
          Category *
        </label>
        <select
          id="category"
          name="category"
          value={formData.category}
          onChange={handleChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
          required
        >
          <option value="">Select a category</option>
          <option value="Conference">Conference</option>
          <option value="Workshop">Workshop</option>
          <option value="Seminar">Seminar</option>
          <option value="Meetup">Meetup</option>
          <option value="Hackathon">Hackathon</option>
          <option value="Webinar">Webinar</option>
          <option value="Concert">Concert</option>
          <option value="Sports">Sports</option>
          <option value="Festival">Festival</option>
          <option value="Other">Other</option>
        </select>
      </div>
      
      {/* Date and Time */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="eventDate" className="block text-sm font-medium text-gray-700 mb-2">
            Event Date *
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="date"
              id="eventDate"
              name="eventDate"
              value={formData.eventDate}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
              required
            />
          </div>
        </div>
        
        <div>
          <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-2">
            Start Time *
          </label>
          <div className="relative">
            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="time"
              id="startTime"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
              required
            />
          </div>
        </div>
        
        <div>
          <label htmlFor="endTime" className="block text-sm font-medium text-gray-700 mb-2">
            End Time *
          </label>
          <div className="relative">
            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="time"
              id="endTime"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
              required
            />
          </div>
        </div>
      </div>
      
      {/* Mode */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Event Mode *
        </label>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="mode"
              value="OFFLINE"
              checked={formData.mode === 'OFFLINE'}
              onChange={handleChange}
              className="h-4 w-4 text-forest-emerald focus:ring-forest-emerald"
            />
            <span className="text-sm text-gray-700">Offline (In-person)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="mode"
              value="ONLINE"
              checked={formData.mode === 'ONLINE'}
              onChange={handleChange}
              className="h-4 w-4 text-forest-emerald focus:ring-forest-emerald"
            />
            <span className="text-sm text-gray-700">Online (Virtual)</span>
          </label>
        </div>
      </div>
      
      {/* Venue */}
      <div>
        <label htmlFor="venue" className="block text-sm font-medium text-gray-700 mb-2">
          {formData.mode === 'ONLINE' ? 'Platform/Link' : 'Venue Address'} *
        </label>
        <div className="relative">
          <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
          <textarea
            id="venue"
            name="venue"
            value={formData.venue}
            onChange={handleChange}
            rows={2}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald resize-none"
            placeholder={
              formData.mode === 'ONLINE'
                ? 'e.g., Zoom, Microsoft Teams, or meeting link'
                : 'e.g., 123 Main St, City, State, ZIP'
            }
            required
          />
        </div>
      </div>
      
      {/* Organizer Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="organizerName" className="block text-sm font-medium text-gray-700 mb-2">
            Organizer Name *
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              id="organizerName"
              name="organizerName"
              value={formData.organizerName}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
              placeholder="Contact person"
              required
            />
          </div>
        </div>
        
        <div>
          <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-700 mb-2">
            Contact Email *
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="email"
              id="contactEmail"
              name="contactEmail"
              value={formData.contactEmail}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
              placeholder="contact@example.com"
              required
            />
          </div>
        </div>
        
        <div>
          <label htmlFor="contactPhone" className="block text-sm font-medium text-gray-700 mb-2">
            Contact Phone *
          </label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="tel"
              id="contactPhone"
              name="contactPhone"
              value={formData.contactPhone}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
              placeholder="+1 (555) 000-0000"
              required
            />
          </div>
        </div>
      </div>
      
      {/* Capacity and Registration Window */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="maxCapacity" className="block text-sm font-medium text-gray-700 mb-2">
            Max Capacity *
          </label>
          <div className="relative">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="number"
              id="maxCapacity"
              name="maxCapacity"
              value={formData.maxCapacity}
              onChange={handleChange}
              min="1"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
              placeholder="100"
              required
            />
          </div>
        </div>
        
        <div>
          <label htmlFor="regStartDate" className="block text-sm font-medium text-gray-700 mb-2">
            Registration Opens *
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="date"
              id="regStartDate"
              name="regStartDate"
              value={formData.regStartDate}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
              required
            />
          </div>
        </div>
        
        <div>
          <label htmlFor="regEndDate" className="block text-sm font-medium text-gray-700 mb-2">
            Registration Closes *
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="date"
              id="regEndDate"
              name="regEndDate"
              value={formData.regEndDate}
              onChange={handleChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
              required
            />
          </div>
        </div>
      </div>
    </div>
  );
}
