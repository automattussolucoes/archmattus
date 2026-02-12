import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom"
import { Shell } from "@/components/layout/Shell"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import Dashboard from "@/pages/Dashboard"
import Projects from "@/pages/Projects"

import Login from "@/pages/Login"
import Register from "@/pages/Register"

const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/",
    element: <ProtectedRoute />,
    children: [
      {
        element: <Shell />,
        children: [
          {
            index: true,
            element: <Navigate to="/dashboard" replace />,
          },
          {
            path: "dashboard",
            element: <Dashboard />,
          },
          {
            path: "projects",
            element: <Projects />,
          },
          {
            path: "projects/:id",

            lazy: async () => {
              const { ProjectDetail } = await import("@/pages/projects/ProjectDetail")
              return { Component: ProjectDetail }
            }
          },
          {
            path: "finance",
            lazy: async () => {
              const module = await import("@/pages/Finance")
              return { Component: module.default }
            }
          },
          {
            path: "team",
            lazy: async () => {
              const module = await import("@/pages/Team")
              return { Component: module.default }
            }
          },
          {
            path: "clients",
            lazy: async () => {
              const module = await import("@/pages/Clients")
              return { Component: module.default }
            }
          },
          {
            path: "partners",
            lazy: async () => {
              const module = await import("@/pages/partners/Partners")
              return { Component: module.default }
            }
          },
          {
            path: "benefit-club",
            lazy: async () => {
              const module = await import("@/pages/benefit-club/BenefitClub")
              return { Component: module.default }
            }
          },
          {
            path: "club-members",
            lazy: async () => {
              const module = await import("@/pages/club-members/ClubMembers")
              return { Component: module.default }
            }
          },
          {
            path: "visits",
            lazy: async () => {
              const module = await import("@/pages/visits/Visits")
              return { Component: module.default }
            }
          },
          {
            path: "visit-packages",
            lazy: async () => {
              const module = await import("@/pages/visits/VisitPackages")
              return { Component: module.default }
            }
          },
          {
            path: "referrals",
            lazy: async () => {
              const module = await import("@/pages/referrals/Referrals")
              return { Component: module.default }
            }
          },
          {
            path: "agenda",
            lazy: async () => {
              const module = await import("@/pages/agenda/Agenda")
              return { Component: module.default }
            }
          },
          {
            path: "settings",
            element: (
              <div className="p-8">
                <h1 className="text-2xl font-bold">Configurações</h1>
                <p className="text-slate-600 mt-2">Em breve: configurações do escritório</p>
              </div>
            ),
          },
        ],
      },
    ],
  },
])

function App() {
  return <RouterProvider router={router} />
}

export default App
