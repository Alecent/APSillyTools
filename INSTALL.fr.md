# Installer APSillyTools

[English](INSTALL.md) | Français

Les noms des boutons sont donnés en français, avec le nom anglais entre parenthèses.

## 1. Installer depuis SillyTavern

1. Ouvre le menu **Extensions** (l'icône avec des cubes, en haut).
2. Clique sur **Installer une extension** (Install extension).
3. Colle cette adresse et valide :

   ```
   https://github.com/Alecent/APSillyTools
   ```

SillyTavern peut avertir qu'il s'agit d'une extension tierce : accepte pour continuer.

Si tu ne peux pas utiliser ce bouton, voir [Installation manuelle](#installation-manuelle).

## 2. Vérifier que l'extension est active

1. Ouvre le menu **Extensions** (l'icône avec des cubes, en haut).
2. Clique sur **Gérer les extensions** (Manage extensions).
3. `APSillyTools` doit apparaître dans la liste, avec sa case cochée.

## 3. Tester

Tape ceci dans la zone de message d'un chat, puis envoie :

```
/echo {{chancerandom:50,épée,30,arc,20,dague}}
```

Une notification affiche l'objet tiré. Relance la commande plusieurs fois : le résultat varie, et « épée » sort une fois sur deux.

Pour le tirage figé :

```
/echo {{chancepick:50,épée,30,arc,20,dague}}
```

Le résultat reste le même à chaque fois. Lance `/reroll-pick`, puis réessaie : il peut changer.

Pour le choix selon une valeur, qui doit afficher « moyen » :

```
/echo {{ifselect::15::>=20::fort::>=10::moyen::faible}}
```

Pour voir une erreur :

```
/echo {{chancepick:rouge,vert}}
```

Une notification rouge « APSillyTools » doit apparaître.

## Mettre à jour

Ouvre **Gérer les extensions** (Manage extensions) : un bouton de téléchargement apparaît à côté d'APSillyTools quand une nouvelle version est disponible.

## Désinstaller

Clique sur le bouton corbeille à côté d'APSillyTools dans **Gérer les extensions** (Manage extensions). Tu peux aussi seulement décocher l'extension pour la désactiver.

## Installation manuelle

1. Sur [la page GitHub](https://github.com/Alecent/APSillyTools), clique sur **Code**, puis **Download ZIP**.
2. Décompresse le fichier et renomme le dossier `APSillyTools-main` en `APSillyTools`.
3. Copie-le dans le dossier des extensions de ton utilisateur SillyTavern. `default-user` est le nom par défaut :

   ```
   SillyTavern/data/default-user/extensions/
   ```

4. Vérifie que `manifest.json` se trouve bien ici. Windows crée parfois un dossier en double :

   ```
   SillyTavern/data/default-user/extensions/APSillyTools/manifest.json
   ```

5. Recharge la page avec `Ctrl + F5`.

Pour mettre à jour, remplace le dossier par la nouvelle version. SillyTavern ne met pas à jour une installation manuelle.

## En cas de problème

**L'extension n'est pas dans la liste.** Recharge la page avec `Ctrl + F5`. Après une installation manuelle, vérifie l'emplacement du dossier.

**Le texte `{{chancepick...}}` reste affiché tel quel.** L'extension est décochée, ou le nouveau moteur de macros est désactivé. Dans **Paramètres utilisateur** (User Settings), coche **Experimental Macro Engine**, puis recharge la page.

**Autre chose.** Ouvre la console du navigateur avec `F12`, onglet « Console », et cherche les lignes qui contiennent `APSillyTools`. Au chargement, tu dois y voir `[APSillyTools] 3 macros registered.`
