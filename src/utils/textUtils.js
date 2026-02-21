/**
 * Utilitaires pour la manipulation de texte dans l'éditeur
 */

// Convertir une position absolue en coordonnées ligne/colonne
export function positionToLineColumn(text, position) {
  const lines = text.slice(0, position).split('\n')
  return {
    line: lines.length - 1,
    column: lines[lines.length - 1].length
  }
}

// Convertir des coordonnées ligne/colonne en position absolue
export function lineColumnToPosition(text, line, column) {
  const lines = text.split('\n')
  let position = 0
  
  for (let i = 0; i < line && i < lines.length; i++) {
    position += lines[i].length + 1 // +1 pour le \n
  }
  
  return position + Math.min(column, lines[line]?.length || 0)
}

// Obtenir le texte d'une ligne spécifique
export function getLineText(text, lineNumber) {
  const lines = text.split('\n')
  return lines[lineNumber] || ''
}

// Obtenir le nombre total de lignes
export function getLineCount(text) {
  return text.split('\n').length
}

// Calculer la largeur d'affichage d'un texte (approximation)
export function getTextWidth(text, fontSize = 14) {
  // Approximation basée sur une police monospace
  const charWidth = fontSize * 0.6
  return text.length * charWidth
}

// Trouver le mot à une position donnée
export function getWordAtPosition(text, position) {
  const wordRegex = /\w+/g
  let match
  
  while ((match = wordRegex.exec(text)) !== null) {
    if (position >= match.index && position <= match.index + match[0].length) {
      return {
        word: match[0],
        start: match.index,
        end: match.index + match[0].length
      }
    }
  }
  
  return null
}

// Indenter du texte
export function indentText(text, indentSize = 2) {
  const indent = ' '.repeat(indentSize)
  return text.split('\n').map(line => indent + line).join('\n')
}

// Désindenter du texte
export function unindentText(text, indentSize = 2) {
  const indent = ' '.repeat(indentSize)
  return text.split('\n').map(line => {
    if (line.startsWith(indent)) {
      return line.slice(indentSize)
    }
    return line
  }).join('\n')
}

// Formater la taille de fichier
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

// Formater un timestamp
export function formatTimestamp(timestamp) {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date
  
  if (diff < 60000) { // Moins d'une minute
    return 'À l\'instant'
  } else if (diff < 3600000) { // Moins d'une heure
    const minutes = Math.floor(diff / 60000)
    return `Il y a ${minutes} min`
  } else if (diff < 86400000) { // Moins d'un jour
    const hours = Math.floor(diff / 3600000)
    return `Il y a ${hours}h`
  } else {
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
}

// Échapper les caractères HTML
export function escapeHtml(text) {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

// Calculer la similarité entre deux textes (algorithme de Levenshtein simplifié)
export function calculateSimilarity(text1, text2) {
  const longer = text1.length > text2.length ? text1 : text2
  const shorter = text1.length > text2.length ? text2 : text1
  
  if (longer.length === 0) return 1.0
  
  const editDistance = levenshteinDistance(longer, shorter)
  return (longer.length - editDistance) / longer.length
}

// Distance de Levenshtein
function levenshteinDistance(str1, str2) {
  const matrix = []
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i]
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        )
      }
    }
  }
  
  return matrix[str2.length][str1.length]
}

// Débouncer une fonction
export function debounce(func, wait) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Throttler une fonction
export function throttle(func, limit) {
  let inThrottle
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}