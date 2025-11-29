import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Users, 
  Plus, 
  Search, 
  Filter,
  Lock,
  Globe,
  X,
  ChevronRight
} from 'lucide-react'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { formatRelativeTime } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function Forums() {
  const { user } = useAuth()
  const [forums, setForums] = useState([])
  const [myForums, setMyForums] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [universityOnly, setUniversityOnly] = useState(false)
  const [newForum, setNewForum] = useState({
    name: '',
    description: '',
    category: '',
    skill_focus: '',
    is_private: false
  })

  useEffect(() => {
    fetchForums()
  }, [universityOnly])

  const fetchForums = async () => {
    try {
      const [allRes, myRes] = await Promise.all([
        api.get('/api/forums', { params: { university_only: universityOnly } }),
        api.get('/api/forums/my-forums')
      ])
      setForums(allRes.data)
      setMyForums(myRes.data)
    } catch (error) {
      toast.error('Failed to load forums')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateForum = async (e) => {
    e.preventDefault()
    try {
      await api.post('/api/forums', newForum)
      toast.success('Forum created successfully!')
      setShowCreateModal(false)
      setNewForum({ name: '', description: '', category: '', skill_focus: '', is_private: false })
      fetchForums()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create forum')
    }
  }

  const handleJoinForum = async (forumId) => {
    try {
      await api.post(`/api/forums/${forumId}/join`)
      toast.success('Joined forum successfully!')
      fetchForums()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to join forum')
    }
  }

  const filteredForums = (activeTab === 'my' ? myForums : forums).filter(forum =>
    forum.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    forum.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    forum.skill_focus?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const isMember = (forum) => myForums.some(f => f.id === forum.id)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Forums</h1>
          <p className="text-gray-600 dark:text-gray-400">Connect with creators by skills and interests</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Forum
        </button>
      </div>

      <div className="card p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search forums by name, description, or skill..."
              className="input-field pl-12"
            />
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
              All Forums
            </button>
            <button
              onClick={() => setActiveTab('my')}
              className={`px-4 py-2 rounded-xl font-medium transition-colors ${
                activeTab === 'my'
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
              }`}
            >
              My Forums
            </button>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={universityOnly}
              onChange={(e) => setUniversityOnly(e.target.checked)}
              className="w-5 h-5 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
            />
            <span className="text-sm text-gray-600 dark:text-gray-300">University only</span>
          </label>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
        </div>
      ) : filteredForums.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredForums.map((forum, index) => (
            <motion.div
              key={forum.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card p-6 hover:shadow-xl transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                {forum.is_private ? (
                  <span className="flex items-center gap-1 text-xs text-orange-500 bg-orange-100 dark:bg-orange-900/30 px-2 py-1 rounded-full">
                    <Lock className="w-3 h-3" />
                    University Only
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs text-green-500 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">
                    <Globe className="w-3 h-3" />
                    Public
                  </span>
                )}
              </div>

              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{forum.name}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                {forum.description || 'No description'}
              </p>

              {forum.skill_focus && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {forum.skill_focus.split(',').map((skill, i) => (
                    <span key={i} className="text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-2 py-1 rounded-full">
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {forum.member_count} member{forum.member_count !== 1 ? 's' : ''}
                </span>
                {isMember(forum) ? (
                  <Link
                    to={`/forums/${forum.id}`}
                    className="text-primary-500 hover:text-primary-600 font-medium text-sm flex items-center gap-1"
                  >
                    View <ChevronRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <button
                    onClick={() => handleJoinForum(forum.id)}
                    className="text-primary-500 hover:text-primary-600 font-medium text-sm"
                  >
                    Join Forum
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No forums found</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {activeTab === 'my' ? "You haven't joined any forums yet" : "No forums match your search"}
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Create the first one
          </button>
        </div>
      )}

      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="card p-6 w-full max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create Forum</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleCreateForum} className="space-y-4">
                <div>
                  <label className="label">Forum Name</label>
                  <input
                    type="text"
                    value={newForum.name}
                    onChange={(e) => setNewForum({ ...newForum, name: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Video Editors Hub"
                    required
                  />
                </div>

                <div>
                  <label className="label">Description</label>
                  <textarea
                    value={newForum.description}
                    onChange={(e) => setNewForum({ ...newForum, description: e.target.value })}
                    className="input-field min-h-[100px] resize-none"
                    placeholder="What's this forum about?"
                  />
                </div>

                <div>
                  <label className="label">Category</label>
                  <select
                    value={newForum.category}
                    onChange={(e) => setNewForum({ ...newForum, category: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select a category</option>
                    <option value="Video Production">Video Production</option>
                    <option value="Audio & Podcasting">Audio & Podcasting</option>
                    <option value="Photography">Photography</option>
                    <option value="Writing & Scripts">Writing & Scripts</option>
                    <option value="Social Media">Social Media</option>
                    <option value="Design">Design</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="label">Skills Focus (comma-separated)</label>
                  <input
                    type="text"
                    value={newForum.skill_focus}
                    onChange={(e) => setNewForum({ ...newForum, skill_focus: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Premiere Pro, After Effects, DaVinci"
                  />
                </div>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newForum.is_private}
                    onChange={(e) => setNewForum({ ...newForum, is_private: e.target.checked })}
                    className="w-5 h-5 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                  />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white">University Only</span>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Only students from {user?.university_name} can join
                    </p>
                  </div>
                </label>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 btn-primary">
                    Create Forum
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
