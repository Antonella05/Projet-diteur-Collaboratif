import React from 'react'
import useUsersStore from '../../store/usersStore'

const UserItem = React.memo(({ user, isTyping, operationCount }) => {
  return (
    <div className="flex items-center space-x-3 p-3 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors">
      {/* Avatar */}
      <div 
        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0"
        style={{ backgroundColor: user.color }}
      >
        {user.avatar}
      </div>
      
      {/* Informations utilisateur */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-800 dark:text-white truncate">
            {user.name}
          </span>
          {user.isOnline && (
            <div className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0" />
          )}
        </div>
        
        {/* Indicateur d'écriture */}
        {isTyping && (
          <div className="flex items-center space-x-1 mt-1">
            <div className="flex space-x-1">
              <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <span className="text-xs text-blue-400">en train d'écrire...</span>
          </div>
        )}
      </div>
      
      {/* Compteur d'opérations */}
      <div className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
        {operationCount} ops
      </div>
    </div>
  )
})

UserItem.displayName = 'UserItem'

const LeftPanel = React.memo(() => {
  const { currentUser, users, typingUsers, operationCounts } = useUsersStore()

  return (
    <div className="h-full flex flex-col">
      {/* En-tête */}
      <div className="p-4 border-b border-gray-300 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Collaborateurs</h2>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {users.filter(u => u.isOnline).length + 1} utilisateur{users.filter(u => u.isOnline).length > 0 ? 's' : ''} en ligne
        </div>
      </div>
      
      {/* Liste des utilisateurs */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1 editor-scrollbar">
        {/* Utilisateur actuel */}
        <UserItem
          user={currentUser}
          isTyping={false}
          operationCount={0}
        />
        
        {/* Autres utilisateurs */}
        {users.map(user => (
          <UserItem
            key={user.id}
            user={user}
            isTyping={typingUsers.has(user.id)}
            operationCount={operationCounts.get(user.id) || 0}
          />
        ))}
      </div>
      
      {/* Statistiques */}
      <div className="p-4 border-t border-gray-300 dark:border-gray-700 space-y-2">
        <div className="text-xs text-gray-600 dark:text-gray-400">
          <div className="flex justify-between">
            <span>Utilisateurs actifs:</span>
            <span className="text-gray-800 dark:text-white">{typingUsers.size}</span>
          </div>
          <div className="flex justify-between">
            <span>Total opérations:</span>
            <span className="text-gray-800 dark:text-white">
              {Array.from(operationCounts.values()).reduce((a, b) => a + b, 0)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
})

LeftPanel.displayName = 'LeftPanel'

export default LeftPanel