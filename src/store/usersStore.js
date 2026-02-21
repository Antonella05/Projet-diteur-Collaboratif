import { create } from 'zustand'

// Utilisateurs simulés avec leurs couleurs
const SIMULATED_USERS = [
  {
    id: 'user-1',
    name: 'Jonathan Tamuzo Menga',
    avatar: 'JT',
    color: '#ff6b6b',
    isOnline: true
  },
  {
    id: 'user-2', 
    name: 'TAMADAHO Divine',
    avatar: 'TD',
    color: '#4ecdc4',
    isOnline: true
  },
  {
    id: 'user-3',
    name: 'TAMADAHO Peace',
    avatar: 'TP', 
    color: '#45b7d1',
    isOnline: true
  }
]

const useUsersStore = create((set, get) => ({
  // Utilisateur actuel (simulé)
  currentUser: {
    id: 'current-user',
    name: 'Vous',
    avatar: 'ME',
    color: '#ffd93d',
    isOnline: true
  },
  
  // Autres utilisateurs
  users: SIMULATED_USERS,
  
  // Curseurs des utilisateurs (position dans le texte)
  userCursors: new Map(),
  
  // Indicateurs d'écriture
  typingUsers: new Set(),
  
  // Compteurs d'opérations par utilisateur
  operationCounts: new Map(
    SIMULATED_USERS.map(user => [user.id, 0])
  ),
  
  // Actions
  updateUserCursor: (userId, position, line = 0, column = 0) => {
    const state = get()
    const newCursors = new Map(state.userCursors)
    newCursors.set(userId, { position, line, column, timestamp: Date.now() })
    set({ userCursors: newCursors })
  },
  
  setUserTyping: (userId, isTyping = true) => {
    const state = get()
    const newTypingUsers = new Set(state.typingUsers)
    
    if (isTyping) {
      newTypingUsers.add(userId)
      // Arrêter automatiquement après 2 secondes
      setTimeout(() => {
        const currentState = get()
        const updatedTypingUsers = new Set(currentState.typingUsers)
        updatedTypingUsers.delete(userId)
        set({ typingUsers: updatedTypingUsers })
      }, 2000)
    } else {
      newTypingUsers.delete(userId)
    }
    
    set({ typingUsers: newTypingUsers })
  },
  
  incrementOperationCount: (userId) => {
    const state = get()
    const newCounts = new Map(state.operationCounts)
    const currentCount = newCounts.get(userId) || 0
    newCounts.set(userId, currentCount + 1)
    set({ operationCounts: newCounts })
  },
  
  setUserOnlineStatus: (userId, isOnline) => {
    const state = get()
    const updatedUsers = state.users.map(user => 
      user.id === userId ? { ...user, isOnline } : user
    )
    set({ users: updatedUsers })
  },
  
  // Obtenir un utilisateur par ID
  getUserById: (userId) => {
    const state = get()
    if (userId === state.currentUser.id) {
      return state.currentUser
    }
    return state.users.find(user => user.id === userId)
  },
  
  // Obtenir tous les utilisateurs (y compris l'utilisateur actuel)
  getAllUsers: () => {
    const state = get()
    return [state.currentUser, ...state.users]
  },
  
  // Obtenir les utilisateurs en ligne
  getOnlineUsers: () => {
    const state = get()
    return state.users.filter(user => user.isOnline)
  },
  
  // Réinitialiser les données utilisateurs
  reset: () => {
    set({
      userCursors: new Map(),
      typingUsers: new Set(),
      operationCounts: new Map(SIMULATED_USERS.map(user => [user.id, 0])),
      users: SIMULATED_USERS.map(user => ({ ...user, isOnline: true }))
    })
  }
}))

export default useUsersStore