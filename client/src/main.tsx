console.log("🚀 main.tsx loaded");

import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

const container = document.getElementById('root')
if (!container) throw new Error('No root element found')

console.log("🌱 mounting App component");
createRoot(container).render(<App />)