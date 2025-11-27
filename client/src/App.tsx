import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import { ThemeProvider } from "./components/ui/theme-provider"
import { Toaster } from "./components/ui/toaster"
import { Layout } from "./components/Layout"
import { BlankPage } from "./pages/BlankPage"
import { SmsPage } from "./pages/SmsPage"
import { EmailPage } from "./pages/EmailPage"
import { SettingsPage } from "./pages/SettingsPage"

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="ui-theme">
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/sms" replace />} />
            <Route path="sms" element={<SmsPage />} />
            <Route path="email" element={<EmailPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<BlankPage />} />
        </Routes>
      </Router>
      <Toaster />
    </ThemeProvider>
  )
}

export default App
