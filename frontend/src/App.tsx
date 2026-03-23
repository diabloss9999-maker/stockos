import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useUIStore } from './stores'
import TopBar    from './components/layout/TopBar'
import Sidebar   from './components/layout/Sidebar'
import HomePage  from './pages/HomePage'
import StockPage from './pages/StockPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: true,
    }
  }
})

function AppLayout() {
  const { sidebarOpen } = useUIStore()
  return (
    <div style={{ minHeight: '100vh', background: '#08090e' }}>
      <TopBar />
      <Sidebar />
      <main
        style={{
          paddingTop:  '108px',
          paddingLeft: sidebarOpen ? '220px' : '0px',
          transition: 'padding-left 0.2s',
        }}
      >
        <Routes>
          <Route path="/"              element={<HomePage />} />
          <Route path="/stock/:ticker" element={<StockPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
