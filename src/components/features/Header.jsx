import React, { useState, useCallback } from 'react'
import useDocumentStore from '../../store/documentStore'
import useSimulationStore, { CONNECTION_STATUS, SYNC_MODES } from '../../store/simulationStore'
import useUIStore, { THEMES } from '../../store/uiStore'

const Header = React.memo(() => {
  const { title, updateTitle, undo, redo, canUndo, canRedo } = useDocumentStore()
  const { connectionStatus, syncMode, setSyncMode } = useSimulationStore()
  const { 
    toggleLeftPanel, 
    toggleRightPanel, 
    theme, 
    toggleTheme,
    fontSize,
    increaseFontSize,
    decreaseFontSize,
    toggleLineNumbers,
    showLineNumbers,
    toggleWordWrap,
    wordWrap
  } = useUIStore()
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [tempTitle, setTempTitle] = useState(title)
  const [showSettings, setShowSettings] = useState(false)
  const [showSyncMenu, setShowSyncMenu] = useState(false)

  const handleTitleClick = useCallback(() => {
    setIsEditingTitle(true)
    setTempTitle(title)
  }, [title])

  const handleTitleSubmit = useCallback(() => {
    updateTitle(tempTitle.trim() || 'Document sans titre')
    setIsEditingTitle(false)
  }, [tempTitle, updateTitle])

  const handleTitleKeyDown = useCallback((e) => {
    if (e.key === 'Enter') {
      handleTitleSubmit()
    } else if (e.key === 'Escape') {
      setTempTitle(title)
      setIsEditingTitle(false)
    }
  }, [handleTitleSubmit, title])

  const handleUndo = useCallback(() => {
    undo()
  }, [undo])

  const handleRedo = useCallback(() => {
    redo()
  }, [redo])

  const getStatusColor = () => {
    switch (connectionStatus) {
      case CONNECTION_STATUS.CONNECTED:
        return 'text-green-400'
      case CONNECTION_STATUS.SYNCHRONIZING:
        return 'text-yellow-400'
      case CONNECTION_STATUS.DISCONNECTED:
        return 'text-red-400'
      default:
        return 'text-gray-400'
    }
  }

  const getStatusText = () => {
    switch (connectionStatus) {
      case CONNECTION_STATUS.CONNECTED:
        return 'Connecté'
      case CONNECTION_STATUS.SYNCHRONIZING:
        return 'Synchronisation...'
      case CONNECTION_STATUS.DISCONNECTED:
        return 'Déconnecté'
      default:
        return 'Inconnu'
    }
  }

  const getSyncModeText = () => {
    switch (syncMode) {
      case 'real-time':
        return 'Temps réel'
      case 'delayed':
        return 'Différé'
      case 'offline':
        return 'Hors ligne'
      default:
        return 'Inconnu'
    }
  }

  const handleSyncModeChange = (mode) => {
    setSyncMode(mode)
    setShowSyncMenu(false)
  }

  return (
    <header className="h-14 bg-editor-light-sidebar dark:bg-editor-sidebar border-b border-gray-300 dark:border-gray-700 flex items-center px-4 flex-shrink-0 transition-colors duration-300">
      {/* Boutons de panneau */}
      <div className="flex items-center space-x-2 mr-4">
        <button
          onClick={toggleLeftPanel}
          className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
          title="Basculer le panneau gauche"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Titre du document */}
      <div className="flex-1 flex items-center">
        {isEditingTitle ? (
          <input
            type="text"
            value={tempTitle}
            onChange={(e) => setTempTitle(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={handleTitleKeyDown}
            className="bg-transparent border-b border-blue-400 outline-none text-lg font-medium px-2 py-1 text-editor-light-text dark:text-editor-text"
            autoFocus
          />
        ) : (
          <h1
            onClick={handleTitleClick}
            className="text-lg font-medium cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 px-2 py-1 rounded transition-colors"
            title="Cliquer pour modifier"
          >
            {title}
          </h1>
        )}
      </div>

      {/* Contrôles */}
      <div className="flex items-center space-x-4">
        {/* Undo/Redo */}
        <div className="flex items-center space-x-1">
          <button
            onClick={handleUndo}
            disabled={!canUndo()}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Annuler (Ctrl+Z)"
            aria-label="Annuler la dernière modification"
            aria-disabled={!canUndo()}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
          </button>
          <button
            onClick={handleRedo}
            disabled={!canRedo()}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Rétablir (Ctrl+Y)"
            aria-label="Rétablir la modification annulée"
            aria-disabled={!canRedo()}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2m18-10l-6-6m6 6l-6 6" />
            </svg>
          </button>
        </div>

        {/* Contrôles de police */}
        <div className="flex items-center space-x-1 border-l border-gray-300 dark:border-gray-600 pl-4">
          <button
            onClick={decreaseFontSize}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
            title="Réduire la taille de police"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
          <span className="text-xs font-medium min-w-[2rem] text-center">{fontSize}px</span>
          <button
            onClick={increaseFontSize}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
            title="Augmenter la taille de police"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        {/* Bouton de paramètres */}
        <div className="relative border-l border-gray-300 dark:border-gray-600 pl-4">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
            title="Paramètres"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
          
          {/* Menu déroulant des paramètres */}
          {showSettings && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
              <div className="p-2">
                <button
                  onClick={() => {
                    toggleLineNumbers()
                    setShowSettings(false)
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors text-gray-800 dark:text-gray-200"
                >
                  <span className="text-sm">Numéros de ligne</span>
                  <div className={`w-10 h-5 rounded-full transition-colors ${showLineNumbers ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform mt-0.5 ${showLineNumbers ? 'translate-x-5 ml-0.5' : 'translate-x-0.5'}`} />
                  </div>
                </button>
                
                <button
                  onClick={() => {
                    toggleWordWrap()
                    setShowSettings(false)
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors text-gray-800 dark:text-gray-200"
                >
                  <span className="text-sm">Retour à la ligne</span>
                  <div className={`w-10 h-5 rounded-full transition-colors ${wordWrap ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform mt-0.5 ${wordWrap ? 'translate-x-5 ml-0.5' : 'translate-x-0.5'}`} />
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bouton de thème */}
        <button
          onClick={toggleTheme}
          className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
          title={theme === THEMES.DARK ? 'Mode clair' : 'Mode sombre'}
        >
          {theme === THEMES.DARK ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>

        {/* Indicateur de statut et mode de synchronisation */}
        <div className="flex items-center space-x-2 border-l border-gray-300 dark:border-gray-600 pl-4 relative">
          <div className={`w-2 h-2 rounded-full ${getStatusColor()}`} />
          <button
            onClick={() => setShowSyncMenu(!showSyncMenu)}
            className="flex items-center space-x-1 text-sm hover:bg-gray-200 dark:hover:bg-gray-700 px-2 py-1 rounded transition-colors"
            title="Changer le mode de synchronisation"
          >
            <span className={getStatusColor()}>
              {getStatusText()}
            </span>
            <svg className="w-3 h-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          {/* Menu déroulant des modes de synchronisation */}
          {showSyncMenu && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
              <div className="p-2">
                <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                  Mode de synchronisation
                </div>
                
                <button
                  onClick={() => handleSyncModeChange('real-time')}
                  className={`w-full flex items-start px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors ${
                    syncMode === 'real-time' ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                  }`}
                >
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                      Temps réel
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                      Synchronisation instantanée (50-200ms)
                    </div>
                  </div>
                  {syncMode === 'real-time' && (
                    <svg className="w-4 h-4 text-blue-500 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
                
                <button
                  onClick={() => handleSyncModeChange('delayed')}
                  className={`w-full flex items-start px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors ${
                    syncMode === 'delayed' ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                  }`}
                >
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                      Différé
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                      Synchronisation avec délai (1-3s)
                    </div>
                  </div>
                  {syncMode === 'delayed' && (
                    <svg className="w-4 h-4 text-blue-500 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
                
                <button
                  onClick={() => handleSyncModeChange('offline')}
                  className={`w-full flex items-start px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors ${
                    syncMode === 'offline' ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                  }`}
                >
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium text-gray-800 dark:text-gray-200">
                      Hors ligne
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                      Aucune synchronisation
                    </div>
                  </div>
                  {syncMode === 'offline' && (
                    <svg className="w-4 h-4 text-blue-500 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bouton panneau droit */}
        <button
          onClick={toggleRightPanel}
          className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
          title="Basculer le panneau droit"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v2m0 0a2 2 0 012 2v2a2 2 0 01-2 2" />
          </svg>
        </button>
      </div>
    </header>
  )
})

Header.displayName = 'Header'

export default Header
