# APSillyTools

[English](README.md) | Français

Extension [SillyTavern](https://github.com/SillyTavern/SillyTavern) qui ajoute des macros pour écrire des scénarios à embranchements plus simplement.

Auteur : Alexandre Peyraud

| Macro | Rôle | Macro native proche |
|---|---|---|
| `{{chancepick}}` | Tirage pondéré **figé** : même résultat pour un même chat et un même emplacement | `{{pick}}` |
| `{{chancerandom}}` | Tirage pondéré **refait** à chaque évaluation | `{{random}}` |
| `{{ifselect}}` | Choix selon une valeur (`select / case`), avec comparaisons et résultat par défaut | des `{{if}}` imbriqués |

## Installation

Dans SillyTavern, ouvre **Extensions**, clique sur **Installer une extension** (Install extension) et colle :

```
https://github.com/Alecent/APSillyTools
```

Plus de détails, tests et installation manuelle : [INSTALL.fr.md](INSTALL.fr.md).

Testé avec SillyTavern 1.19.1 et 1.20.1. Demande au moins la 1.19.0 et le nouveau moteur de macros (activé par défaut).

## `chancepick` et `chancerandom` : tirages pondérés

### Syntaxe

On écrit toujours un poids, puis son objet, et ainsi de suite :

```
{{chancepick::50::une épée::30::un arc, avec flèches::20::une dague}}
{{chancepick:50,épée,30,arc,20,dague}}
```

- Avec `::`, les objets peuvent contenir des virgules.
- Avec des virgules simples, une virgule à l'intérieur d'un objet s'écrit `\,`.
- `chancerandom` s'écrit exactement de la même façon.

### Poids

Chaque poids est comparé au total, qui vaut toujours 100 % :

| Écriture | Probabilités |
|---|---|
| `{{chancepick:1,a,2,b,3,c}}` | a 17 %, b 33 %, c 50 % |
| `{{chancepick:100,a,100,b,200,c}}` | a 25 %, b 25 %, c 50 % |
| `{{chancepick:50%,a,50%,b}}` | a 50 %, b 50 % |

- Les décimales sont acceptées. Avec la syntaxe à virgules, il faut écrire `12.5` et non `12,5`.
- Un poids de `0` exclut l'objet.

#### Une chance de ne rien obtenir

Un dernier poids sans objet donne un résultat vide :

```
{{chancepick:50,épée,30,arc,20}}
```

Ici, il y a 20 % de chance de ne rien avoir.

### Pour les embranchements

**Un poids peut être une variable.** Les probabilités suivent alors l'histoire :

```
{{chancepick::{{getvar::danger}}::une embuscade::50::une route calme}}
```

Avec `danger` à 10, l'embuscade a 17 % de chance. Avec `danger` à 150, elle en a 75 %.
La variable doit exister : si elle est vide, la macro affiche une erreur.

**Un objet peut contenir d'autres macros.** Seules celles de l'objet tiré sont exécutées, comme dans un `{{if}}` :

```
{{chancepick::70::La porte s'ouvre.{{setvar::porte::ouverte}}::30::La porte résiste.{{setvar::porte::fermée}}}}
```

`porte` ne reçoit donc que la valeur de la branche choisie.

**La liste entière peut venir d'une variable** qui contient par exemple `50,épée,50,arc` :

```
{{chancepick::{{getvar::butin}}}}
```

### Quand le résultat de `chancepick` change-t-il ?

Il reste le même tant que le chat, le texte et l'emplacement de la macro ne changent pas. Il peut changer si :

- tu lances la commande `/reroll-pick`, qui relance aussi tous les `{{pick}}` du chat ;
- tu modifies le texte qui contient la macro, même ailleurs que dans la macro ;
- un des poids change, par exemple parce qu'il vient d'une variable.

Pour garder un résultat définitivement, enregistre-le une seule fois dans une variable :

```
{{if !{{getvar::arme}}}}{{setvar::arme::{{chancepick:50,épée,50,arc}}}}{{/if}}
```

## `ifselect` : choisir selon une valeur

`ifselect` compare une référence à une liste de valeurs et renvoie l'objet de la première qui correspond. C'est l'équivalent d'un `select / case`, ou d'une suite de `elseif`, sans imbriquer de `{{if}}`.

```
{{ifselect::référence::valeur::objet::valeur::objet::...::résultat par défaut}}
```

```
{{ifselect::{{.couleur}}::1::blanc::2::noir::3::gris::inconnu}}
{{ifselect:{{.couleur}},1,blanc,2,noir,3,gris,inconnu}}
```

- Un dernier élément seul est le résultat par défaut. Sans lui, si rien ne correspond, le résultat est vide, sans erreur.
- La référence, les valeurs et les objets peuvent contenir des macros et des variables.
- Dès qu'un objet contient une virgule, utilise `::`.

### Valeurs possibles

| Valeur | Correspond si la référence est |
|---|---|
| `rouge` | `rouge`, `Rouge` ou `ROUGE` (les accents comptent) |
| `5` | `5` ou `5.0` |
| `>=20`, `>20`, `<=20`, `<20` | un nombre qui remplit la condition |
| `1\|2\|3` | l'une des trois valeurs |

La première valeur qui correspond l'emporte, donc l'ordre compte. Mets `>=20` avant `>=10` :

```
{{ifselect::{{.puissance}}::>=20::fort::>=10::moyen::faible}}
```

Si la référence n'est pas un nombre, une comparaison comme `>=20` est simplement fausse.

### Exécuter du code

Un objet peut contenir plusieurs macros, sur plusieurs lignes. Seules celles de la branche choisie sont exécutées :

```
{{ifselect::{{.catpuissance}}
  ::>=20::
    {{setvar::mainG::{{roll::1d20+10}}}}
    {{setvar::mainD::{{roll::1d20+8}}}}
  ::>=10::
    {{setvar::mainG::{{roll::1d20+5}}}}
    {{setvar::mainD::{{roll::1d20+3}}}}
  ::rien de spécial
}}
```

Les espaces et les lignes vides au début et à la fin du résultat sont supprimés : une branche qui ne contient que des `setvar` ne laisse rien dans le prompt.

Écris toujours les macros avec deux accolades : `{{{roll::1d20}}}` ne fonctionne pas.

## Erreurs

En cas d'erreur d'écriture, SillyTavern affiche une notification et la macro donne un résultat vide : le message d'erreur n'est jamais envoyé au modèle. La même erreur n'est pas répétée pendant 30 secondes.

| Erreur | Exemple |
|---|---|
| Un texte à la place d'un poids | `{{chancepick:50,rouge,vert,20}}` |
| Un poids vide | `{{chancepick::{{getvar::inconnue}}::a::1::b}}` |
| Un poids négatif | `{{chancepick:-5,a,10,b}}` |
| Tous les poids à 0 | `{{chancepick:0,a,0,b}}` |
| Une liste vide | `{{chancepick}}` |
| `ifselect` sans valeur ni objet | `{{ifselect::rouge}}` |
| Une comparaison sans nombre | `{{ifselect::5::>abc::a}}` |

## Confidentialité

L'extension fonctionne entièrement dans SillyTavern. Elle ne contacte aucun serveur et ne collecte rien.

## Bugs et idées

Ouvre une [issue](https://github.com/Alecent/APSillyTools/issues).

## Structure du code

```
manifest.json            Carte d'identité de l'extension pour SillyTavern
index.js                 Point d'entrée, contient la liste des macros
src/macros/              Un fichier par macro
src/core/                Code partagé : lecture des listes, tirages, comparaisons, notifications
locales/fr-fr.json       Traduction française des messages (l'anglais, par défaut, est dans le code)
```

Pour ajouter une macro : créer son fichier dans `src/macros/`, puis l'ajouter à la liste `MACROS` de `index.js`.

## Licence

[AGPL-3.0](LICENSE), comme SillyTavern.
