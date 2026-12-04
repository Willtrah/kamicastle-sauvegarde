import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErreurApplication } from './components/ErrorBoundary';
import { StudioProvider } from '../../../../studio/Studio';
import '../../../../studio/studio.css';
import './index.css';
import './light.css';
import './finition.css';
// Préférence avant le premier rendu : identique à App, aucun flash de thème.
try{document.documentElement.dataset.theme=localStorage.getItem('kami-archive-20261025-cosmos-v5')==='light'?'light':'dark';}catch{document.documentElement.dataset.theme='dark';}
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><ErreurApplication><StudioProvider><App/></StudioProvider></ErreurApplication></React.StrictMode>);

const retour=document.createElement("a"); retour.href="/"; retour.textContent="← Version actuelle · Archive du 25/10/2026"; retour.style.cssText="position:fixed;top:0;left:0;right:0;z-index:99999;background:#181326;color:#fff;padding:10px 18px;font:14px system-ui;text-align:center;text-decoration:none";document.body.prepend(retour);document.body.style.paddingTop="44px";

const cadre=document.createElement("style");cadre.textContent="@media(min-width:900px){.tabs{top:44px;height:calc(100dvh - 44px)}}";document.head.append(cadre);
