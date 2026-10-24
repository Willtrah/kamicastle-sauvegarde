import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErreurApplication } from './components/ErrorBoundary';
import { StudioProvider } from './studio/Studio';
import './studio/studio.css';
import './index.css';
import './light.css';
import './finition.css';
import './atelier-finition.css';
// Préférence avant le premier rendu : identique à App, aucun flash de thème.
try{document.documentElement.dataset.theme=localStorage.getItem('kami-cosmos-v5')==='light'?'light':'dark';}catch{document.documentElement.dataset.theme='dark';}
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><ErreurApplication><StudioProvider><App/></StudioProvider></ErreurApplication></React.StrictMode>);
