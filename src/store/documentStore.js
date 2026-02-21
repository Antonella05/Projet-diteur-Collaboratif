import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

// Types d'opérations pour l'historique
export const OPERATION_TYPES = {
  INSERT: 'insert',
  DELETE: 'delete',
  REPLACE: 'replace'
}

const useDocumentStore = create(
  subscribeWithSelector((set, get) => ({
    // État du document
    content: 'Projet de Développement Web - Éditeur Collaboratif\n\nObjectif du Projet :\nCréer une application web moderne permettant la collaboration en temps réel entre plusieurs développeurs.\n\nFonctionnalités Principales :\n- Édition collaborative en temps réel\n- Gestion des conflits automatique\n- Interface utilisateur intuitive\n- Support du mode sombre et clair\n\nÉquipe de Développement :\n- Jonathan Tamuzo Menga : Architecture et Backend\n- TAMADAHO Divine : Frontend et Design\n- TAMADAHO Peace : Tests et Qualité\n\nProchaines Étapes :\n1. Finaliser l\'interface utilisateur\n2. Implémenter les tests unitaires\n3. Déployer en production\n4. Recueillir les retours utilisateurs',
    title: 'Projet Éditeur Collaboratif',
    
    // Historique pour undo/redo
    history: [],
    historyIndex: -1,
    maxHistorySize: 100,
    
    // Métadonnées
    lastModified: Date.now(),
    documentSize: 0,
    
    // Limites de sécurité
    maxDocumentSize: 1000000, // 1MB
    maxTitleLength: 200,
    
    // Actions
    updateContent: (newContent, operation = null) => {
      const state = get()
      
      // Validation de la taille du document
      if (newContent.length > state.maxDocumentSize) {
        console.warn(`Document trop volumineux (${newContent.length} caractères, max: ${state.maxDocumentSize})`)
        return false
      }
      
      const oldContent = state.content
      
      // Ajouter à l'historique si c'est une vraie modification utilisateur
      if (operation && operation.source === 'user') {
        const newHistory = state.history.slice(0, state.historyIndex + 1)
        newHistory.push({
          id: Date.now(),
          type: operation.type,
          content: oldContent,
          timestamp: Date.now(),
          position: operation.position || 0,
          length: operation.length || 0,
          text: operation.text || ''
        })
        
        // Limiter la taille de l'historique
        if (newHistory.length > state.maxHistorySize) {
          newHistory.shift()
        }
        
        set({
          content: newContent,
          history: newHistory,
          historyIndex: newHistory.length - 1,
          lastModified: Date.now(),
          documentSize: newContent.length
        })
      } else {
        set({
          content: newContent,
          lastModified: Date.now(),
          documentSize: newContent.length
        })
      }
    },
    
    updateTitle: (newTitle) => {
      const state = get()
      
      // Validation de la longueur du titre
      if (newTitle.length > state.maxTitleLength) {
        console.warn(`Titre trop long (${newTitle.length} caractères, max: ${state.maxTitleLength})`)
        return false
      }
      
      set({ title: newTitle })
      return true
    },
    
    // Undo/Redo
    undo: () => {
      const state = get()
      if (state.historyIndex >= 0) {
        const historyItem = state.history[state.historyIndex]
        set({
          content: historyItem.content,
          historyIndex: state.historyIndex - 1,
          lastModified: Date.now(),
          documentSize: historyItem.content.length
        })
        return true
      }
      return false
    },
    
    redo: () => {
      const state = get()
      if (state.historyIndex < state.history.length - 1) {
        const nextIndex = state.historyIndex + 1
        // Récupérer le contenu actuel pour le redo
        const currentContent = state.content
        
        // Appliquer l'opération suivante pour obtenir le nouveau contenu
        const nextHistoryItem = state.history[nextIndex]
        
        // Le contenu à restaurer est celui APRÈS l'opération
        // On doit recalculer en appliquant l'opération
        let newContent = currentContent
        
        if (nextHistoryItem.type === OPERATION_TYPES.INSERT) {
          newContent = 
            currentContent.slice(0, nextHistoryItem.position) +
            nextHistoryItem.text +
            currentContent.slice(nextHistoryItem.position)
        } else if (nextHistoryItem.type === OPERATION_TYPES.DELETE) {
          newContent = 
            currentContent.slice(0, nextHistoryItem.position) +
            currentContent.slice(nextHistoryItem.position + nextHistoryItem.length)
        }
        
        set({
          content: newContent,
          historyIndex: nextIndex,
          lastModified: Date.now(),
          documentSize: newContent.length
        })
        return true
      }
      return false
    },
    
    canUndo: () => get().historyIndex >= 0,
    canRedo: () => get().historyIndex < get().history.length - 1,
    
    // Appliquer une opération distante (d'un autre utilisateur)
    applyRemoteOperation: (operation) => {
      const state = get()
      let newContent = state.content
      
      switch (operation.type) {
        case OPERATION_TYPES.INSERT:
          newContent = 
            state.content.slice(0, operation.position) +
            operation.text +
            state.content.slice(operation.position)
          break
          
        case OPERATION_TYPES.DELETE:
          newContent = 
            state.content.slice(0, operation.position) +
            state.content.slice(operation.position + operation.length)
          break
          
        case OPERATION_TYPES.REPLACE:
          newContent = 
            state.content.slice(0, operation.position) +
            operation.text +
            state.content.slice(operation.position + operation.length)
          break
      }
      
      set({
        content: newContent,
        lastModified: Date.now(),
        documentSize: newContent.length
      })
    },
    
    // Réinitialiser le document
    reset: () => {
      set({
        content: '',
        title: 'Document sans titre',
        history: [],
        historyIndex: -1,
        lastModified: Date.now(),
        documentSize: 0
      })
    }
  }))
)

export default useDocumentStore