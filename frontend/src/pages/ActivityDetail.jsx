import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  ArrowLeft, 
  Trash2, 
  Copy, 
  Check,
  FileText,
  MapPin,
  Lightbulb
} from 'lucide-react'
import api from '../utils/api'
import toast from 'react-hot-toast'

const activityIcons = {
  script: FileText,
  location: MapPin,
  idea: Lightbulb
}

export default function ActivityDetail() {
  const { activityId } = useParams()
  const navigate = useNavigate()
  const [activity, setActivity] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetchActivity()
  }, [activityId])

  const fetchActivity = async () => {
    try {
      const response = await api.get(`/api/content/activities/${activityId}`)
      setActivity(response.data)
    } catch (error) {
      toast.error('Failed to load activity')
      navigate('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    if (!activity?.content) return
    
    try {
      const content = JSON.parse(activity.content)
      let textToCopy = ''
      
      if (activity.activity_type === 'script') {
        textToCopy = content.script || JSON.stringify(content, null, 2)
      } else {
        textToCopy = JSON.stringify(content, null, 2)
      }
      
      navigator.clipboard.writeText(textToCopy)
      setCopied(true)
      toast.success('Copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      navigator.clipboard.writeText(activity.content)
      setCopied(true)
      toast.success('Copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this activity?')) return
    
    setDeleting(true)
    try {
      await api.delete(`/api/content/activities/${activityId}`)
      toast.success('Activity deleted!')
      navigate('/dashboard')
    } catch (error) {
      toast.error('Failed to delete activity')
    } finally {
      setDeleting(false)
    }
  }

  const renderContent = () => {
    if (!activity?.content) return null

    try {
      const parsed = JSON.parse(activity.content)

      if (activity.activity_type === 'script') {
        return (
          <div className="space-y-6">
            {parsed.script && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Script</h3>
                <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-xl whitespace-pre-wrap break-words text-gray-700 dark:text-gray-300 max-h-96 overflow-y-auto">
                  {parsed.script}
                </div>
              </div>
            )}
            
            {parsed.title_suggestions && parsed.title_suggestions.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Title Suggestions</h3>
                <div className="space-y-2">
                  {parsed.title_suggestions.map((title, i) => (
                    <div key={i} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-300">
                      {i + 1}. {title}
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {parsed.hashtag_suggestions && parsed.hashtag_suggestions.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Hashtags</h3>
                <div className="flex flex-wrap gap-2">
                  {parsed.hashtag_suggestions.map((tag, i) => (
                    <span key={i} className="px-3 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 rounded-full text-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {parsed.tips && parsed.tips.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Production Tips</h3>
                <div className="space-y-2">
                  {parsed.tips.map((tip, i) => (
                    <div key={i} className="flex gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <span className="font-semibold text-primary-500 flex-shrink-0">{i + 1}.</span>
                      <p className="text-gray-700 dark:text-gray-300">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      } else if (activity.activity_type === 'location') {
        return (
          <div className="space-y-6">
            {parsed.locations && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Location Suggestions</h3>
                <div className="space-y-4">
                  {parsed.locations.map((loc, i) => (
                    <div key={i} className="p-4 bg-gradient-to-r from-primary-50 to-accent-50 dark:from-gray-700 dark:to-gray-600 rounded-xl border border-primary-200 dark:border-gray-600">
                      <h4 className="font-semibold text-gray-900 dark:text-white mb-2">{loc.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">{loc.description}</p>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div><span className="font-medium text-gray-700 dark:text-gray-200">Type:</span> {loc.type}</div>
                        <div><span className="font-medium text-gray-700 dark:text-gray-200">Vibe:</span> {loc.vibe}</div>
                        <div><span className="font-medium text-gray-700 dark:text-gray-200">Best Time:</span> {loc.best_time}</div>
                        <div><span className="font-medium text-gray-700 dark:text-gray-200">Lighting:</span> {loc.lighting_notes}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {parsed.tips && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Tips</h3>
                <div className="space-y-2">
                  {parsed.tips.map((tip, i) => (
                    <div key={i} className="flex gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <span className="font-semibold text-primary-500">•</span>
                      <p className="text-gray-700 dark:text-gray-300">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      } else if (activity.activity_type === 'idea') {
        return (
          <div className="space-y-4">
            {Array.isArray(parsed) && parsed.map((idea, i) => (
              <div key={i} className="p-4 border border-gray-200 dark:border-gray-600 rounded-xl">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">{idea.title}</h4>
                <p className="text-gray-600 dark:text-gray-300 mb-3">{idea.description}</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-2 bg-gray-50 dark:bg-gray-700 rounded">
                    <span className="text-gray-600 dark:text-gray-400">Potential:</span>
                    <p className="text-gray-900 dark:text-white font-medium">{idea.viral_potential}</p>
                  </div>
                  <div className="p-2 bg-gray-50 dark:bg-gray-700 rounded">
                    <span className="text-gray-600 dark:text-gray-400">Difficulty:</span>
                    <p className="text-gray-900 dark:text-white font-medium">{idea.difficulty}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      }
    } catch (error) {
      return (
        <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-xl text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words max-h-96 overflow-y-auto">
          {activity.content}
        </div>
      )
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-primary-500 border-t-transparent"></div>
      </div>
    )
  }

  if (!activity) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 dark:text-gray-400">Activity not found</p>
      </div>
    )
  }

  const Icon = activityIcons[activity.activity_type] || FileText

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600 dark:text-gray-400" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">{activity.activity_type}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">{activity.title}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="card p-8">
        {activity.description && (
          <p className="text-gray-600 dark:text-gray-300 mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
            {activity.description}
          </p>
        )}
        
        {renderContent()}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleCopy}
          className="flex-1 btn-primary flex items-center justify-center gap-2"
        >
          {copied ? (
            <>
              <Check className="w-5 h-5" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-5 h-5" />
              Copy Content
            </>
          )}
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="px-6 py-3 rounded-xl bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white font-medium flex items-center gap-2 transition-colors"
        >
          <Trash2 className="w-5 h-5" />
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </motion.div>
  )
}
