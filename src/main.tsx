import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'

import 'primereact/resources/themes/lara-light-cyan/theme.css'
import 'primereact/resources/primereact.min.css'

import './styles/index.css'

import App from './App.tsx'
import { store } from './store'

createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <App />
  </Provider>,
)
