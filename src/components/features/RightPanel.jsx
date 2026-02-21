import React, { useRef, useEffect } from 'react'
import useUIStore, { RIGHT_PANEL_TABS } from '../../store/uiStore'
import useSimulationStore from '../../store/simulationStore'
import useUsersStore from '../../store/usersStore'
import { formatTimestamp } from '../../utils/textUtils'

// Composant pour les onglets
const TabButton = React.memo(({ tab, activeTab, onClick, children }) => {
  const isActive = tab === activeTab
  
  return (
    <button
      onClick={() => onClick(tab)}
      className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
        isActive
          ? 'text-blue-500 dark:text-blue-400 border-blue-500 dark:border-blue-400'
          : 'text-gray-600 dark:text-gray-400 border-transparent hover:text-gray-800 dark:hover:text-white hover:border-gray-400 dark:hover:border-gray-600'
      }`}
    >
      {children}
    </button>
  )
})

TabButton.displayName = 'TabButton'

// Composant pour les logs d'activité
const ActivityLogs = React.memo(() => {
  const { activityLogs } = useSimulationStore()
  const scrollRef = useRef(null)
  
  // Auto-scroll vers le bas quand de nouveaux logs arrivent (les plus récents sont en bas maintenant)
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [activityLogs])
  
  const getLogIcon = (type) => {
    switch (type) {
      case 'operation':
        return 'Édition'
      case 'packet-loss':
        return 'Perte'
      case 'connection':
        return 'Connexion'
      default:
        return 'Info'
    }
  }
  
  const getLogColor = (type) => {
    switch (type) {
      case 'operation':
        return 'text-green-600 dark:text-green-400'
      case 'packet-loss':
        return 'text-red-600 dark:text-red-400'
      case 'connection':
        return 'text-blue-600 dark:text-blue-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }
  
  const getLatencyColor = (latency) => {
    if (!latency) return 'text-gray-500'
    if (latency < 200) return 'text-green-500'
    if (latency < 1000) return 'text-yellow-500'
    return 'text-red-500'
  }
  
  return (
    <div className="flex-1 flex flex-col h-full">
      <div className="p-3 border-b border-gray-300 dark:border-gray-700 flex-shrink-0">
        <h3 className="text-sm font-medium text-gray-800 dark:text-white">Journal d'activité</h3>
        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
          {activityLogs.length} événement{activityLogs.length !== 1 ? 's' : ''}
        </p>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-2 space-y-2 editor-scrollbar min-h-0"
      >
        {activityLogs.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-500 py-8">
            <p>Aucune activité pour le moment</p>
            <p className="text-xs mt-1">Les opérations apparaîtront ici</p>
          </div>
        ) : (
          [...activityLogs].reverse().map((log, index) => (
            <div
              key={activityLogs.length - 1 - index}
              className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3 text-sm transition-colors duration-300"
            >
              <div className="flex items-start space-x-2">
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-gray-200 dark:bg-gray-700">{getLogIcon(log.type)}</span>
                <div className="flex-1 min-w-0">
                  <p className={`${getLogColor(log.type)} font-medium`}>
                    {log.message}
                  </p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-500 dark:text-gray-500">
                      {formatTimestamp(log.timestamp)}
                    </span>
                    {log.latency && (
                      <span className={`text-xs font-medium ${getLatencyColor(log.latency)}`}>
                        {log.latency}ms
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
})

ActivityLogs.displayName = 'ActivityLogs'

// Composant pour le chat
const ChatPanel = React.memo(() => {
  const { chatMessages, addChatMessage } = useUIStore()
  const { currentUser } = useUsersStore()
  const scrollRef = useRef(null)
  const textareaRef = useRef(null)
  
  // Auto-scroll vers le bas quand de nouveaux messages arrivent
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [chatMessages])
  
  // Auto-resize du textarea
  const handleTextareaChange = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px'
    }
  }
  
  const handleSendMessage = (e) => {
    e.preventDefault()
    const message = textareaRef.current.value.trim()
    
    if (message) {
      addChatMessage({
        userId: currentUser.id,
        userName: currentUser.name,
        message,
        color: currentUser.color
      })
      textareaRef.current.value = ''
      textareaRef.current.style.height = 'auto'
      textareaRef.current.focus()
    }
  }
  
  const handleKeyDown = (e) => {
    // Envoyer avec Ctrl+Enter ou Cmd+Enter
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSendMessage(e)
    }
  }
  
  return (
    <div className="flex-1 flex flex-col h-full">
      <div className="p-3 border-b border-gray-300 dark:border-gray-700 flex-shrink-0">
        <h3 className="text-sm font-medium text-gray-800 dark:text-white">Chat collaboratif</h3>
        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
          {chatMessages.length} message{chatMessages.length !== 1 ? 's' : ''}
        </p>
      </div>
      
      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-2 space-y-3 editor-scrollbar min-h-0"
      >
        {chatMessages.map((msg) => {
          const isCurrentUser = msg.userId === currentUser.id
          
          return (
            <div key={msg.id} className="flex space-x-2">
              <div 
                className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0 mt-1"
                style={{ backgroundColor: msg.color }}
              >
                {msg.userName.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-800 dark:text-white">
                    {msg.userName}
                    {isCurrentUser && (
                      <span className="ml-1 text-xs text-blue-500 dark:text-blue-400">(Vous)</span>
                    )}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-500">
                    {formatTimestamp(msg.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 mt-1 break-words whitespace-pre-wrap">
                  {msg.message}
                </p>
              </div>
            </div>
          )
        })}
      </div>
      
      {/* Zone de saisie */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-300 dark:border-gray-700 flex-shrink-0">
        <div className="flex flex-col space-y-2">
          <textarea
            ref={textareaRef}
            placeholder="Tapez votre message... (Ctrl+Enter pour envoyer)"
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            rows={1}
            className="w-full bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-white text-sm px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:border-blue-400 focus:outline-none transition-colors duration-300 resize-none editor-scrollbar"
            style={{ minHeight: '38px', maxHeight: '120px' }}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Ctrl+Enter pour envoyer
            </span>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors flex items-center space-x-2"
            >
              <span>Envoyer</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </form>
    </div>
  )
})

ChatPanel.displayName = 'ChatPanel'

// Composant principal du panneau droit
const RightPanel = React.memo(() => {
  const { activeRightTab, setActiveRightTab } = useUIStore()
  
  return (
    <div className="h-full flex flex-col">
      {/* Onglets */}
      <div className="flex border-b border-gray-300 dark:border-gray-700">
        <TabButton
          tab={RIGHT_PANEL_TABS.LOGS}
          activeTab={activeRightTab}
          onClick={setActiveRightTab}
        >
          Logs
        </TabButton>
        <TabButton
          tab={RIGHT_PANEL_TABS.CHAT}
          activeTab={activeRightTab}
          onClick={setActiveRightTab}
        >
          Chat
        </TabButton>
      </div>
      
      {/* Contenu des onglets */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {activeRightTab === RIGHT_PANEL_TABS.LOGS && <ActivityLogs />}
        {activeRightTab === RIGHT_PANEL_TABS.CHAT && <ChatPanel />}
      </div>
    </div>
  )
})

RightPanel.displayName = 'RightPanel'

export default RightPanel
