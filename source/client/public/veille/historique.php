<?php
/** Historique indépendant de la disponibilité : jamais purgé par une collecte.
 * Les offres absentes restent consultables, sans promesse qu'elles sont ouvertes. */
function kami_historique(array $historique, array $precedentes, array $courantes): array
{
    $parId = [];
    foreach (array_merge($historique, $precedentes, $courantes) as $offre) {
        if (is_array($offre) && !empty($offre['id']) && ($offre['origine'] ?? '') === 'reelle') {
            $parId[(string)$offre['id']] = $offre;
        }
    }
    return array_values($parId);
}
function kami_archives(array $historique, array $courantes): array
{
    $actives = array_fill_keys(array_column($courantes, 'id'), true);
    return array_values(array_filter($historique, function ($o) use ($actives) { return !isset($actives[$o['id']]); }));
}
