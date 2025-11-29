import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  User, 
  Mail, 
  School,
  Edit2,
  Save,
  X,
  Plus,
  Tag
} from 'lucide-react'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { skillCategories, getInitials } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    bio: '',
    skills: []
  })
  const [newSkill, setNewSkill] = useState('')

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || '',
        bio: user.bio || '',
        skills: user.skills?.map(s => s.name) || []
      })
    }
  }, [user])

  const handleSave = async () => {
    setLoading(true)
    try {
      const response = await api.put('/api/users/me', formData)
      updateUser(response.data)
      toast.success('Profile updated successfully!')
      setEditing(false)
    } catch (error) {
      toast.error('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const addSkill = (skill) => {
    if (skill && !formData.skills.includes(skill)) {
      setFormData({ ...formData, skills: [...formData.skills, skill] })
    }
    setNewSkill('')
  }

  const removeSkill = (skill) => {
    setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) })
  }

  if (!user) return null

  return (
    <div className="max-w-4xl mx-auto space-y-6">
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
                {editing ? (
                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    className="input-field text-2xl font-bold mb-2"
                    placeholder="Your full name"
                  />
                ) : (
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {user.full_name || user.username}
                  </h1>
                )}
                <p className="text-gray-500 dark:text-gray-400">@{user.username}</p>
              </div>
              
              {editing ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditing(false)}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={loading}
                    className="btn-primary px-4 py-2 inline-flex items-center gap-2"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setEditing(true)}
                  className="btn-secondary inline-flex items-center gap-2"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit Profile
                </button>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <Mail className="w-5 h-5" />
                <span>{user.email}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                <School className="w-5 h-5" />
                <span>{user.university_name}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Bio</h2>
          {editing ? (
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="input-field min-h-[120px] resize-none"
              placeholder="Tell others about yourself, your content style, and what you're looking to collaborate on..."
            />
          ) : (
            <p className="text-gray-600 dark:text-gray-400">
              {user.bio || 'No bio yet. Click Edit Profile to add one!'}
            </p>
          )}
        </div>
      </motion.div>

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

        {editing && (
          <div className="mb-6">
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill(newSkill))}
                className="input-field flex-1"
                placeholder="Add a custom skill..."
              />
              <button
                onClick={() => addSkill(newSkill)}
                className="btn-primary px-4"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {skillCategories.map((category) => (
                <div key={category.name}>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">{category.name}</p>
                  <div className="flex flex-wrap gap-2">
                    {category.skills.map((skill) => (
                      <button
                        key={skill}
                        onClick={() => formData.skills.includes(skill) ? removeSkill(skill) : addSkill(skill)}
                        className={`px-3 py-1 rounded-full text-sm transition-colors ${
                          formData.skills.includes(skill)
                            ? 'bg-primary-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                      >
                        {skill}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {(editing ? formData.skills : user.skills?.map(s => s.name) || []).map((skill, index) => (
            <span
              key={index}
              className="px-4 py-2 bg-gradient-to-r from-primary-500/10 to-accent-500/10 text-primary-600 dark:text-primary-400 rounded-xl font-medium flex items-center gap-2"
            >
              {skill}
              {editing && (
                <button
                  onClick={() => removeSkill(skill)}
                  className="hover:text-red-500"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </span>
          ))}
          {!editing && (!user.skills || user.skills.length === 0) && (
            <p className="text-gray-500 dark:text-gray-400">No skills added yet</p>
          )}
        </div>
      </motion.div>
    </div>
  )
}
