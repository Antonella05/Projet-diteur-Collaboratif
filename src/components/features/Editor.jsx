import React, { useRef, useCallback, useEffect, useState, useMemo } from 'react'
import useDocumentStore, { OPERATION_TYPES } from '../../store/documentStore'
import useUsersStore from '../../store/usersStore'
import useSimulationStore from '../../store/simulationStore'
import useUIStore from '../../store/uiStore'
import collaborationService from '../../services/collaborationService'
import { positionToLineColumn, debounce } from '../../utils/textUtils'

// Composant pour afficher les numéros de ligne
const LineNumbers = React.memo(({ content, fontSize }) => {
  const lines = content.split('\n')
  const lineHeight = fontSize * 1.5
  
  return (
    <div 
      className="line-numbers bg-editor-light-bg dark:bg-editor-bg text-gray-500 dark:text-gray-500 text-right pr-4 py-3 select-none border-r border-gray-300 dark:border-gray-700 transition-colors duration-300"
      style={{ 
        fontSize: `${fontSize}px`,
        lineHeight: `${lineHeight}px`,
        minWidth: '60px'
      }}
    >
      {lines.map((_, index) => (
        <div key={index} className="leading-relaxed">
          {index + 1}
        </div>
      ))}
    </div>
  )
})

LineNumbers.displayName = 'LineNumbers'

// Composant pour afficher les curseurs des autres utilisateurs
const UserCursors = React.memo(({ content, userCursors, users, fontSize }) => {
  const lineHeight = fontSize * 1.5
  
  return (
    <>
      {Array.from(userCursors.entries()).map(([userId, cursor]) => {
        const user = users.find(u => u.id === userId)
        if (!user) return null
        
        const { line, column } = positionToLineColumn(content, cursor.position)
        const top = line * lineHeight + 12 // 12px pour le padding
        const left = column * (fontSize * 0.6) + 60 + 16 // 60px pour les numéros + 16px padding
        
        return (
          <div
            key={userId}
            className="absolute pointer-events-none z-10"
            style={{
              top: `${top}px`,
              left: `${left}px`,
            }}
          >
            {/* Barre verticale du curseur */}
            <div
              className="absolute"
              style={{
                width: '2px',
                height: `${lineHeight}px`,
                backgroundColor: user.color,
              }}
            />
            {/* Nom de l'utilisateur */}
            <div
              className="absolute whitespace-nowrap text-xs font-medium px-2 py-0.5 rounded shadow-lg"
              style={{
                top: '-24px',
                left: '0',
                backgroundColor: user.color,
                color: '#ffffff',
              }}
            >
              {user.name}
            </div>
          </div>
        )
      })}
    </>
  )
})

UserCursors.displayName = 'UserCursors'

// Composant principal de l'éditeur
const Editor = React.memo(() => {
  const textareaRef = useRef(null)
  const containerRef = useRef(null)
  const [cursorPosition, setCursorPosition] = useState(0)
  const isUserTypingRef = useRef(false)
  
  const { content, updateContent } = useDocumentStore()
  const { userCursors, users, setUserTyping } = useUsersStore()
  const { currentLatency } = useSimulationStore()
  const { fontSize, showLineNumbers, setEditorFocused, wordWrap } = useUIStore()
  
  // Debounced function pour éviter trop d'updates
  const debouncedSetTyping = useMemo(
    () => debounce((isTyping) => setUserTyping('current-user', isTyping), 300),
    [setUserTyping]
  )
  
  // Gérer les changements de contenu
  const handleContentChange = useCallback((e) => {
    const newContent = e.target.value
    const textarea = e.target
    const selectionStart = textarea.selectionStart
    const selectionEnd = textarea.selectionEnd
    
    // Marquer que l'utilisateur est en train de taper
    isUserTypingRef.current = true
    
    // Sauvegarder la position du curseur AVANT la mise à jour
    const savedCursorPosition = selectionStart
    
    // Calculer l'opération de manière plus précise
    const lengthDiff = newContent.length - content.length
    let operation
    
    if (lengthDiff > 0) {
      // Insertion
      const insertPosition = selectionStart - lengthDiff
      operation = {
        type: OPERATION_TYPES.INSERT,
        position: insertPosition,
        text: newContent.slice(insertPosition, selectionStart),
        length: 0,
        source: 'user'
      }
    } else if (lengthDiff < 0) {
      // Suppression
      operation = {
        type: OPERATION_TYPES.DELETE,
        position: selectionStart,
        text: '',
        length: Math.abs(lengthDiff),
        source: 'user'
      }
    } else {
      // Remplacement (même longueur)
      operation = {
        type: OPERATION_TYPES.REPLACE,
        position: selectionStart,
        text: '',
        length: selectionEnd - selectionStart,
        source: 'user'
      }
    }
    
    // Mettre à jour le contenu localement
    updateContent(newContent, operation)
    
    // Traiter l'opération via le service de collaboration
    collaborationService.processUserOperation(operation)
    
    // Indiquer que l'utilisateur tape
    debouncedSetTyping(true)
    
    // Mettre à jour la position du curseur
    setCursorPosition(savedCursorPosition)
    
    // Restaurer la position du curseur après le re-render
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.setSelectionRange(savedCursorPosition, savedCursorPosition)
      }
    })
    
    // Réinitialiser le flag après un court délai
    setTimeout(() => {
      isUserTypingRef.current = false
    }, 100)
  }, [content, updateContent, debouncedSetTyping])
  
  // Gérer les changements de position du curseur
  const handleSelectionChange = useCallback(() => {
    if (textareaRef.current) {
      const position = textareaRef.current.selectionStart
      setCursorPosition(position)
    }
  }, [])
  
  // Gérer les raccourcis clavier
  const handleKeyDown = useCallback((e) => {
    const { undo, redo, canUndo, canRedo } = useDocumentStore.getState()
    
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 'z':
          if (e.shiftKey) {
            // Ctrl+Shift+Z = Redo
            if (canRedo()) {
              e.preventDefault()
              redo()
            }
          } else {
            // Ctrl+Z = Undo
            if (canUndo()) {
              e.preventDefault()
              undo()
            }
          }
          break
        case 'y':
          // Ctrl+Y = Redo
          if (canRedo()) {
            e.preventDefault()
            redo()
          }
          break
      }
    }
  }, [])
  
  // Gérer le focus
  const handleFocus = useCallback(() => {
    setEditorFocused(true)
  }, [setEditorFocused])
  
  const handleBlur = useCallback(() => {
    setEditorFocused(false)
    debouncedSetTyping(false)
  }, [setEditorFocused, debouncedSetTyping])
  
  // Synchroniser la position du curseur avec le store
  useEffect(() => {
    const { updateUserCursor } = useUsersStore.getState()
    const { line, column } = positionToLineColumn(content, cursorPosition)
    updateUserCursor('current-user', cursorPosition, line, column)
  }, [cursorPosition, content])
  
  const lineHeight = fontSize * 1.5
  
  return (
    <div className="flex-1 flex flex-col bg-editor-light-bg dark:bg-editor-bg relative transition-colors duration-300">
      {/* Barre d'informations */}
      <div className="h-8 bg-editor-light-sidebar dark:bg-editor-sidebar border-b border-gray-300 dark:border-gray-700 flex items-center px-4 text-xs text-gray-600 dark:text-gray-400 transition-colors duration-300">
        <div className="flex items-center space-x-4">
          <span>Latence: {currentLatency}ms</span>
          <span>Position: {cursorPosition}</span>
          <span>Ligne: {positionToLineColumn(content, cursorPosition).line + 1}</span>
          <span>Colonne: {positionToLineColumn(content, cursorPosition).column + 1}</span>
        </div>
      </div>
      
      {/* Zone d'édition */}
      <div className="flex-1 flex relative overflow-hidden">
        {/* Numéros de ligne */}
        {showLineNumbers && (
          <LineNumbers content={content} fontSize={fontSize} />
        )}
        
        {/* Container de l'éditeur */}
        <div 
          ref={containerRef}
          className="flex-1 relative overflow-auto editor-scrollbar"
        >
          {/* Curseurs des autres utilisateurs */}
          <UserCursors 
            content={content}
            userCursors={userCursors}
            users={users}
            fontSize={fontSize}
          />
          
          {/* Zone de texte */}
          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleContentChange}
            onSelect={handleSelectionChange}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            onBlur={handleBlur}
            className="w-full h-full bg-transparent text-editor-light-text dark:text-editor-text font-mono resize-none outline-none p-4 leading-relaxed transition-colors duration-300"
            style={{
              fontSize: `${fontSize}px`,
              lineHeight: `${lineHeight}px`,
              minHeight: '100%',
              whiteSpace: wordWrap ? 'pre-wrap' : 'pre',
              wordWrap: wordWrap ? 'break-word' : 'normal'
            }}
            placeholder="Commencez à taper..."
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  )
})

Editor.displayName = 'Editor'

export default Editor