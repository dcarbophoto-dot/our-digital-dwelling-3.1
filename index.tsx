
import React from 'react';
import ReactDOM from 'react-dom/client';
import { analytics } from '@heycatch/sdk';
import App from './App';
import './index.css';

analytics.init({
  projectKey: 'hck_pk_XeLHIO_mhKgy83Be8BfL7nVCvadL7XE4',
  site: 'landing',
  install: {
    framework: 'vite-react',
    frameworkVersion: '19',
    agent: 'other',
  },
});

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
