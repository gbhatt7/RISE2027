import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import Layout from "./components/layout/Layout"
import Admin from "./pages/Admin"
import Home from "./pages/Home"
import Labs from "./pages/Labs"
import People from "./pages/People"
import Register from "./pages/Register"
import V2Home from "./v2/V2Home"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/v2" element={<V2Home />} />
        <Route path="/preview" element={<Navigate to="/v2" replace />} />
        <Route
          path="/*"
          element={
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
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
