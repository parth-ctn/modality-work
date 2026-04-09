import { createRoot } from 'react-dom/client'
import './index.css'
import 'katex/dist/katex.min.css'
import App from './App'
import { Provider } from 'react-redux'
import { store } from './store/store'
import { MultiSocketProvider } from './context/MultiSocketContext'
import WarningModal from './component/Common/modals/WarningModal'
import SettingModal from './feature/deep-search-result/result/deep-search-chat/SettingModal'

createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <MultiSocketProvider>
        <App />
        <WarningModal/>
        <SettingModal />
    </MultiSocketProvider>
  </Provider>
)
