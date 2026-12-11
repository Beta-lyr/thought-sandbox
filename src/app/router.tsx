import { createBrowserRouter } from 'react-router'

import SiteLayout from '@/layouts/SiteLayout'
import HomePage from '@/pages/home/HomePage'
import ExperimentsPage from '@/pages/experiments/ExperimentsPage'
import AboutPage from '@/pages/about/AboutPage'
import NotFoundPage from '@/pages/not-found/NotFoundPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <SiteLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'lab',
        element: <ExperimentsPage />,
      },
      {
        path: 'about',
        element: <AboutPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
])
