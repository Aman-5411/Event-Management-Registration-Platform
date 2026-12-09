'use client';

import { useState } from 'react';
import { Image, Video, Upload, X } from 'lucide-react';

interface MediaStepProps {
  formData: any;
  updateFormData: (data: any) => void;
}

export default function MediaStep({ formData, updateFormData }: MediaStepProps) {
  const [uploading, setUploading] = useState<string | null>(null);
  
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldName: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploading(fieldName);
    
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);
      
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formDataUpload,
      });
      
      const data = await response.json();
      
      if (response.ok) {
        if (fieldName === 'gallery') {
          updateFormData({
            galleryUrls: [...formData.galleryUrls, data.data.url],
          });
        } else {
          updateFormData({
            [fieldName]: data.data.url,
          });
        }
      } else {
        alert(data.error || 'Upload failed');
      }
    } catch (error) {
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(null);
    }
  };
  
  const removeGalleryImage = (index: number) => {
    updateFormData({
      galleryUrls: formData.galleryUrls.filter((_: string, i: number) => i !== index),
    });
  };
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
          Media & Branding
        </h2>
        <p className="text-gray-600">
          Add images and videos to make your event stand out
        </p>
      </div>
      
      {/* Banner Image */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Event Banner <span className="text-gray-400">(Recommended: 1920x1080px)</span>
        </label>
        {formData.bannerUrl ? (
          <div className="relative group">
            <img
              src={formData.bannerUrl}
              alt="Banner preview"
              className="w-full h-64 object-cover rounded-lg border-2 border-gray-200"
            />
            <button
              onClick={() => updateFormData({ bannerUrl: '' })}
              className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Image className="h-12 w-12 text-gray-400 mb-3" />
              <p className="mb-2 text-sm text-gray-500">
                {uploading === 'bannerUrl' ? 'Uploading...' : 'Click to upload banner image'}
              </p>
              <p className="text-xs text-gray-400">PNG, JPG, WebP up to 5MB</p>
            </div>
            <input
              type="file"
              className="hidden"
              accept="image/*"
              onChange={(e) => handleFileUpload(e, 'bannerUrl')}
              disabled={uploading === 'bannerUrl'}
            />
          </label>
        )}
      </div>
      
      {/* Logo */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Event Logo <span className="text-gray-400">(Optional, Recommended: 512x512px)</span>
        </label>
        <div className="flex items-center gap-4">
          {formData.logoUrl && (
            <div className="relative group">
              <img
                src={formData.logoUrl}
                alt="Logo preview"
                className="h-24 w-24 object-cover rounded-lg border-2 border-gray-200"
              />
              <button
                onClick={() => updateFormData({ logoUrl: '' })}
                className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={14} />
              </button>
            </div>
          )}
          <label className="flex flex-col items-center justify-center w-32 h-24 border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
            <Upload className="h-6 w-6 text-gray-400 mb-1" />
            <span className="text-xs text-gray-500">
              {uploading === 'logoUrl' ? 'Uploading...' : 'Upload Logo'}
            </span>
            <input
              type="file"
              className="hidden"
              accept="image/*"
              onChange={(e) => handleFileUpload(e, 'logoUrl')}
              disabled={uploading === 'logoUrl'}
            />
          </label>
        </div>
      </div>
      
      {/* Promo Video URL */}
      <div>
        <label htmlFor="promoVideoUrl" className="block text-sm font-medium text-gray-700 mb-2">
          Promo Video URL <span className="text-gray-400">(Optional, YouTube/Vimeo link)</span>
        </label>
        <div className="relative">
          <Video className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            id="promoVideoUrl"
            value={formData.promoVideoUrl}
            onChange={(e) => {
              const value = e.target.value.trim();
              // Validate: allow empty OR valid http/https URL
              if (value === '' || value.startsWith('http://') || value.startsWith('https://')) {
                updateFormData({ promoVideoUrl: value });
              }
            }}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
            placeholder="https://youtube.com/watch?v=... or leave empty"
          />
        </div>
        {formData.promoVideoUrl && !formData.promoVideoUrl.startsWith('http://') && !formData.promoVideoUrl.startsWith('https://') && (
          <p className="mt-1 text-sm text-terracotta">
            Please enter a valid URL starting with http:// or https://
          </p>
        )}
      </div>
      
      {/* Gallery */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Event Gallery <span className="text-gray-400">(Optional, up to 6 images)</span>
        </label>
        <div className="grid grid-cols-3 gap-4">
          {formData.galleryUrls.map((url: string, index: number) => (
            <div key={index} className="relative group">
              <img
                src={url}
                alt={`Gallery ${index + 1}`}
                className="w-full h-32 object-cover rounded-lg border-2 border-gray-200"
              />
              <button
                onClick={() => removeGalleryImage(index)}
                className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={14} />
              </button>
            </div>
          ))}
          
          {formData.galleryUrls.length < 6 && (
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
              <Upload className="h-6 w-6 text-gray-400 mb-1" />
              <span className="text-xs text-gray-500">
                {uploading === 'gallery' ? 'Uploading...' : 'Add Image'}
              </span>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, 'gallery')}
                disabled={uploading === 'gallery'}
              />
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
