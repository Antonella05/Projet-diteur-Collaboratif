import React, { useEffect } from 'react'
import Header from './components/features/Header'
import LeftPanel from './components/features/LeftPanel'
import Editor from './components/features/Editor'
import RightPanel from './components/features/RightPanel'
import Footer from './components/features/Footer'
import collaborationService from './services/collaborationService'
import useUIStore, { THEMES } from './store/uiStore'

function App() {
  const { leftPanelCollapsed, rightPanelCollapsed, leftPanelWidth, rightPanelWidth, theme } = useUIStore()

  useEffect(() => {
    // Initialiser le thème au démarrage
    if (theme === THEMES.DARK) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    
    // Démarrer le service de collaboration au montage
    collaborationService.start()
    
    // Nettoyer au démontage
    return () => {
      collaborationService.stop()
    }
  }, [theme])

  return (
    <div className="h-screen bg-editor-light-bg dark:bg-editor-bg text-editor-light-text dark:text-editor-text flex flex-col overflow-hidden transition-colors duration-300">
      {/* Header */}
      <Header />
      
      {/* Corps principal */}
      <div className="flex-1 flex overflow-hidden">
        {/* Panneau gauche */}
        {!leftPanelCollapsed && (
          <div 
            className="bg-editor-light-sidebar dark:bg-editor-sidebar border-r border-gray-300 dark:border-gray-700 flex-shrink-0 transition-colors duration-300"
            style={{ width: leftPanelWidth }}
          >
            <LeftPanel />
          </div>
        )}
        
        {/* Éditeur central */}
        <div className="flex-1 flex flex-col min-w-0">
          <Editor />
        </div>
        
        {/* Panneau droit */}
        {!rightPanelCollapsed && (
          <div 
            className="bg-editor-light-sidebar dark:bg-editor-sidebar border-l border-gray-300 dark:border-gray-700 flex-shrink-0 transition-colors duration-300"
            style={{ width: rightPanelWidth }}
          >
            <RightPanel />
          </div>
        )}
      </div>
      
      {/* Footer */}
      <Footer />
    </div>
  )
}

export default App