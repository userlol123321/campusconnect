import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  User, 
  Mail, 
  School,
  MessageCircle,
  Tag,
  ArrowLeft
} from 'lucide-react'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { getInitials } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function UserProfile() {
  const { id } = useParams()
  const { user: currentUser } = useAuth()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUser()
  }, [id])

  const fetchUser = async () => {
    try {
      const response = await api.get(`/api/users/${id}`)
      setUser(response.data)
    } catch (error) {
      toast.error('Failed to load user profile')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="text-center py-20">
        <User className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">User not found</h2>
        <Link to="/explore" className="text-primary-500 hover:text-primary-600">
          Back to Explore
        </Link>
      </div>
    )
  }

  const isOwnProfile = currentUser?.id === user.id

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        to="/explore"
        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Explore
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-8"
      >
        <div className="flex flex-col md:flex-row md:items-start gap-6">
          <div className="flex-shrink-0">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              {user.profile_image ? (
                <img src={user.profile_image} alt="" className="w-full h-full rounded-2xl object-cover" />
              ) : (
                getInitials(user.full_name || user.username)
              )}
            </div>
          </div>

          <div className="flex-1">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {user.full_name || user.username}
                </h1>
                <p className="text-gray-500 dark:text-gray-400">@{user.username}</p>
              </div>
              
              {!isOwnProfile && (
                <Link
                  to={`/messages/${user.id}`}
                  className="btn-primary inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-5 h-5" />
                  Message
                </Link>
              )}
            </div>

            <div className="space-y-3">
              {user.university_name && (
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <School className="w-5 h-5" />
                  <span>{user.university_name}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {user.bio && (
          <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Bio</h2>
            <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{user.bio}</p>
          </div>
        )}
      </motion.div>

      {user.skills && user.skills.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Skills</h2>
            <Tag className="w-5 h-5 text-gray-400" />
          </div>

          <div className="flex flex-wrap gap-2">
            {user.skills.map((skill, index) => (
              <span
                key={index}
                className="px-4 py-2 bg-gradient-to-r from-primary-500/10 to-accent-500/10 text-primary-600 dark:text-primary-400 rounded-xl font-medium"
              >
                {skill.name}
              </span>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
