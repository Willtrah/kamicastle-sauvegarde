import React from 'react';
/** Même filet de sécurité sur les deux URL, sans écraser le stockage. */
export class ErreurApplication extends React.Component<React.PropsWithChildren,{erreur:boolean}>{
 override state={erreur:false};
 static getDerivedStateFromError(){return {erreur:true};}
 override render(){return this.state.erreur?<main className="shell"><h1>Données incompatibles</h1><p role="alert">Le chargement a été arrêté pour préserver les annonces locales. Aucun remplacement de données n’a eu lieu.</p><button className="btn" onClick={()=>location.reload()}>Réessayer le chargement</button></main>:this.props.children;}
}
