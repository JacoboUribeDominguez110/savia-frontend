import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import 'primereact/resources/themes/lara-light-cyan/theme.css'
import 'primereact/resources/primereact.min.css'

import './styles/index.css'
import './i18n'

import App from './App.tsx'
import { store } from './store'
import { ToastProvider } from './hooks/useToast'
import { tokenStorage } from './features/auth/utils/token.storage'
import webServices from './utils/webservices'

const token = tokenStorage.get()
if (token) webServices.setAuthToken(token)

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ToastProvider>
          <App />
        </ToastProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </Provider>,
)
