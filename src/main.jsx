import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { BooksProvider } from './hooks/BooksProvider.jsx'
import { ToastProvider } from './components/common/Toast.jsx'
import './styles/global.css'
import './styles/layout.css'
import './styles/components.css'
import './styles/pages.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <BooksProvider>
          <App />
        </BooksProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
