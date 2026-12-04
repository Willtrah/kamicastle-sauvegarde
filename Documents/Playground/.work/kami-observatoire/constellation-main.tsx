// JOA-013 : l'ancienne URL reste valide, mais partage les parcours, le thème
// et le stockage de l'entrée principale. Fin des deux interfaces divergentes.
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '../App';
import { ErreurApplication } from '../components/ErrorBoundary';
import '../index.css';
try{document.documentElement.dataset.theme=localStorage.getItem('kami-theme')==='light'?'light':'dark';}catch{document.documentElement.dataset.theme='dark';}
ReactDOM.createRoot(document.getElementById('racine')!).render(<React.StrictMode><ErreurApplication><App/></ErreurApplication></React.StrictMode>);
