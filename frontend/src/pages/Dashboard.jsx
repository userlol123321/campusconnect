import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  Sparkles, 
  Users, 
  MessageCircle, 
  Mic, 
  TrendingUp,
  ArrowRight,
  Plus,
  Clock
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import { formatRelativeTime } from '../utils/helpers'

const quickActions = [
  { path: '/create', icon: Sparkles, label: 'Generate Content', color: 'from-primary-500 to-blue-500' },
  { path: '/forums', icon: Users, label: 'Browse Forums', color: 'from-green-500 to-emerald-500' },
  { path: '/messages', icon: MessageCircle, label: 'Messages', color: 'from-purple-500 to-accent-500' },
  { path: '/voiceovers', icon: Mic, label: 'Voiceovers', color: 'from-orange-500 to-red-500' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ forums: 0, messages: 0, ideas: 0 })
  const [recentActivity, setRecentActivity] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [forumsRes, messagesRes, ideasRes, activitiesRes] = await Promise.all([
        api.get('/api/forums/my-forums'),
        api.get('/api/messages/unread-count'),
        api.get('/api/content/ideas'),
        api.get('/api/content/activities')
      ])
      
      setStats({
        forums: forumsRes.data.length,
        messages: messagesRes.data.unread_count,
        ideas: ideasRes.data.length
      })
      
      const activities = activitiesRes.data.slice(0, 5).map(activity => ({
        id: activity.id,
        type: activity.activity_type,
        title: activity.title,
        time: activity.created_at,
        icon: Sparkles
      }))
      
      setRecentActivity(activities)
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-8 bg-gradient-to-r from-primary-500 to-accent-500"
      >
        <h1 className="text-3xl font-bold text-white mb-2">
          {getGreeting()}, {user?.full_name?.split(' ')[0] || user?.username}!
        </h1>
        <p className="text-white/80 text-lg">
          Ready to create something amazing today?
        </p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action, index) => (
          <motion.div
            key={action.path}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Link
              to={action.path}
              className="card p-6 flex flex-col items-center text-center hover:scale-105 transition-transform"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-4`}>
                <action.icon className="w-7 h-7 text-white" />
              </div>
              <span className="font-medium text-gray-900 dark:text-white">{action.label}</span>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
            <Link to="/create" className="text-primary-500 hover:text-primary-600 text-sm font-medium flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent"></div>
            </div>
          ) : recentActivity.length > 0 ? (
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <Link 
                  key={index}
                  to={`/activity/${activity.id}`}
                  className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-600/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                    <activity.icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">{activity.title}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatRelativeTime(activity.time)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Sparkles className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 mb-4">No recent activity yet</p>
              <Link to="/create" className="btn-primary inline-flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Create your first content
              </Link>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-6"
        >
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Your Stats</h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-primary-500" />
                <span className="text-gray-600 dark:text-gray-300">Forums Joined</span>
              </div>
              <span className="text-2xl font-bold text-gray-900 dark:text-white">{stats.forums}</span>
            </div>
            
            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50">
              <div className="flex items-center gap-3">
                <MessageCircle className="w-5 h-5 text-accent-500" />
                <span className="text-gray-600 dark:text-gray-300">Unread Messages</span>
              </div>
              <span className="text-2xl font-bold text-gray-900 dark:text-white">{stats.messages}</span>
            </div>
            
            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                <span className="text-gray-600 dark:text-gray-300">Content Ideas</span>
              </div>
              <span className="text-2xl font-bold text-gray-900 dark:text-white">{stats.ideas}</span>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-primary-500/10 to-accent-500/10 border border-primary-200 dark:border-primary-800">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-primary-500" />
              <span className="font-medium text-gray-900 dark:text-white">Pro Tip</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Join skill-based forums to find collaborators for your next project!
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
