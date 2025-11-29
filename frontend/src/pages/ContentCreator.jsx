import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Sparkles, 
  FileText, 
  MapPin, 
  Lightbulb,
  Copy,
  Check,
  Loader2,
  ChevronDown,
  Save
} from 'lucide-react'
import api from '../utils/api'
import { contentTypes, platforms } from '../utils/helpers'
import toast from 'react-hot-toast'

const tabs = [
  { id: 'script', label: 'Script Generator', icon: FileText },
  { id: 'location', label: 'Location Ideas', icon: MapPin },
  { id: 'ideas', label: 'Content Ideas', icon: Lightbulb },
]

export default function ContentCreator() {
  const [activeTab, setActiveTab] = useState('script')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  
  const [scriptForm, setScriptForm] = useState({
    topic: '',
    content_type: '',
    target_platform: '',
    duration: '',
    tone: '',
    target_audience: '',
    additional_notes: ''
  })
  const [scriptResult, setScriptResult] = useState(null)
  
  const [locationForm, setLocationForm] = useState({
    content_type: '',
    theme: '',
    city: '',
    indoor_outdoor: ''
  })
  const [locationResult, setLocationResult] = useState(null)
  
  const [ideasForm, setIdeasForm] = useState({
    niche: '',
    platform: '',
    trending_topics: '',
    count: 5
  })
  const [ideasResult, setIdeasResult] = useState(null)

  const handleGenerateScript = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await api.post('/api/content/generate-script', scriptForm)
      setScriptResult(response.data)
      
      // Auto-save to activity (full script)
      await api.post('/api/content/activity', {
        activity_type: 'script',
        title: scriptForm.topic,
        description: `${scriptForm.content_type} for ${scriptForm.target_platform}`,
        content: JSON.stringify(response.data)
      }).catch(() => {})
      
      toast.success('Script generated successfully!')
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to generate script')
    } finally {
      setLoading(false)
    }
  }

  const handleGetLocations = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await api.post('/api/content/location-suggestions', locationForm)
      setLocationResult(response.data)
      
      // Auto-save to activity (full locations)
      await api.post('/api/content/activity', {
        activity_type: 'location',
        title: `Location suggestions for ${locationForm.content_type}`,
        description: locationForm.theme,
        content: JSON.stringify(response.data)
      }).catch(() => {})
      
      toast.success('Location suggestions ready!')
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to get locations')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateIdeas = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await api.post('/api/content/generate-ideas', null, { params: ideasForm })
      setIdeasResult(response.data.ideas)
      
      // Auto-save to activity (full ideas)
      await api.post('/api/content/activity', {
        activity_type: 'idea',
        title: `Content ideas for ${ideasForm.niche}`,
        description: `Platform: ${ideasForm.platform}`,
        content: JSON.stringify(response.data.ideas)
      }).catch(() => {})
      
      toast.success('Ideas generated!')
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to generate ideas')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSaveIdea = async (idea) => {
    try {
      await api.post('/api/content/ideas', {
        title: idea.title,
        description: idea.description,
        content_type: ideasForm.niche,
        target_platform: ideasForm.platform
      })
      toast.success('Idea saved!')
    } catch (error) {
      toast.error('Failed to save idea')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Content Creator</h1>
        <p className="text-gray-600 dark:text-gray-400">AI-powered tools to help you create amazing content</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              flex items-center gap-2 px-4 py-3 rounded-xl font-medium whitespace-nowrap transition-all
              ${activeTab === tab.id 
                ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-lg' 
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }
            `}
          >
            <tab.icon className="w-5 h-5" />
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'script' && (
          <motion.div
            key="script"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Generate Script</h2>
              <form onSubmit={handleGenerateScript} className="space-y-4">
                <div>
                  <label className="label">Topic / Title</label>
                  <input
                    type="text"
                    value={scriptForm.topic}
                    onChange={(e) => setScriptForm({ ...scriptForm, topic: e.target.value })}
                    className="input-field"
                    placeholder="e.g., How to start a YouTube channel in 2024"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Content Type</label>
                    <select
                      value={scriptForm.content_type}
                      onChange={(e) => setScriptForm({ ...scriptForm, content_type: e.target.value })}
                      className="input-field"
                      required
                    >
                      <option value="">Select type</option>
                      {contentTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Platform</label>
                    <select
                      value={scriptForm.target_platform}
                      onChange={(e) => setScriptForm({ ...scriptForm, target_platform: e.target.value })}
                      className="input-field"
                      required
                    >
                      <option value="">Select platform</option>
                      {platforms.map(platform => (
                        <option key={platform} value={platform}>{platform}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Duration</label>
                    <input
                      type="text"
                      value={scriptForm.duration}
                      onChange={(e) => setScriptForm({ ...scriptForm, duration: e.target.value })}
                      className="input-field"
                      placeholder="e.g., 5-10 minutes"
                    />
                  </div>
                  <div>
                    <label className="label">Tone</label>
                    <select
                      value={scriptForm.tone}
                      onChange={(e) => setScriptForm({ ...scriptForm, tone: e.target.value })}
                      className="input-field"
                    >
                      <option value="">Select tone</option>
                      <option value="Educational">Educational</option>
                      <option value="Funny / Comedic">Funny / Comedic</option>
                      <option value="Inspirational">Inspirational</option>
                      <option value="Casual">Casual</option>
                      <option value="Professional">Professional</option>
                      <option value="Storytelling">Storytelling</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="label">Target Audience</label>
                  <input
                    type="text"
                    value={scriptForm.target_audience}
                    onChange={(e) => setScriptForm({ ...scriptForm, target_audience: e.target.value })}
                    className="input-field"
                    placeholder="e.g., College students interested in tech"
                  />
                </div>

                <div>
                  <label className="label">Additional Notes</label>
                  <textarea
                    value={scriptForm.additional_notes}
                    onChange={(e) => setScriptForm({ ...scriptForm, additional_notes: e.target.value })}
                    className="input-field min-h-[80px] resize-none"
                    placeholder="Any specific points to cover or style preferences..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary inline-flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )}
                  Generate Script
                </button>
              </form>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Generated Script</h2>
                {scriptResult && (
                  <button
                    onClick={() => handleCopy(scriptResult.script)}
                    className="btn-ghost inline-flex items-center gap-2"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    Copy
                  </button>
                )}
              </div>

              {scriptResult ? (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">Script</h3>
                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 max-h-[300px] overflow-y-auto">
                      <pre className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300 font-sans">
                        {scriptResult.script}
                      </pre>
                    </div>
                  </div>

                  {scriptResult.title_suggestions?.length > 0 && (
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white mb-2">Title Ideas</h3>
                      <div className="space-y-2">
                        {scriptResult.title_suggestions.map((title, i) => (
                          <div key={i} className="flex items-center justify-between bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                            <span className="text-sm text-gray-700 dark:text-gray-300">{title}</span>
                            <button onClick={() => handleCopy(title)} className="text-primary-500 hover:text-primary-600">
                              <Copy className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {scriptResult.hashtag_suggestions?.length > 0 && (
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white mb-2">Hashtags</h3>
                      <div className="flex flex-wrap gap-2">
                        {scriptResult.hashtag_suggestions.map((tag, i) => (
                          <button
                            key={i}
                            onClick={() => handleCopy(tag)}
                            className="text-sm bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-3 py-1 rounded-full hover:bg-primary-200 dark:hover:bg-primary-900/50 transition-colors"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {scriptResult.tips?.length > 0 && (
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white mb-2">Production Tips</h3>
                      <ul className="space-y-2">
                        {scriptResult.tips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <span className="text-primary-500">•</span>
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    Fill in the details and generate your script
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'location' && (
          <motion.div
            key="location"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Location Suggestions</h2>
              <form onSubmit={handleGetLocations} className="space-y-4">
                <div>
                  <label className="label">Content Type</label>
                  <select
                    value={locationForm.content_type}
                    onChange={(e) => setLocationForm({ ...locationForm, content_type: e.target.value })}
                    className="input-field"
                    required
                  >
                    <option value="">Select type</option>
                    {contentTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label">Theme / Vibe</label>
                  <input
                    type="text"
                    value={locationForm.theme}
                    onChange={(e) => setLocationForm({ ...locationForm, theme: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Cozy, Aesthetic, Urban, Nature"
                    required
                  />
                </div>

                <div>
                  <label className="label">City (Optional)</label>
                  <input
                    type="text"
                    value={locationForm.city}
                    onChange={(e) => setLocationForm({ ...locationForm, city: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Los Angeles, London"
                  />
                </div>

                <div>
                  <label className="label">Preference</label>
                  <select
                    value={locationForm.indoor_outdoor}
                    onChange={(e) => setLocationForm({ ...locationForm, indoor_outdoor: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Any</option>
                    <option value="indoor">Indoor</option>
                    <option value="outdoor">Outdoor</option>
                    <option value="both">Both</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary inline-flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <MapPin className="w-5 h-5" />
                  )}
                  Get Suggestions
                </button>
              </form>
            </div>

            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Suggested Locations</h2>

              {locationResult ? (
                <div className="space-y-4">
                  {locationResult.locations?.map((loc, i) => (
                    <div key={i} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-gray-900 dark:text-white">{loc.name}</h3>
                        <span className="text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-2 py-1 rounded-full">
                          {loc.type}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{loc.description}</p>
                      <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 dark:text-gray-400">
                        {loc.best_time && <div><strong>Best time:</strong> {loc.best_time}</div>}
                        {loc.lighting_notes && <div><strong>Lighting:</strong> {loc.lighting_notes}</div>}
                        {loc.vibe && <div className="col-span-2"><strong>Vibe:</strong> {loc.vibe}</div>}
                      </div>
                    </div>
                  ))}

                  {locationResult.tips?.length > 0 && (
                    <div className="mt-6">
                      <h3 className="font-medium text-gray-900 dark:text-white mb-2">Filming Tips</h3>
                      <ul className="space-y-2">
                        {locationResult.tips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <span className="text-primary-500">•</span>
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <MapPin className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    Describe your content and get location ideas
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'ideas' && (
          <motion.div
            key="ideas"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Generate Ideas</h2>
              <form onSubmit={handleGenerateIdeas} className="space-y-4">
                <div>
                  <label className="label">Niche / Topic</label>
                  <input
                    type="text"
                    value={ideasForm.niche}
                    onChange={(e) => setIdeasForm({ ...ideasForm, niche: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Tech Reviews, College Life, Fitness"
                    required
                  />
                </div>

                <div>
                  <label className="label">Platform</label>
                  <select
                    value={ideasForm.platform}
                    onChange={(e) => setIdeasForm({ ...ideasForm, platform: e.target.value })}
                    className="input-field"
                    required
                  >
                    <option value="">Select platform</option>
                    {platforms.map(platform => (
                      <option key={platform} value={platform}>{platform}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label">Trending Topics (Optional)</label>
                  <input
                    type="text"
                    value={ideasForm.trending_topics}
                    onChange={(e) => setIdeasForm({ ...ideasForm, trending_topics: e.target.value })}
                    className="input-field"
                    placeholder="e.g., AI, Sustainability, Gen Z trends"
                  />
                </div>

                <div>
                  <label className="label">Number of Ideas</label>
                  <select
                    value={ideasForm.count}
                    onChange={(e) => setIdeasForm({ ...ideasForm, count: parseInt(e.target.value) })}
                    className="input-field"
                  >
                    <option value={3}>3 ideas</option>
                    <option value={5}>5 ideas</option>
                    <option value={7}>7 ideas</option>
                    <option value={10}>10 ideas</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary inline-flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Lightbulb className="w-5 h-5" />
                  )}
                  Generate Ideas
                </button>
              </form>
            </div>

            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Content Ideas</h2>

              {ideasResult?.length > 0 ? (
                <div className="space-y-4">
                  {ideasResult.map((idea, i) => (
                    <div key={i} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-gray-900 dark:text-white">{idea.title}</h3>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            idea.difficulty === 'easy' ? 'bg-green-100 text-green-600' :
                            idea.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                            'bg-red-100 text-red-600'
                          }`}>
                            {idea.difficulty}
                          </span>
                          <button
                            onClick={() => handleSaveIdea(idea)}
                            className="p-1 text-gray-400 hover:text-primary-500 transition-colors"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{idea.description}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        <strong>Viral potential:</strong> {idea.viral_potential}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Lightbulb className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    Enter your niche and get content ideas
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
