import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Onglets du panneau droit
export const RIGHT_PANEL_TABS = {
  LOGS: 'logs',
  CHAT: 'chat'
}

// Thèmes disponibles
export const THEMES = {
  DARK: 'dark',
  LIGHT: 'light'
}

const useUIStore = create(
  persist(
    (set, get) => ({
      // Thème
      theme: THEMES.DARK,
      
      // État des panneaux
      leftPanelWidth: 280,
      rightPanelWidth: 320,
      rightPanelCollapsed: false,
      leftPanelCollapsed: false,
      
      // Onglet actif du panneau droit
      activeRightTab: RIGHT_PANEL_TABS.LOGS,
      
      // État de l'éditeur
      editorFocused: false,
      showLineNumbers: true,
      fontSize: 14,
      wordWrap: true,
      minimap: false,
  
  // Messages de chat simulés
  chatMessages: [
    {
      id: 1,
      userId: 'user-1',
      userName: 'Jonathan Tamuzo Menga',
      message: 'Bonjour l\'équipe ! Je viens de terminer l\'architecture du backend. Tout est prêt pour l\'intégration.',
      timestamp: Date.now() - 300000,
      color: '#ff6b6b'
    },
    {
      id: 2,
      userId: 'user-2', 
      userName: 'TAMADAHO Divine',
      message: 'Excellent travail Jonathan ! J\'ai finalisé le design de l\'interface. Je vais commencer l\'intégration des composants.',
      timestamp: Date.now() - 240000,
      color: '#4ecdc4'
    },
    {
      id: 3,
      userId: 'user-3',
      userName: 'TAMADAHO Peace', 
      message: 'Super ! De mon côté, j\'ai préparé les scénarios de tests. Je vais vérifier que tout fonctionne correctement.',
      timestamp: Date.now() - 180000,
      color: '#45b7d1'
    }
  ],
  
  // Notifications
  notifications: [],
  
  // Actions
  toggleTheme: () => {
    const currentTheme = get().theme
    const newTheme = currentTheme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK
    set({ theme: newTheme })
    
    // Appliquer le thème au document
    if (newTheme === THEMES.DARK) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  },
  
  setTheme: (theme) => {
    set({ theme })
    if (theme === THEMES.DARK) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  },
  
  setLeftPanelWidth: (width) => {
    set({ leftPanelWidth: Math.max(200, Math.min(400, width)) })
  },
  
  setRightPanelWidth: (width) => {
    set({ rightPanelWidth: Math.max(250, Math.min(500, width)) })
  },
  
  toggleLeftPanel: () => {
    set(state => ({ leftPanelCollapsed: !state.leftPanelCollapsed }))
  },
  
  toggleRightPanel: () => {
    set(state => ({ rightPanelCollapsed: !state.rightPanelCollapsed }))
  },
  
  setActiveRightTab: (tab) => {
    set({ activeRightTab: tab })
  },
  
  setEditorFocused: (focused) => {
    set({ editorFocused: focused })
  },
  
  toggleLineNumbers: () => {
    set(state => ({ showLineNumbers: !state.showLineNumbers }))
  },
  
  setFontSize: (size) => {
    set({ fontSize: Math.max(10, Math.min(24, size)) })
  },
  
  increaseFontSize: () => {
    const currentSize = get().fontSize
    set({ fontSize: Math.min(24, currentSize + 1) })
  },
  
  decreaseFontSize: () => {
    const currentSize = get().fontSize
    set({ fontSize: Math.max(10, currentSize - 1) })
  },
  
  toggleWordWrap: () => {
    set(state => ({ wordWrap: !state.wordWrap }))
  },
  
  toggleMinimap: () => {
    set(state => ({ minimap: !state.minimap }))
  },
  
  // Gestion du chat
  addChatMessage: (message) => {
    const state = get()
    const newMessage = {
      id: Date.now(),
      timestamp: Date.now(),
      ...message
    }
    
    const updatedMessages = [...state.chatMessages, newMessage]
    set({ chatMessages: updatedMessages })
  },
  
  // Simuler des messages de chat aléatoires
  simulateChatMessage: (users) => {
    if (!users.length) return
    
    const messages = [
      'Je suis d\'accord avec cette approche',
      'Excellente idée ! On devrait l\'implémenter',
      'J\'ai ajouté quelques détails dans la section',
      'Attention, il faut vérifier cette partie',
      'Parfait ! Ça correspond exactement à ce qu\'on voulait',
      'Je vais corriger cette petite erreur',
      'Très bonne modification, merci !',
      'On avance bien sur ce projet',
      'Il faudrait peut-être ajouter plus de détails ici',
      'Super travail d\'équipe, continuons comme ça',
      'J\'ai terminé ma partie, vous pouvez relire ?',
      'Cette fonctionnalité est vraiment utile',
      'On pourrait optimiser cette section',
      'Bonne idée, je valide cette approche',
      'Je vais tester ça de mon côté'
    ]
    
    const user = users[Math.floor(Math.random() * users.length)]
    const message = messages[Math.floor(Math.random() * messages.length)]
    
    get().addChatMessage({
      userId: user.id,
      userName: user.name,
      message,
      color: user.color
    })
  },
  
  // Gestion des notifications
  addNotification: (notification) => {
    const state = get()
    const newNotification = {
      id: Date.now(),
      timestamp: Date.now(),
      type: 'info',
      duration: 5000,
      ...notification
    }
    
    set({ notifications: [...state.notifications, newNotification] })
    
    // Supprimer automatiquement après la durée spécifiée
    if (newNotification.duration > 0) {
      setTimeout(() => {
        get().removeNotification(newNotification.id)
      }, newNotification.duration)
    }
  },
  
  removeNotification: (id) => {
    set(state => ({
      notifications: state.notifications.filter(n => n.id !== id)
    }))
  },
  
  // Calculer les dimensions de l'éditeur
  getEditorDimensions: () => {
    const state = get()
    const windowWidth = window.innerWidth
    const windowHeight = window.innerHeight
    
    const leftWidth = state.leftPanelCollapsed ? 0 : state.leftPanelWidth
    const rightWidth = state.rightPanelCollapsed ? 0 : state.rightPanelWidth
    const headerHeight = 60
    const footerHeight = 40
    
    return {
      width: windowWidth - leftWidth - rightWidth,
      height: windowHeight - headerHeight - footerHeight,
      leftOffset: leftWidth,
      topOffset: headerHeight
    }
  },
  
  // Réinitialiser l'état UI
  reset: () => {
    set({
      leftPanelWidth: 280,
      rightPanelWidth: 320,
      rightPanelCollapsed: false,
      leftPanelCollapsed: false,
      activeRightTab: RIGHT_PANEL_TABS.LOGS,
      editorFocused: false,
      notifications: [],
      fontSize: 14,
      wordWrap: true,
      minimap: false
    })
  }
}),
    {
      name: 'collaborative-editor-ui',
      partialize: (state) => ({
        theme: state.theme,
        fontSize: state.fontSize,
        showLineNumbers: state.showLineNumbers,
        wordWrap: state.wordWrap,
        minimap: state.minimap,
        leftPanelWidth: state.leftPanelWidth,
        rightPanelWidth: state.rightPanelWidth
      })
    }
  )
)

export default useUIStore