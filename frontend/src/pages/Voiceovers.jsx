import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Mic, 
  Upload, 
  Play, 
  Pause,
  Download,
  Trash2,
  X,
  Lock,
  Globe,
  User,
  Clock
} from 'lucide-react'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { formatRelativeTime, getInitials } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function Voiceovers() {
  const { user } = useAuth()
  const [voiceovers, setVoiceovers] = useState([])
  const [myVoiceovers, setMyVoiceovers] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [playingId, setPlayingId] = useState(null)
  const audioRef = useRef(null)
  
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    visibility: 'university',
    file: null
  })
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    fetchVoiceovers()
  }, [])

  const fetchVoiceovers = async () => {
    try {
      const [allRes, myRes] = await Promise.all([
        api.get('/api/voiceovers'),
        api.get('/api/voiceovers/my-voiceovers')
      ])
      setVoiceovers(allRes.data)
      setMyVoiceovers(myRes.data)
    } catch (error) {
      console.error('Failed to fetch voiceovers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!uploadForm.file) {
      toast.error('Please select an audio file')
      return
    }

    setUploading(true)
    const formData = new FormData()
    formData.append('title', uploadForm.title)
    formData.append('description', uploadForm.description)
    formData.append('visibility', uploadForm.visibility)
    formData.append('file', uploadForm.file)

    try {
      await api.post('/api/voiceovers', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      toast.success('Voiceover uploaded successfully!')
      setShowUploadModal(false)
      setUploadForm({ title: '', description: '', visibility: 'university', file: null })
      fetchVoiceovers()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to upload voiceover')
    } finally {
      setUploading(false)
    }
  }

  const handlePlayPause = (voiceover) => {
    if (playingId === voiceover.id) {
      audioRef.current?.pause()
      setPlayingId(null)
    } else {
      if (audioRef.current) {
        audioRef.current.pause()
      }
      const audio = new Audio(`/api/voiceovers/${voiceover.id}/download`)
      audio.play()
      audio.onended = () => setPlayingId(null)
      audioRef.current = audio
      setPlayingId(voiceover.id)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this voiceover?')) return
    try {
      await api.delete(`/api/voiceovers/${id}`)
      toast.success('Voiceover deleted')
      fetchVoiceovers()
    } catch (error) {
      toast.error('Failed to delete voiceover')
    }
  }

  const displayedVoiceovers = activeTab === 'my' ? myVoiceovers : voiceovers

  const getVisibilityIcon = (visibility) => {
    switch (visibility) {
      case 'public': return <Globe className="w-4 h-4" />
      case 'university': return <Lock className="w-4 h-4" />
      case 'private': return <User className="w-4 h-4" />
      default: return null
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Voiceovers</h1>
          <p className="text-gray-600 dark:text-gray-400">Share and discover audio clips from creators</p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Upload className="w-5 h-5" />
          Upload Voiceover
        </button>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl font-medium transition-colors ${
            activeTab === 'all'
              ? 'bg-primary-500 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
          }`}
        >
          All Voiceovers
        </button>
        <button
          onClick={() => setActiveTab('my')}
          className={`px-4 py-2 rounded-xl font-medium transition-colors ${
            activeTab === 'my'
              ? 'bg-primary-500 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
          }`}
        >
          My Voiceovers
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
        </div>
      ) : displayedVoiceovers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedVoiceovers.map((voiceover, index) => (
            <motion.div
              key={voiceover.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                  <Mic className="w-6 h-6 text-white" />
                </div>
                <div className="flex items-center gap-2">
                  <span className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${
                    voiceover.visibility === 'public' 
                      ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                      : voiceover.visibility === 'university'
                      ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400'
                      : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                  }`}>
                    {getVisibilityIcon(voiceover.visibility)}
                    {voiceover.visibility}
                  </span>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 truncate">
                {voiceover.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                {voiceover.description || 'No description'}
              </p>

              {voiceover.creator && (
                <div className="flex items-center gap-2 mb-4 text-sm text-gray-500 dark:text-gray-400">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white text-xs font-semibold">
                    {getInitials(voiceover.creator.full_name || voiceover.creator.username)}
                  </div>
                  <span>{voiceover.creator.username}</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                  <Clock className="w-4 h-4" />
                  {formatRelativeTime(voiceover.created_at)}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePlayPause(voiceover)}
                    className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-900/50 transition-colors"
                  >
                    {playingId === voiceover.id ? (
                      <Pause className="w-5 h-5" />
                    ) : (
                      <Play className="w-5 h-5" />
                    )}
                  </button>
                  {voiceover.creator_id === user?.id && (
                    <button
                      onClick={() => handleDelete(voiceover.id)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <Mic className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No voiceovers yet</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {activeTab === 'my' ? "You haven't uploaded any voiceovers" : "No voiceovers available"}
          </p>
          <button
            onClick={() => setShowUploadModal(true)}
            className="btn-primary inline-flex items-center gap-2"
          >
            <Upload className="w-5 h-5" />
            Upload First Voiceover
          </button>
        </div>
      )}

      <AnimatePresence>
        {showUploadModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowUploadModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="card p-6 w-full max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Upload Voiceover</h2>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="label">Title</label>
                  <input
                    type="text"
                    value={uploadForm.title}
                    onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Epic Trailer Voice"
                    required
                  />
                </div>

                <div>
                  <label className="label">Description</label>
                  <textarea
                    value={uploadForm.description}
                    onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                    className="input-field min-h-[100px] resize-none"
                    placeholder="Describe your voiceover..."
                  />
                </div>

                <div>
                  <label className="label">Visibility</label>
                  <select
                    value={uploadForm.visibility}
                    onChange={(e) => setUploadForm({ ...uploadForm, visibility: e.target.value })}
                    className="input-field"
                  >
                    <option value="public">Public - Everyone can see</option>
                    <option value="university">University Only - {user?.university_name}</option>
                    <option value="private">Private - Only you</option>
                  </select>
                </div>

                <div>
                  <label className="label">Audio File</label>
                  <div className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center">
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files[0] })}
                      className="hidden"
                      id="audio-upload"
                    />
                    <label htmlFor="audio-upload" className="cursor-pointer">
                      <Mic className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 dark:text-gray-400">
                        {uploadForm.file ? uploadForm.file.name : 'Click to upload audio file'}
                      </p>
                      <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                        MP3, WAV, M4A up to 50MB
                      </p>
                    </label>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowUploadModal(false)} className="flex-1 btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" disabled={uploading} className="flex-1 btn-primary inline-flex items-center justify-center gap-2">
                    {uploading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Upload className="w-5 h-5" />
                        Upload
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
