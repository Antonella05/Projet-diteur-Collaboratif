import React from 'react'
import useDocumentStore from '../../store/documentStore'
import useSimulationStore, { SYNC_MODES } from '../../store/simulationStore'
import useUsersStore from '../../store/usersStore'
import { formatFileSize } from '../../utils/textUtils'

const Footer = React.memo(() => {
  const { documentSize } = useDocumentStore()
  const { syncMode, setSyncMode, currentLatency, getPerformanceStats } = useSimulationStore()
  const { users } = useUsersStore()
  
  const stats = getPerformanceStats()
  const onlineUsers = users.filter(u => u.isOnline).length + 1 // +1 pour l'utilisateur actuel
  
  const getSyncModeLabel = (mode) => {
    switch (mode) {
      case SYNC_MODES.REAL_TIME:
        return 'Temps réel'
      case SYNC_MODES.DELAYED:
        return 'Différé'
      case SYNC_MODES.OFFLINE:
        return 'Hors ligne'
      default:
        return 'Inconnu'
    }
  }
  
  const getSyncModeColor = (mode) => {
    switch (mode) {
      case SYNC_MODES.REAL_TIME:
        return 'text-green-400'
      case SYNC_MODES.DELAYED:
        return 'text-yellow-400'
      case SYNC_MODES.OFFLINE:
        return 'text-red-400'
      default:
        return 'text-gray-400'
    }
  }
  
  const handleSyncModeChange = (e) => {
    setSyncMode(e.target.value)
  }
  
  return (
    <footer className="h-8 bg-editor-light-sidebar dark:bg-editor-sidebar border-t border-gray-300 dark:border-gray-700 flex items-center px-4 text-xs text-gray-600 dark:text-gray-400 flex-shrink-0 transition-colors duration-300">
      <div className="flex items-center space-x-6 flex-1">
        {/* Taille du document */}
        <div className="flex items-center space-x-1">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>{formatFileSize(documentSize)}</span>
        </div>
        
        {/* Utilisateurs en ligne */}
        <div className="flex items-center space-x-1">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
          </svg>
          <span>{onlineUsers} utilisateur{onlineUsers > 1 ? 's' : ''}</span>
        </div>
        
        {/* Mode de synchronisation */}
        <div className="flex items-center space-x-2">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <select
            value={syncMode}
            onChange={handleSyncModeChange}
            className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded px-2 py-0.5 text-xs cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
          >
            <option value={SYNC_MODES.REAL_TIME}>Temps réel</option>
            <option value={SYNC_MODES.DELAYED}>Différé</option>
            <option value={SYNC_MODES.OFFLINE}>Hors ligne</option>
          </select>
        </div>
        
        {/* Latence */}
        <div className="flex items-center space-x-1">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span className={currentLatency > 500 ? 'text-yellow-600 dark:text-yellow-400' : currentLatency > 1000 ? 'text-red-600 dark:text-red-400' : ''}>
            {currentLatency}ms
          </span>
        </div>
        
        {/* Perte de paquets */}
        {stats.packetLoss > 0 && (
          <div className="flex items-center space-x-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <span className="text-red-600 dark:text-red-400">{stats.packetLoss}% perte</span>
          </div>
        )}
      </div>
      
      {/* Informations de performance */}
      <div className="flex items-center space-x-4 text-xs">
        <span>Queue: {stats.queueSize}</span>
        <span>Paquets: {stats.totalPackets}</span>
        {stats.packetsLost > 0 && (
          <span className="text-red-600 dark:text-red-400">Perdus: {stats.packetsLost}</span>
        )}
      </div>
    </footer>
  )
})

Footer.displayName = 'Footer'

export default Footer