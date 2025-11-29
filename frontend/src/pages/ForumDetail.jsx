import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Users, 
  ArrowLeft, 
  Plus, 
  Send,
  Clock,
  Trash2,
  MessageCircle,
  X
} from 'lucide-react'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { formatRelativeTime, getInitials } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function ForumDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  
  const [forum, setForum] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreatePost, setShowCreatePost] = useState(false)
  const [newPost, setNewPost] = useState({ title: '', content: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchForumData()
  }, [id])

  const fetchForumData = async () => {
    try {
      const [forumRes, postsRes] = await Promise.all([
        api.get(`/api/forums/${id}`),
        api.get(`/api/forums/${id}/posts`)
      ])
      setForum(forumRes.data)
      setPosts(postsRes.data)
    } catch (error) {
      toast.error('Failed to load forum')
      navigate('/forums')
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePost = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.post(`/api/forums/${id}/posts`, newPost)
      toast.success('Post created!')
      setShowCreatePost(false)
      setNewPost({ title: '', content: '' })
      fetchForumData()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create post')
    } finally {
      setSubmitting(false)
    }
  }

  const handleLeaveForum = async () => {
    if (!confirm('Are you sure you want to leave this forum?')) return
    try {
      await api.post(`/api/forums/${id}/leave`)
      toast.success('Left forum successfully')
      navigate('/forums')
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to leave forum')
    }
  }

  const handleDeleteForum = async () => {
    if (!confirm('Are you sure you want to delete this forum? This action cannot be undone.')) return
    try {
      await api.delete(`/api/forums/${id}`)
      toast.success('Forum deleted successfully')
      navigate('/forums')
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to delete forum')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    )
  }

  if (!forum) return null

  const isCreator = forum.creator_id === user?.id

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/forums')}
        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Forums
      </button>

      <div className="card p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
              <Users className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{forum.name}</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">{forum.description}</p>
              <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
                <span>{forum.member_count} members</span>
                {forum.category && <span>Category: {forum.category}</span>}
                {forum.is_private && <span className="text-orange-500">University Only</span>}
              </div>
              {forum.skill_focus && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {forum.skill_focus.split(',').map((skill, i) => (
                    <span key={i} className="text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-2 py-1 rounded-full">
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex gap-2">
            {isCreator ? (
              <button
                onClick={handleDeleteForum}
                className="px-4 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={handleLeaveForum}
                className="btn-secondary text-red-500"
              >
                Leave Forum
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Discussions ({posts.length})
        </h2>
        <button
          onClick={() => setShowCreatePost(true)}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          New Post
        </button>
      </div>

      {posts.length > 0 ? (
        <div className="space-y-4">
          {posts.map((post, index) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card p-6"
            >
              <div className="flex items-start gap-4">
                <Link to={`/user/${post.author_id}`}>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white font-semibold">
                    {post.author?.profile_image ? (
                      <img src={post.author.profile_image} alt="" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      getInitials(post.author?.full_name || post.author?.username)
                    )}
                  </div>
                </Link>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Link to={`/user/${post.author_id}`} className="font-semibold text-gray-900 dark:text-white hover:text-primary-500">
                      {post.author?.full_name || post.author?.username}
                    </Link>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      @{post.author?.username}
                    </span>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">{post.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{post.content}</p>
                  <div className="flex items-center gap-4 mt-4 text-sm text-gray-500 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatRelativeTime(post.created_at)}
                    </span>
                    <Link 
                      to={`/messages/${post.author_id}`}
                      className="flex items-center gap-1 hover:text-primary-500"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Message
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <MessageCircle className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No discussions yet</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Start the conversation!</p>
          <button
            onClick={() => setShowCreatePost(true)}
            className="btn-primary inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Create First Post
          </button>
        </div>
      )}

      <AnimatePresence>
        {showCreatePost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowCreatePost(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="card p-6 w-full max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">New Post</h2>
                <button
                  onClick={() => setShowCreatePost(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleCreatePost} className="space-y-4">
                <div>
                  <label className="label">Title</label>
                  <input
                    type="text"
                    value={newPost.title}
                    onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                    className="input-field"
                    placeholder="What's this post about?"
                    required
                  />
                </div>

                <div>
                  <label className="label">Content</label>
                  <textarea
                    value={newPost.content}
                    onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                    className="input-field min-h-[150px] resize-none"
                    placeholder="Share your thoughts, questions, or ideas..."
                    required
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowCreatePost(false)} className="flex-1 btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className="flex-1 btn-primary inline-flex items-center justify-center gap-2">
                    {submitting ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        Post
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
