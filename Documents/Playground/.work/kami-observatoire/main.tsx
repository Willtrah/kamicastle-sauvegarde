import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErreurApplication } from './components/ErrorBoundary';
import './index.css';
// Préférence avant le premier rendu : identique à App, aucun flash de thème.
try{document.documentElement.dataset.theme=localStorage.getItem('kami-theme')==='light'?'light':'dark';}catch{document.documentElement.dataset.theme='dark';}
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><ErreurApplication><App/></ErreurApplication></React.StrictMode>);
