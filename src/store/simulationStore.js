import { create } from 'zustand'
import { OPERATION_TYPES } from './documentStore'

// Modes de synchronisation
export const SYNC_MODES = {
  REAL_TIME: 'real-time',
  DELAYED: 'delayed', 
  OFFLINE: 'offline'
}

// États de connexion
export const CONNECTION_STATUS = {
  CONNECTED: 'connected',
  SYNCHRONIZING: 'synchronizing',
  DISCONNECTED: 'disconnected'
}

const useSimulationStore = create((set, get) => ({
  // Configuration de la simulation
  latencyRange: { min: 100, max: 1500 },
  packetLossRate: 0.01, // 1% de perte
  syncMode: SYNC_MODES.REAL_TIME,
  connectionStatus: CONNECTION_STATUS.CONNECTED,
  
  // Métriques en temps réel
  currentLatency: 0,
  packetsLost: 0,
  totalPackets: 0,
  
  // Queue d'événements en attente
  eventQueue: [],
  processingQueue: false,
  
  // Logs d'activité
  activityLogs: [],
  maxLogs: 100,
  
  // Actions
  simulateLatency: () => {
    const state = get()
    const latency = Math.random() * (state.latencyRange.max - state.latencyRange.min) + state.latencyRange.min
    set({ currentLatency: Math.round(latency) })
    return latency
  },
  
  shouldDropPacket: () => {
    const state = get()
    const shouldDrop = Math.random() < state.packetLossRate
    
    set(state => ({
      totalPackets: state.totalPackets + 1,
      packetsLost: shouldDrop ? state.packetsLost + 1 : state.packetsLost
    }))
    
    return shouldDrop
  },
  
  addToEventQueue: (event) => {
    const state = get()
    const newQueue = [...state.eventQueue, {
      ...event,
      id: Date.now() + Math.random(),
      timestamp: Date.now(),
      processed: false
    }]
    
    set({ eventQueue: newQueue })
    
    // Traiter la queue si elle n'est pas déjà en cours de traitement
    if (!state.processingQueue) {
      get().processEventQueue()
    }
  },
  
  processEventQueue: async () => {
    set({ processingQueue: true })
    
    while (true) {
      const state = get()
      const nextEvent = state.eventQueue.find(event => !event.processed)
      
      if (!nextEvent) {
        break
      }
      
      // Simuler la latence
      const latency = get().simulateLatency()
      
      // Vérifier la perte de paquets
      if (get().shouldDropPacket()) {
        // Marquer comme traité mais ignorer
        const updatedQueue = state.eventQueue.map(event =>
          event.id === nextEvent.id ? { ...event, processed: true, dropped: true } : event
        )
        set({ eventQueue: updatedQueue })
        
        get().addLog({
          type: 'packet-loss',
          message: `Paquet perdu: ${nextEvent.type}`,
          userId: nextEvent.userId,
          timestamp: Date.now()
        })
        
        continue
      }
      
      // Attendre la latence simulée
      await new Promise(resolve => setTimeout(resolve, latency))
      
      // Traiter l'événement
      if (nextEvent.callback) {
        try {
          await nextEvent.callback(nextEvent)
          
          get().addLog({
            type: 'operation',
            message: `${nextEvent.type} par ${nextEvent.userName || 'Utilisateur'}`,
            userId: nextEvent.userId,
            timestamp: Date.now(),
            latency: Math.round(latency)
          })
        } catch (error) {
          console.error('Erreur lors du traitement de l\'événement:', error)
        }
      }
      
      // Marquer comme traité
      const updatedQueue = get().eventQueue.map(event =>
        event.id === nextEvent.id ? { ...event, processed: true } : event
      )
      set({ eventQueue: updatedQueue })
    }
    
    // Nettoyer les événements traités
    const cleanQueue = get().eventQueue.filter(event => !event.processed)
    set({ eventQueue: cleanQueue, processingQueue: false })
  },
  
  addLog: (log) => {
    const state = get()
    const newLogs = [log, ...state.activityLogs].slice(0, state.maxLogs)
    set({ activityLogs: newLogs })
  },
  
  setSyncMode: (mode) => {
    set({ syncMode: mode })
    
    // Changer le statut de connexion selon le mode
    let status = CONNECTION_STATUS.CONNECTED
    if (mode === SYNC_MODES.DELAYED) {
      status = CONNECTION_STATUS.SYNCHRONIZING
    } else if (mode === SYNC_MODES.OFFLINE) {
      status = CONNECTION_STATUS.DISCONNECTED
    }
    
    set({ connectionStatus: status })
    
    // Ajouter un log pour indiquer le changement de mode
    get().addLog({
      type: 'connection',
      message: `Mode changé: ${mode === SYNC_MODES.REAL_TIME ? 'Temps réel' : mode === SYNC_MODES.DELAYED ? 'Différé' : 'Hors ligne'}`,
      timestamp: Date.now()
    })
  },
  
  setConnectionStatus: (status) => {
    set({ connectionStatus: status })
  },
  
  // Simuler une déconnexion temporaire
  simulateDisconnection: (duration = 5000) => {
    set({ connectionStatus: CONNECTION_STATUS.DISCONNECTED })
    
    setTimeout(() => {
      set({ connectionStatus: CONNECTION_STATUS.SYNCHRONIZING })
      
      setTimeout(() => {
        set({ connectionStatus: CONNECTION_STATUS.CONNECTED })
      }, 1000)
    }, duration)
  },
  
  // Générer une opération aléatoire d'un utilisateur simulé
  generateRandomOperation: (users, documentContent) => {
    if (!users.length || !documentContent) return null
    
    const user = users[Math.floor(Math.random() * users.length)]
    const operations = [OPERATION_TYPES.INSERT, OPERATION_TYPES.DELETE]
    const operationType = operations[Math.floor(Math.random() * operations.length)]
    
    const contentLength = documentContent.length
    const position = Math.floor(Math.random() * (contentLength + 1))
    
    let operation = {
      type: operationType,
      userId: user.id,
      userName: user.name,
      position,
      timestamp: Date.now()
    }
    
    if (operationType === OPERATION_TYPES.INSERT) {
      // Textes en français avec du sens
      const texts = [
        ' ',
        '\n',
        'important',
        'essentiel',
        'nécessaire',
        'optimal',
        'efficace',
        'performant',
        'robuste',
        'scalable',
        'moderne',
        'innovant',
        ', ',
        '. ',
        ' et ',
        ' pour ',
        ' avec ',
        ' dans ',
        'La ',
        'Le ',
        'Cette ',
        'Ce ',
        'fonctionnalité',
        'amélioration',
        'optimisation',
        'correction',
        'mise à jour',
        'développement',
        'implémentation',
        'intégration'
      ]
      operation.text = texts[Math.floor(Math.random() * texts.length)]
    } else if (operationType === OPERATION_TYPES.DELETE) {
      const maxDelete = Math.min(3, contentLength - position)
      operation.length = Math.max(1, Math.floor(Math.random() * maxDelete))
    }
    
    return operation
  },
  
  // Obtenir les statistiques de performance
  getPerformanceStats: () => {
    const state = get()
    return {
      latency: state.currentLatency,
      packetLoss: state.totalPackets > 0 ? (state.packetsLost / state.totalPackets * 100).toFixed(1) : 0,
      queueSize: state.eventQueue.length,
      totalPackets: state.totalPackets,
      packetsLost: state.packetsLost
    }
  },
  
  // Réinitialiser les métriques
  resetMetrics: () => {
    set({
      currentLatency: 0,
      packetsLost: 0,
      totalPackets: 0,
      eventQueue: [],
      activityLogs: []
    })
  }
}))

export default useSimulationStore