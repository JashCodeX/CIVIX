import { IMAGE_RULES } from '../config/constants'
import { isValidCoord } from './geo'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateLogin({ email, password }) {
  const e = {}
  if (!EMAIL.test(email.trim())) e.email = 'Enter a valid email address'
  if (!password) e.password = 'Enter your password'
  return e
}
export function validateRegister({ name, email, password, confirm }) {
  const e = {}
  if (name.trim().length < 2) e.name = 'Enter your full name'
  if (!EMAIL.test(email.trim())) e.email = 'Enter a valid email address'
  if (password.length < 8) e.password = 'Use at least 8 characters'
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) e.password = 'Include letters and numbers'
  if (confirm !== password) e.confirm = 'Passwords do not match'
  return e
}
export function validateImage(file) {
  if (!file) return null
  if (!IMAGE_RULES.types.includes(file.type)) return 'Only JPG, PNG or WebP images are allowed'
  if (file.size > IMAGE_RULES.maxBytes) return `Image must be under ${IMAGE_RULES.maxBytes / 1024 / 1024} MB`
  return null
}
export function validateReport(f) {
  const e = {}
  if (f.title.trim().length < 5) e.title = 'Give the issue a short title (min 5 characters)'
  if (f.title.length > 120) e.title = 'Title is too long (max 120)'
  if (!f.category) e.category = 'Choose a category'
  if (f.description.trim().length < 15) e.description = 'Describe the problem in at least 15 characters'
  if (f.description.length > 2000) e.description = 'Description is too long (max 2000)'
  if (!f.severity) e.severity = 'Choose a severity'
  if (!f.safetyImpact) e.safetyImpact = 'Choose a safety impact'
  const hasCoords = f.latitude !== '' || f.longitude !== ''
  if (hasCoords && !isValidCoord(f.latitude, f.longitude)) e.coords = 'Enter valid latitude (−90…90) and longitude (−180…180)'
  if (!hasCoords && f.address.trim().length < 5) e.location = 'Provide an address, or pick a point on the map'
  const imgErr = validateImage(f.imageFile)
  if (imgErr) e.image = imgErr
  return e
}
