import React from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { BookingProvider } from './contexts/BookingContext';
import { DemoControlProvider } from './contexts/DemoControlContext';
import { LotuSocietyProvider } from './contexts/LotuSocietyContext';
import { AppRouter } from './routes/AppRouter';

export function App() {
  return (
    <DemoControlProvider>
      <AuthProvider>
        <LotuSocietyProvider>
          <BookingProvider>
            <AppRouter />
          </BookingProvider>
        </LotuSocietyProvider>
      </AuthProvider>
    </DemoControlProvider>
  );
}

export default App;
