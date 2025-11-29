import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  MessageCircle, 
  Send, 
  ArrowLeft,
  Search,
  Check,
  CheckCheck,
  User
} from 'lucide-react'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { formatRelativeTime, getInitials } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function Messages() {
  const { userId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const messagesEndRef = useRef(null)
  
  const [conversations, setConversations] = useState([])
  const [messages, setMessages] = useState([])
  const [otherUser, setOtherUser] = useState(null)
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showUserSearch, setShowUserSearch] = useState(false)
  const [userSearchResults, setUserSearchResults] = useState([])
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    fetchConversations()
  }, [])

  useEffect(() => {
    if (userId) {
      fetchMessages(userId)
    }
  }, [userId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const fetchConversations = async () => {
    try {
      const response = await api.get('/api/messages/conversations')
      setConversations(response.data)
    } catch (error) {
      console.error('Failed to fetch conversations:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMessages = async (id) => {
    try {
      const [messagesRes, userRes] = await Promise.all([
        api.get(`/api/messages/conversation/${id}`),
        api.get(`/api/users/${id}`)
      ])
      setMessages(messagesRes.data)
      setOtherUser(userRes.data)
      fetchConversations()
    } catch (error) {
      toast.error('Failed to load messages')
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !userId) return
    
    setSending(true)
    try {
      await api.post('/api/messages', {
        content: newMessage.trim(),
        receiver_id: parseInt(userId)
      })
      setNewMessage('')
      fetchMessages(userId)
    } catch (error) {
      toast.error('Failed to send message')
    } finally {
      setSending(false)
    }
  }

  const filteredConversations = conversations.filter(conv =>
    conv.user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.user.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleUserSearch = async (e) => {
    const query = e.target.value
    setSearchQuery(query)
    
    if (query.trim().length < 2) {
      setUserSearchResults([])
      return
    }

    setSearching(true)
    try {
      const response = await api.get('/api/users', { 
        params: { query: query.trim(), same_university: false }
      })
      const existingIds = conversations.map(c => c.user.id)
      const filtered = response.data.filter(u => !existingIds.includes(u.id))
      setUserSearchResults(filtered)
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setSearching(false)
    }
  }

  const startConversation = (searchUser) => {
    navigate(`/messages/${searchUser.id}`)
    setShowUserSearch(false)
    setSearchQuery('')
    setUserSearchResults([])
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex">
      <div className={`
        w-full md:w-80 lg:w-96 border-r border-gray-200 dark:border-gray-700 flex flex-col
        ${userId ? 'hidden md:flex' : 'flex'}
      `}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Messages</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="input-field pl-10 py-2"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent"></div>
            </div>
          ) : filteredConversations.length > 0 ? (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredConversations.map((conv) => (
                <Link
                  key={conv.user.id}
                  to={`/messages/${conv.user.id}`}
                  className={`
                    flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors
                    ${userId === String(conv.user.id) ? 'bg-primary-50 dark:bg-primary-900/20' : ''}
                  `}
                >
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white font-semibold">
                      {conv.user.profile_image ? (
                        <img src={conv.user.profile_image} alt="" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        getInitials(conv.user.full_name || conv.user.username)
                      )}
                    </div>
                    {conv.unread_count > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary-500 text-white text-xs rounded-full flex items-center justify-center">
                        {conv.unread_count}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900 dark:text-white truncate">
                        {conv.user.full_name || conv.user.username}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatRelativeTime(conv.last_message.created_at)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                      {conv.last_message.sender_id === user?.id ? 'You: ' : ''}
                      {conv.last_message.content}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <MessageCircle className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-4" />
              <p className="text-gray-500 dark:text-gray-400">No conversations yet</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                Start chatting with creators from forums
              </p>
            </div>
          )}
        </div>
      </div>

      <div className={`
        flex-1 flex flex-col
        ${userId ? 'flex' : 'hidden md:flex'}
      `}>
        {userId && otherUser ? (
          <>
            <div className="flex items-center gap-4 p-4 border-b border-gray-200 dark:border-gray-700">
              <button
                onClick={() => navigate('/messages')}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <ArrowLeft className="w-5 h-5 text-gray-500" />
              </button>
              <Link to={`/user/${otherUser.id}`} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white font-semibold">
                  {otherUser.profile_image ? (
                    <img src={otherUser.profile_image} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    getInitials(otherUser.full_name || otherUser.username)
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {otherUser.full_name || otherUser.username}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    @{otherUser.username}
                  </p>
                </div>
              </Link>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, index) => {
                const isOwn = msg.sender_id === user?.id
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`
                      max-w-[75%] rounded-2xl px-4 py-3
                      ${isOwn 
                        ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-br-md' 
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-md'
                      }
                    `}>
                      <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                      <div className={`flex items-center gap-1 mt-1 text-xs ${isOwn ? 'text-white/70' : 'text-gray-500 dark:text-gray-400'}`}>
                        <span>{formatRelativeTime(msg.created_at)}</span>
                        {isOwn && (
                          msg.is_read 
                            ? <CheckCheck className="w-4 h-4" />
                            : <Check className="w-4 h-4" />
                        )}
                      </div>
                    </div>
                  </motion.div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="input-field flex-1"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim() || sending}
                  className="btn-primary px-4 disabled:opacity-50"
                >
                  {sending ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <MessageCircle className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Select a conversation
            </h2>
            <p className="text-gray-500 dark:text-gray-400">
              Choose a conversation from the list to start messaging
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
