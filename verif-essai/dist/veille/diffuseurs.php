<?php
/** Sources directes supplémentaires, sans compte, clé ou catalogue de titres inventés.
 * Stim n'a pas de flux ATS : on suit seulement les liens présents dans sa page Careers,
 * puis le titre, la description et le formulaire de la fiche. Une date absente reste absente.
 */
function stim_liens(string $html): array
{
    preg_match_all('#href=["\']((?:https://www\.stimstudio\.com)?/en/careers/[a-z0-9-]+/)["\']#i', $html, $m);
    $urls = [];
    foreach ($m[1] as $u) {
        if (strpos($u, 'expression-of-interest') !== false) continue;
        $urls[] = strpos($u, 'https://') === 0 ? $u : 'https://www.stimstudio.com' . $u;
    }
    return array_values(array_unique($urls));
}

function stim_fiche(string $html, string $url): ?array
{
    if (!preg_match('#<h1\b[^>]*>(.*?)</h1>#is', $html, $titre)
        || !preg_match('#<div\b[^>]*class=["\']recrutement_description["\'][^>]*>(.*?)</div>#is', $html, $description)
        || strpos($html, 'toggle_form') === false || page_fermee($html)) return null;
    $titre = html_vers_texte($titre[1], 200);
    $texte = html_vers_texte($description[1], 6000);
    if (!pertinence($titre, $texte)['ok']) return null;
    // Ne pas prendre l'adresse du pied de page (Lyon) pour le lieu du poste.
    if (!preg_match('/(?:Location|Lieu)\s*:\s*([^\n]+)/iu', $texte, $lieu)) return null;
    $ville = trim(explode(',', $lieu[1])[0]);
    $localisation = lieu_europeen($ville, '', trim($lieu[1]), false);
    if (!$localisation['ok']) return null;
    $x = ['titre'=>$titre, 'lien'=>$url, 'desc'=>$texte, 'lieu'=>$localisation,
        'distance'=>false, 'pub'=>null, 'type'=>'', 'entreprise'=>'Stim Studio'];
    $o = offre_ats(['entreprise'=>'Stim Studio'], 'stim-studio', 'Stim Studio — recrutement direct', $x);
    $o['contactsNote'] = 'Poste présent dans Careers et formulaire de candidature vérifié. Date de publication non indiquée par le studio.';
    return $o;
}

function source_stim(): array
{
    $etat = nouvel_etat_source('stim-studio', 'Stim Studio — recrutement direct', 'page_publique', 'Animation, storyboard et design en France et en Belgique');
    $r = http_get('https://www.stimstudio.com/en/careers/', 8);
    if ($r['code'] !== 200) return ['offres'=>[], 'etat'=>etat_erreur($etat, 'Careers indisponible : HTTP '.$r['code'])];
    $urls = stim_liens($r['corps']);
    if (!$urls && strpos($r['corps'], 'Our') === false) return ['offres'=>[], 'etat'=>etat_erreur($etat, 'Structure Careers non reconnue')];
    $pages = http_multi(array_slice($urls, 0, 24), 6, 6);
    $offres = []; $echecs = 0;
    foreach ($pages as $url=>$p) {
        if ($p['code'] !== 200 || hote_de($p['url']) !== 'www.stimstudio.com') { $echecs++; continue; }
        $o = stim_fiche($p['corps'], $url);
        if ($o !== null && kami_raison_exclusion($o) === null) $offres[] = $o;
    }
    return ['offres'=>$offres, 'etat'=> $echecs
        ? etat_erreur($etat, $echecs.' fiche(s) indisponible(s), '.count($offres).' poste(s) lu(s)')
        : etat_ok($etat, count($urls), count($offres), 'Liste Careers et fiches relues ; aucune date inventée.')];
}
