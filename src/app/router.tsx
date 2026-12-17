import { createBrowserRouter } from 'react-router'

import { EXPERIMENTS } from '@/experiments/registry'
import SiteLayout from '@/layouts/SiteLayout'
import ExperimentLayout from '@/layouts/ExperimentLayout'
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
  ...EXPERIMENTS.map((experiment) => ({
    path: `/lab/${experiment.slug}`,
    element: <ExperimentLayout experiment={experiment} />,
    children: [
      {
        index: true,
        lazy: async () => {
          const mod = await experiment.load()
          return { Component: mod.default }
        },
      },
    ],
  })),
])
