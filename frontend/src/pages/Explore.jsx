import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  Search, 
  Users, 
  School,
  MessageCircle,
  Filter
} from 'lucide-react'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { getInitials } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function Explore() {
  const { user } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [skillFilter, setSkillFilter] = useState('')
  const [sameUniversity, setSameUniversity] = useState(false)

  useEffect(() => {
    fetchUsers()
  }, [searchQuery, skillFilter, sameUniversity])

  const fetchUsers = async () => {
    try {
      const params = {
        query: searchQuery || undefined,
        skill: skillFilter || undefined,
        same_university: sameUniversity
      }
      const response = await api.get('/api/users', { params })
      setUsers(response.data)
    } catch (error) {
      console.error('Failed to fetch users:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Explore Creators</h1>
        <p className="text-gray-600 dark:text-gray-400">Find and connect with creators by skills and interests</p>
      </div>

      <div className="card p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, username, or bio..."
              className="input-field pl-12"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              placeholder="Filter by skill..."
              className="input-field pl-12 w-full md:w-48"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer px-4 py-2 rounded-xl bg-gray-100 dark:bg-gray-700">
            <input
              type="checkbox"
              checked={sameUniversity}
              onChange={(e) => setSameUniversity(e.target.checked)}
              className="w-5 h-5 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
            />
            <School className="w-5 h-5 text-gray-500" />
            <span className="text-sm text-gray-600 dark:text-gray-300 whitespace-nowrap">My University</span>
          </label>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
        </div>
      ) : users.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((creator, index) => (
            <motion.div
              key={creator.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card p-6 hover:shadow-xl transition-shadow"
            >
              <Link to={`/user/${creator.id}`} className="block">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                    {creator.profile_image ? (
                      <img src={creator.profile_image} alt="" className="w-full h-full rounded-xl object-cover" />
                    ) : (
                      getInitials(creator.full_name || creator.username)
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                      {creator.full_name || creator.username}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">@{creator.username}</p>
                    {creator.university_name && (
                      <p className="text-xs text-primary-500 truncate mt-1">{creator.university_name}</p>
                    )}
                  </div>
                </div>

                {creator.bio && (
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                    {creator.bio}
                  </p>
                )}

                {creator.skills && creator.skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {creator.skills.slice(0, 3).map((skill, i) => (
                      <span key={i} className="text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-2 py-1 rounded-full">
                        {skill.name}
                      </span>
                    ))}
                    {creator.skills.length > 3 && (
                      <span className="text-xs text-gray-500 dark:text-gray-400 px-2 py-1">
                        +{creator.skills.length - 3} more
                      </span>
                    )}
                  </div>
                )}
              </Link>

              <div className="flex items-center justify-end pt-4 border-t border-gray-100 dark:border-gray-700">
                <Link
                  to={`/messages/${creator.id}`}
                  className="flex items-center gap-2 text-primary-500 hover:text-primary-600 font-medium text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  Message
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No creators found</h3>
          <p className="text-gray-600 dark:text-gray-400">
            {searchQuery || skillFilter ? 'Try adjusting your search or filters' : 'No other creators registered yet'}
          </p>
        </div>
      )}
    </div>
  )
}
