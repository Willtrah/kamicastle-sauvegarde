import React from 'react';
import ReactDOM from 'react-dom/client';
import Constellation from './Constellation';
import { ErreurApplication } from '../components/ErrorBoundary';
import './constellation.css';

ReactDOM.createRoot(document.getElementById('racine')!).render(
  <React.StrictMode>
    <ErreurApplication>
      <Constellation />
    </ErreurApplication>
  </React.StrictMode>,
);
