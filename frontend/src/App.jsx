

import React from 'react';
import { SpeedProvider } from './context/SpeedContext';
import DashboardPage     from './pages/DashboardPage';

export default function App() {
  return (
    <SpeedProvider>
      <DashboardPage />
    </SpeedProvider>
  );
}
