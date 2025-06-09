// Direct import approach to bypass Vite React plugin issues
import * as React from 'react'
import * as ReactDOMClient from 'react-dom/client'

// Create app component using createElement to avoid JSX parsing
const App = () => {
  return React.createElement('div', { 
    style: { padding: '20px', fontFamily: 'Arial, sans-serif' } 
  }, [
    React.createElement('h1', { key: 'title' }, 'Rock Climbing Route Analyzer'),
    React.createElement('p', { key: 'desc' }, 'AI-powered climbing route analysis application'),
    React.createElement('div', { 
      key: 'buttons',
      style: { marginTop: '20px', display: 'flex', gap: '10px' }
    }, [
      React.createElement('button', { 
        key: 'login',
        style: { 
          padding: '10px 20px', 
          backgroundColor: '#007bff', 
          color: 'white', 
          border: 'none', 
          borderRadius: '4px',
          cursor: 'pointer'
        }
      }, 'Login'),
      React.createElement('button', { 
        key: 'signup',
        style: { 
          padding: '10px 20px', 
          backgroundColor: '#28a745', 
          color: 'white', 
          border: 'none', 
          borderRadius: '4px',
          cursor: 'pointer'
        }
      }, 'Sign Up'),
      React.createElement('button', { 
        key: 'guest',
        style: { 
          padding: '10px 20px', 
          backgroundColor: '#6c757d', 
          color: 'white', 
          border: 'none', 
          borderRadius: '4px',
          cursor: 'pointer'
        }
      }, 'View as Guest')
    ])
  ])
}

// Mount the app
const container = document.getElementById('root')
if (container) {
  const root = ReactDOMClient.createRoot(container)
  root.render(React.createElement(App))
}