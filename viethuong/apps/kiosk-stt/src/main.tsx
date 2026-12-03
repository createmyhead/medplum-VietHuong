import { serviceUrl } from './service-url';
import { MantineProvider, createTheme } from '@mantine/core';
import '@mantine/core/styles.css';
import { Notifications } from '@mantine/notifications';
import '@mantine/notifications/styles.css';
import { MedplumClient } from '@medplum/core';
import { MedplumProvider } from '@medplum/react';
import '@medplum/react/styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

const medplum = new MedplumClient({
  onUnauthenticated: () => {
    window.location.href = '/';
  },
  baseUrl: serviceUrl(import.meta.env.MEDPLUM_BASE_URL || 'http://localhost:8103/'),
});

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <MedplumProvider medplum={medplum}>
      <MantineProvider theme={createTheme({ primaryColor: 'teal' })}>
        <Notifications />
        <App />
      </MantineProvider>
    </MedplumProvider>
  </StrictMode>
);
