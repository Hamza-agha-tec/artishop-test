# Cas de test · Panier ArtiShop

Règles de Nadia (PO) : quantité de 1 au stock (tajine de Safi : 250 MAD, stock 12) ; livraison selon la ville (Rabat 35 MAD), offerte dès 1 000 MAD après remise ; RAMADAN20 retire 20 %.

## Méthode

Deux techniques de conception de tests boîte noire sont appliquées :

- **Partitions d'équivalence** : les quantités se répartissent en trois classes — invalides basses (≤ 0), valides (1 à 12), invalides hautes (> 12). Les montants se répartissent en deux classes — sous le seuil de gratuité (< 1 000 MAD) et au-dessus (≥ 1 000 MAD).
- **Valeurs limites** : on teste les bornes de chaque classe plutôt que son milieu, car c'est là que se cachent les erreurs de comparaison (`<` au lieu de `<=`). D'où les quantités 0, 1, 12 et 13, et les montants 500 et 1 000.

## Tableau des cas

| ID | Objectif / Description | Données | Résultat attendu |
| --- | --- | --- | --- |
| TC01 | Quantité, limite basse invalide | `verifierQuantite(0, 12)` | `RangeError` « La quantité doit être un entier positif » |
| TC02 | Quantité, limite basse valide | `verifierQuantite(1, 12)` | aucune erreur |
| TC03 | Quantité, limite haute valide | `verifierQuantite(12, 12)` | aucune erreur |
| TC04 | Quantité, limite haute invalide | `verifierQuantite(13, 12)` | `RangeError` « Stock insuffisant » |
| TC05 | Livraison payante sous 1 000 MAD | 2 tajines à 250 MAD, Rabat, sans code | 535 MAD (500 + 35) |
| TC06 | Livraison offerte dès 1 000 MAD | 4 tajines à 250 MAD, Rabat, sans code | 1 000 MAD (1 000 + 0) |
| TC07 | RAMADAN20 appliqué une seule fois | 2 tajines à 250 MAD, Rabat, codes `["RAMADAN20", "RAMADAN20"]` | 435 MAD (500 × 0,8 + 35) |

## Où sont automatisés ces cas

| ID | Fichier | Fonction testée |
| --- | --- | --- |
| TC01 à TC04 | `test/unit/panier.test.js` | `verifierQuantite` |
| TC05 à TC07 | `test/unit/panier.test.js` | `calculerTotal` |

TC07 a servi de **test rouge** au kata TDD de l'activité 5 : il échouait sur la version fournie du code, parce que `appliquerPromos` ne dédoublonnait pas les codes saisis. Voir les trois commits `test(panier)`, `fix(panier)` et `refactor(panier)`.

## Tests avec doublure (stub)

Deux cas supplémentaires couvrent `passerCommande`, dans `test/unit/commande.test.js`. Le service de paiement y est remplacé par un **stub Sinon** : le vrai module attend 300 ms et renvoie un identifiant qui change à chaque appel, ce qui rendrait le test lent et non déterministe.

| ID | Objectif / Description | Données | Résultat attendu |
| --- | --- | --- | --- |
| TC08 | Paiement accepté | stub renvoyant `{ ok: true, id: "TX-TEST" }` | statut `PAYEE`, total 435, `debiter` appelé une fois avec 435 |
| TC09 | Paiement refusé | stub renvoyant `{ ok: false }` | statut `REFUSEE`, total 435, aucune transaction |
