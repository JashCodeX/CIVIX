import { isDemoMode } from '../config/firebase'
import { demoAuth } from './demoAuth'
import { demoData } from './demoData'
import { firebaseAuth } from './firebaseAuth'
import { firebaseData } from './firebaseData'

export const authService = isDemoMode ? demoAuth : firebaseAuth
export const dataService = isDemoMode ? demoData : firebaseData
export { isDemoMode }
