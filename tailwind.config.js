/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        mono: ['JetBrains Mono', 'Monaco', 'Consolas', 'monospace'],
      },
      colors: {
        // Dark theme colors
        editor: {
          bg: '#1e1e1e',
          sidebar: '#252526',
          line: '#2d2d30',
          text: '#d4d4d4',
          comment: '#6a9955',
          keyword: '#569cd6',
          string: '#ce9178',
        },
        // Light theme colors
        'editor-light': {
          bg: '#ffffff',
          sidebar: '#f3f3f3',
          line: '#e8e8e8',
          text: '#333333',
          comment: '#008000',
          keyword: '#0000ff',
          string: '#a31515',
        }
      }
    },
  },
  plugins: [],
}