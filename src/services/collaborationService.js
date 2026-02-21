import useDocumentStore, { OPERATION_TYPES } from '../store/documentStore'
import useUsersStore from '../store/usersStore'
import useSimulationStore from '../store/simulationStore'
import useUIStore from '../store/uiStore'

class CollaborationService {
  constructor() {
    this.isRunning = false
    this.simulationInterval = null
    this.chatInterval = null
  }
  
  // Démarrer la simulation collaborative
  start() {
    if (this.isRunning) return
    
    this.isRunning = true
    console.log('[START] Service de collaboration démarré')
    
    // Simuler des opérations d'autres utilisateurs toutes les 3-8 secondes
    this.simulationInterval = setInterval(() => {
      this.simulateUserOperation()
    }, Math.random() * 5000 + 3000)
    
    // Simuler des messages de chat toutes les 10-30 secondes
    this.chatInterval = setInterval(() => {
      this.simulateChatActivity()
    }, Math.random() * 20000 + 10000)
    
    // Simuler des mouvements de curseur
    this.startCursorSimulation()
  }
  
  // Arrêter la simulation
  stop() {
    this.isRunning = false
    
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval)
      this.simulationInterval = null
    }
    
    if (this.chatInterval) {
      clearInterval(this.chatInterval)
      this.chatInterval = null
    }
    
    console.log('[STOP] Service de collaboration arrêté')
  }
  
  // Simuler une opération d'un utilisateur distant
  simulateUserOperation() {
    const documentStore = useDocumentStore.getState()
    const usersStore = useUsersStore.getState()
    const simulationStore = useSimulationStore.getState()
    
    // Ne pas simuler d'opérations en mode hors ligne
    if (simulationStore.syncMode === 'offline') {
      return
    }
    
    const users = usersStore.getOnlineUsers()
    if (!users.length) return
    
    const operation = simulationStore.generateRandomOperation(users, documentStore.content)
    if (!operation) return
    
    // Marquer l'utilisateur comme en train d'écrire
    usersStore.setUserTyping(operation.userId, true)
    
    // Ajuster la latence selon le mode
    const originalLatencyRange = simulationStore.latencyRange
    if (simulationStore.syncMode === 'real-time') {
      simulationStore.latencyRange = { min: 50, max: 200 }
    } else if (simulationStore.syncMode === 'delayed') {
      simulationStore.latencyRange = { min: 1000, max: 3000 }
    }
    
    // Ajouter l'opération à la queue avec latence simulée
    simulationStore.addToEventQueue({
      type: 'document-operation',
      userId: operation.userId,
      userName: operation.userName,
      ...operation,
      callback: async (event) => {
        // Appliquer l'opération au document
        documentStore.applyRemoteOperation(event)
        
        // Incrémenter le compteur d'opérations
        usersStore.incrementOperationCount(event.userId)
        
        // Mettre à jour la position du curseur
        const newPosition = this.calculateNewCursorPosition(event)
        usersStore.updateUserCursor(event.userId, newPosition)
        
        // Arrêter l'indicateur d'écriture après un délai
        setTimeout(() => {
          usersStore.setUserTyping(event.userId, false)
        }, 500)
      }
    })
    
    // Restaurer la latence originale
    setTimeout(() => {
      simulationStore.latencyRange = originalLatencyRange
    }, 100)
  }
  
  // Calculer la nouvelle position du curseur après une opération
  calculateNewCursorPosition(operation) {
    let newPosition = operation.position
    
    if (operation.type === OPERATION_TYPES.INSERT) {
      newPosition += operation.text.length
    }
    
    return Math.max(0, newPosition)
  }
  
  // Simuler l'activité de chat
  simulateChatActivity() {
    const usersStore = useUsersStore.getState()
    const uiStore = useUIStore.getState()
    
    const users = usersStore.getOnlineUsers()
    if (!users.length) return
    
    // 30% de chance d'envoyer un message
    if (Math.random() < 0.3) {
      uiStore.simulateChatMessage(users)
    }
  }
  
  // Simuler les mouvements de curseur
  startCursorSimulation() {
    const updateCursors = () => {
      if (!this.isRunning) return
      
      const documentStore = useDocumentStore.getState()
      const usersStore = useUsersStore.getState()
      
      const users = usersStore.getOnlineUsers()
      const contentLength = documentStore.content.length
      
      users.forEach(user => {
        // Mouvement aléatoire du curseur (20% de chance)
        if (Math.random() < 0.2) {
          const position = Math.floor(Math.random() * (contentLength + 1))
          const { line, column } = this.positionToLineColumn(documentStore.content, position)
          usersStore.updateUserCursor(user.id, position, line, column)
        }
      })
      
      // Répéter toutes les 2-5 secondes
      setTimeout(updateCursors, Math.random() * 3000 + 2000)
    }
    
    updateCursors()
  }
  
  // Convertir une position absolue en ligne/colonne
  positionToLineColumn(content, position) {
    const lines = content.slice(0, position).split('\n')
    return {
      line: lines.length - 1,
      column: lines[lines.length - 1].length
    }
  }
  
  // Traiter une opération de l'utilisateur actuel
  processUserOperation(operation) {
    const simulationStore = useSimulationStore.getState()
    const { syncMode } = simulationStore
    
    // Comportement selon le mode de synchronisation
    if (syncMode === 'offline') {
      // Mode hors ligne : pas de synchronisation, opération locale uniquement
      console.log('[OFFLINE] Opération stockée localement')
      simulationStore.addLog({
        type: 'connection',
        message: 'Mode hors ligne - Modifications non synchronisées',
        timestamp: Date.now()
      })
      return
    }
    
    if (syncMode === 'real-time') {
      // Mode temps réel : latence minimale (50-200ms)
      const originalLatencyRange = simulationStore.latencyRange
      simulationStore.latencyRange = { min: 50, max: 200 }
      
      simulationStore.addToEventQueue({
        type: 'user-operation',
        userId: 'current-user',
        userName: 'Vous',
        ...operation,
        callback: async (event) => {
          console.log('[REAL-TIME] Opération synchronisée instantanément')
        }
      })
      
      // Restaurer la latence originale
      setTimeout(() => {
        simulationStore.latencyRange = originalLatencyRange
      }, 100)
    } else if (syncMode === 'delayed') {
      // Mode différé : latence élevée (1000-3000ms)
      const originalLatencyRange = simulationStore.latencyRange
      simulationStore.latencyRange = { min: 1000, max: 3000 }
      
      simulationStore.addToEventQueue({
        type: 'user-operation',
        userId: 'current-user',
        userName: 'Vous',
        ...operation,
        callback: async (event) => {
          console.log('[DELAYED] Opération synchronisée avec délai')
        }
      })
      
      // Restaurer la latence originale
      setTimeout(() => {
        simulationStore.latencyRange = originalLatencyRange
      }, 100)
    }
  }
  
  // Gérer les conflits (implémentation simplifiée)
  resolveConflict(localOperation, remoteOperation) {
    // Transformation opérationnelle simplifiée
    // Dans un vrai système, on utiliserait des algorithmes comme OT ou CRDT
    
    if (localOperation.position <= remoteOperation.position) {
      // L'opération locale est avant l'opération distante
      return {
        local: localOperation,
        remote: {
          ...remoteOperation,
          position: this.transformPosition(remoteOperation.position, localOperation)
        }
      }
    } else {
      // L'opération distante est avant l'opération locale
      return {
        local: {
          ...localOperation,
          position: this.transformPosition(localOperation.position, remoteOperation)
        },
        remote: remoteOperation
      }
    }
  }
  
  // Transformer une position selon une opération précédente
  transformPosition(position, operation) {
    if (operation.type === OPERATION_TYPES.INSERT) {
      return position + operation.text.length
    } else if (operation.type === OPERATION_TYPES.DELETE) {
      return Math.max(0, position - operation.length)
    }
    return position
  }
  
  // Obtenir les statistiques de collaboration
  getCollaborationStats() {
    const usersStore = useUsersStore.getState()
    const simulationStore = useSimulationStore.getState()
    
    return {
      onlineUsers: usersStore.getOnlineUsers().length,
      typingUsers: usersStore.typingUsers.size,
      totalOperations: Array.from(usersStore.operationCounts.values()).reduce((a, b) => a + b, 0),
      ...simulationStore.getPerformanceStats()
    }
  }
}

// Instance singleton
const collaborationService = new CollaborationService()

export default collaborationService