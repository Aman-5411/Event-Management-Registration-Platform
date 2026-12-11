'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  Palette, Eye, Save, Loader2, ChevronUp, ChevronDown, 
  Trash2, Plus, Eye as EyeIcon, EyeOff, Monitor, Smartphone 
} from 'lucide-react';
import { 
  LandingPageConfig, 
  DEFAULT_LANDING_CONFIG, 
  COLOR_PRESETS, 
  FONT_PAIRINGS,
  LandingSection,
} from '@/lib/builder-types';
import LandingPageRenderer from '@/components/event/LandingPageRenderer';
import EventWorkspaceNav from '@/components/events/EventWorkspaceNav';
import { normalizeLandingConfig } from '@/lib/form-utils';

export default function LandingPageBuilderPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;
  
  const [event, setEvent] = useState<any>(null);
  const [config, setConfig] = useState<LandingPageConfig>(DEFAULT_LANDING_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [activeTab, setActiveTab] = useState<'template' | 'appearance' | 'sections'>('template');
  
  // Load event data
  useEffect(() => {
    fetchEvent();
  }, [eventId]);
  
  const fetchEvent = async () => {
    try {
      const response = await fetch(`/api/events/${eventId}`);
      const data = await response.json();
      
      if (response.ok) {
        setEvent(data.data.event);
        const normalizedConfig = normalizeLandingConfig(data.data.event.landingConfig);
        if (normalizedConfig) {
          setConfig(normalizedConfig as LandingPageConfig);
        }
      }
    } catch (error) {
      console.error('Failed to load event:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ landingConfig: config }),
      });
      
      if (response.ok) {
        setHasUnsavedChanges(false);
        alert('Landing page saved successfully!');
      } else {
        alert('Failed to save landing page');
      }
    } catch (error) {
      alert('Error saving landing page');
    } finally {
      setSaving(false);
    }
  };
  
  const updateConfig = (updates: Partial<LandingPageConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }));
    setHasUnsavedChanges(true);
  };
  
  const updateHero = (updates: Partial<typeof config.hero>) => {
    setConfig((prev) => ({ ...prev, hero: { ...prev.hero, ...updates } }));
    setHasUnsavedChanges(true);
  };
  
  const updateTheme = (updates: Partial<typeof config.theme>) => {
    setConfig((prev) => ({ ...prev, theme: { ...prev.theme, ...updates } }));
    setHasUnsavedChanges(true);
  };
  
  const updateSection = (sectionId: string, updates: Partial<LandingSection>) => {
    setConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, ...updates } : s
      ),
    }));
    setHasUnsavedChanges(true);
  };
  
  const toggleSectionVisibility = (sectionId: string) => {
    updateSection(sectionId, { 
      visible: !config.sections.find((s) => s.id === sectionId)?.visible 
    });
  };
  
  const moveSectionUp = (index: number) => {
    if (index === 0) return;
    const newSections = [...config.sections];
    [newSections[index - 1], newSections[index]] = [newSections[index], newSections[index - 1]];
    newSections.forEach((s, i) => s.order = i);
    updateConfig({ sections: newSections });
  };
  
  const moveSectionDown = (index: number) => {
    if (index === config.sections.length - 1) return;
    const newSections = [...config.sections];
    [newSections[index], newSections[index + 1]] = [newSections[index + 1], newSections[index]];
    newSections.forEach((s, i) => s.order = i);
    updateConfig({ sections: newSections });
  };
  
  // HTML5 Drag and Drop
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };
  
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    
    const newSections = [...config.sections];
    const draggedSection = newSections[draggedIndex];
    newSections.splice(draggedIndex, 1);
    newSections.splice(index, 0, draggedSection);
    newSections.forEach((s, i) => s.order = i);
    
    setConfig((prev) => ({ ...prev, sections: newSections }));
    setDraggedIndex(index);
  };
  
  const handleDragEnd = () => {
    setDraggedIndex(null);
    setHasUnsavedChanges(true);
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-forest-emerald" />
      </div>
    );
  }
  
  if (!event) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">Event Not Found</h2>
          <button
            onClick={() => router.push('/dashboard')}
            className="text-forest-emerald hover:underline"
          >
            Go back to dashboard
          </button>
        </div>
      </div>
    );
  }
  
  if (previewMode) {
    return (
      <div className="min-h-screen bg-gray-100">
        {/* Preview Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setPreviewMode(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Back to Editor
            </button>
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewportMode('desktop')}
                className={`p-2 rounded ${
                  viewportMode === 'desktop'
                    ? 'bg-white text-forest-emerald shadow-sm'
                    : 'text-gray-600'
                }`}
              >
                <Monitor size={20} />
              </button>
              <button
                onClick={() => setViewportMode('mobile')}
                className={`p-2 rounded ${
                  viewportMode === 'mobile'
                    ? 'bg-white text-forest-emerald shadow-sm'
                    : 'text-gray-600'
                }`}
              >
                <Smartphone size={20} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Preview Content */}
        <div className={`mx-auto transition-all ${
          viewportMode === 'mobile' ? 'max-w-[375px]' : 'w-full'
        }`}>
          <LandingPageRenderer config={config} eventData={event} previewMode />
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-canvas">
      <EventWorkspaceNav eventId={eventId} eventName={event.name} currentPage="builder" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-heading font-bold text-gray-900">
              Landing Page Builder
            </h1>
            <p className="text-gray-600 mt-2">
              Customize your event's landing page design and content
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            {hasUnsavedChanges && (
              <span className="text-sm text-terracotta font-medium">
                Unsaved changes
              </span>
            )}
            <button
              onClick={() => setPreviewMode(true)}
              className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
            >
              <Eye size={20} />
              Preview
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !hasUnsavedChanges}
              className="inline-flex items-center gap-2 px-6 py-3 bg-forest-emerald text-white rounded-lg hover:bg-forest-emerald-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {saving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
              Save Changes
            </button>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('template')}
              className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'template'
                  ? 'border-forest-emerald text-forest-emerald'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Template & Hero
            </button>
            <button
              onClick={() => setActiveTab('appearance')}
              className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'appearance'
                  ? 'border-forest-emerald text-forest-emerald'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Palette size={18} className="inline mr-2" />
              Appearance
            </button>
            <button
              onClick={() => setActiveTab('sections')}
              className={`px-6 py-3 font-medium transition-colors border-b-2 ${
                activeTab === 'sections'
                  ? 'border-forest-emerald text-forest-emerald'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Sections
            </button>
          </div>
        </div>
        
        {/* Template Tab */}
        {activeTab === 'template' && (
          <div className="bg-white rounded-xl p-6 border border-gray-200 space-y-6">
            <div>
              <h3 className="text-lg font-heading font-semibold text-gray-900 mb-4">
                Choose Template
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => updateConfig({ template: 'editorial-classic' })}
                  className={`p-6 border-2 rounded-lg text-left transition-all ${
                    config.template === 'editorial-classic'
                      ? 'border-forest-emerald bg-forest-emerald-soft'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <h4 className="font-semibold text-gray-900 mb-2">Editorial Classic</h4>
                  <p className="text-sm text-gray-600">
                    Traditional layout with centered hero and elegant typography
                  </p>
                </button>
                
                <button
                  onClick={() => updateConfig({ template: 'modern-split-hero' })}
                  className={`p-6 border-2 rounded-lg text-left transition-all ${
                    config.template === 'modern-split-hero'
                      ? 'border-forest-emerald bg-forest-emerald-soft'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <h4 className="font-semibold text-gray-900 mb-2">Modern Split Hero</h4>
                  <p className="text-sm text-gray-600">
                    Contemporary design with split-screen hero section
                  </p>
                </button>
              </div>
            </div>
            
            {/* Hero Editor */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-heading font-semibold text-gray-900 mb-4">
                Hero Section
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Page Heading
                  </label>
                  <input
                    type="text"
                    value={config.hero.heading}
                    onChange={(e) => updateHero({ heading: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                    placeholder="Your Event Name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={config.hero.subtitle}
                    onChange={(e) => updateHero({ subtitle: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                    placeholder="Join us for an unforgettable experience"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={config.hero.description}
                    onChange={(e) => updateHero({ description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald resize-none"
                    placeholder="Describe your event..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Highlights (comma separated)
                  </label>
                  <input
                    type="text"
                    value={config.hero.highlights.join(', ')}
                    onChange={(e) => updateHero({ highlights: e.target.value.split(',').map(h => h.trim()) })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-emerald"
                    placeholder="Expert Speakers, Networking, Workshops"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Appearance Tab */}
        {activeTab === 'appearance' && (
          <div className="bg-white rounded-xl p-6 border border-gray-200 space-y-6">
            <div>
              <h3 className="text-lg font-heading font-semibold text-gray-900 mb-4">
                Color Scheme
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => updateTheme({ primaryColor: preset.primary, secondaryColor: preset.secondary })}
                    className={`p-4 border-2 rounded-lg text-left transition-all ${
                      config.theme.primaryColor === preset.primary
                        ? 'border-forest-emerald'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex gap-2 mb-2">
                      <div
                        className="h-8 w-8 rounded"
                        style={{ backgroundColor: preset.primary }}
                      />
                      <div
                        className="h-8 w-8 rounded"
                        style={{ backgroundColor: preset.secondary }}
                      />
                    </div>
                    <p className="text-sm font-medium text-gray-900">{preset.name}</p>
                  </button>
                ))}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Primary Color
                  </label>
                  <input
                    type="color"
                    value={config.theme.primaryColor}
                    onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                    className="h-12 w-full rounded-lg border border-gray-300 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Secondary Color
                  </label>
                  <input
                    type="color"
                    value={config.theme.secondaryColor}
                    onChange={(e) => updateTheme({ secondaryColor: e.target.value })}
                    className="h-12 w-full rounded-lg border border-gray-300 cursor-pointer"
                  />
                </div>
              </div>
            </div>
            
            <div className="border-t pt-6">
              <h3 className="text-lg font-heading font-semibold text-gray-900 mb-4">
                Font Pairing
              </h3>
              <div className="space-y-3">
                {FONT_PAIRINGS.map((pairing) => (
                  <button
                    key={pairing.name}
                    onClick={() => updateTheme({ fontHeading: pairing.heading, fontBody: pairing.body })}
                    className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                      config.theme.fontHeading === pairing.heading
                        ? 'border-forest-emerald bg-forest-emerald-soft'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <p className="font-semibold text-gray-900 mb-1">{pairing.name}</p>
                    <p className="text-sm text-gray-600">
                      Heading: {pairing.heading} • Body: {pairing.body}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {/* Sections Tab */}
        {activeTab === 'sections' && (
          <div className="bg-white rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-heading font-semibold text-gray-900 mb-4">
              Manage Sections
            </h3>
            <p className="text-gray-600 mb-6">
              Reorder, show/hide, and customize sections. Drag to reorder or use arrow buttons.
            </p>
            
            <div className="space-y-3">
              {config.sections.map((section, index) => (
                <div
                  key={section.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`p-4 border-2 rounded-lg cursor-move transition-all ${
                    draggedIndex === index
                      ? 'border-forest-emerald bg-forest-emerald-soft'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="flex flex-col gap-1">
                        <button
                          onClick={() => moveSectionUp(index)}
                          disabled={index === 0}
                          className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"
                        >
                          <ChevronUp size={16} />
                        </button>
                        <button
                          onClick={() => moveSectionDown(index)}
                          disabled={index === config.sections.length - 1}
                          className="p-1 rounded hover:bg-gray-100 disabled:opacity-30"
                        >
                          <ChevronDown size={16} />
                        </button>
                      </div>
                      
                      <div className="flex-1">
                        <input
                          type="text"
                          value={section.title}
                          onChange={(e) => updateSection(section.id, { title: e.target.value })}
                          className="font-medium text-gray-900 bg-transparent border-0 focus:outline-none focus:ring-0 w-full"
                        />
                        <p className="text-sm text-gray-500 capitalize">{section.type.replace('-', ' ')}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleSectionVisibility(section.id)}
                        className={`p-2 rounded transition-colors ${
                          section.visible
                            ? 'text-forest-emerald bg-forest-emerald-soft'
                            : 'text-gray-400 bg-gray-100'
                        }`}
                      >
                        {section.visible ? <EyeIcon size={18} /> : <EyeOff size={18} />}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
