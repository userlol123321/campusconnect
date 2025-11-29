import { format, formatDistanceToNow } from 'date-fns'

export const formatDate = (date) => {
  return format(new Date(date), 'MMM d, yyyy')
}

export const formatDateTime = (date) => {
  return format(new Date(date), 'MMM d, yyyy h:mm a')
}

export const formatRelativeTime = (date) => {
  if (!date) return ''
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return formatDistanceToNow(dateObj, { addSuffix: true })
}

export const truncateText = (text, maxLength = 100) => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

export const getInitials = (name) => {
  if (!name) return '?'
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 2)
}

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export const isUniversityEmail = (email) => {
  const universityDomains = [
    '.edu',
    '.ac.uk',
    '.edu.au',
    '.edu.in',
    '.edu.cn',
    '.ac.jp',
    '.edu.sg',
    '.edu.my',
    '.edu.ph',
    '.ac.nz',
    '.edu.br',
    '.edu.mx',
    '.ac.za',
    '.edu.eg',
    '.edu.ng',
    '.edu.pk',
    '.edu.bd',
    '.ac.kr',
    '.edu.tw',
    '.edu.hk',
  ]
  
  const domain = email.split('@')[1]?.toLowerCase() || ''
  return universityDomains.some(suffix => domain.endsWith(suffix))
}

export const skillCategories = [
  { name: 'Video Production', skills: ['Video Editing', 'Cinematography', 'Color Grading', 'Motion Graphics'] },
  { name: 'Audio', skills: ['Voiceover', 'Sound Design', 'Music Production', 'Podcast Editing'] },
  { name: 'Writing', skills: ['Scriptwriting', 'Copywriting', 'Content Strategy', 'SEO Writing'] },
  { name: 'Design', skills: ['Graphic Design', 'UI/UX Design', 'Thumbnail Design', 'Brand Design'] },
  { name: 'Social Media', skills: ['TikTok', 'Instagram Reels', 'YouTube', 'Twitter/X'] },
  { name: 'Photography', skills: ['Portrait Photography', 'Product Photography', 'Event Photography'] },
]

export const contentTypes = [
  'YouTube Video',
  'YouTube Shorts',
  'Instagram Reel',
  'Instagram Story',
  'TikTok',
  'Podcast',
  'Blog Post',
  'Twitter Thread',
  'LinkedIn Post',
]

export const platforms = [
  'YouTube',
  'Instagram',
  'TikTok',
  'Twitter/X',
  'LinkedIn',
  'Facebook',
  'Snapchat',
  'Twitch',
]
