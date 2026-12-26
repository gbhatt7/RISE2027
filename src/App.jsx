import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import Layout from "./components/layout/Layout"
import Admin from "./pages/Admin"
import Labs from "./pages/Labs"
import People from "./pages/People"
import Register from "./pages/Register"
import V2Home from "./v2/V2Home"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<V2Home />} />
        <Route path="/v2" element={<Navigate to="/" replace />} />
        <Route
          path="/*"
          element={
            <Layout>
              <Routes>
                <Route path="/register" element={<Register />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/people" element={<People />} />
                <Route path="/labs" element={<Labs />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
