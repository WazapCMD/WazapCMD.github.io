# Nael Talbi — portfolio

**→ [wazapcmd.github.io](https://wazapcmd.github.io)**

Portfolio d'un administrateur systèmes, réseaux et IA appliquée en formation (BTS SIO, option SISR), basé à Marseille.

Le site s'ouvre sur une maquette 3D de mon home lab : une baie qu'on visite en faisant défiler la page, une unité à la fois, du routeur à l'hyperviseur Proxmox et à ses machines.

## Ce qu'on y trouve

- **Le lab** : la baie en 3D, puis le plan du réseau dessiné (adresses volontairement masquées).
- **Compétences** : virtualisation, réseau, Windows Server et Active Directory, supervision, sécurité, IA appliquée, automatisation.
- **IA** : comment je fais travailler des agents d'IA sur de vraies infrastructures, avec des règles, une mémoire et un contrôle humain.
- **Certifications** : une pile de diplômes qu'on feuillette au défilement (Google Gemini, ANSSI SecNumacadémie, SensCyber, CCNA en cours).
- **Parcours, méthode et projets**, chacun avec mon rôle, les outils et le résultat.
- **Un terminal** : tapez `help` pour l'explorer.

## Fabrication

- HTML, CSS et JavaScript écrits à la main, sans framework ni étape de compilation.
- [Three.js](https://threejs.org) pour la baie 3D (copie locale dans `vendor/`, licence MIT).
- Typographies Archivo et JetBrains Mono, hébergées dans `fonts/` (licence SIL OFL 1.1) : aucune requête vers Google Fonts.
- La 3D s'adapte à l'appareil : qualité réduite automatiquement si l'appareil peine, pause quand elle n'est pas à l'écran.
- Respect de `prefers-reduced-motion` ; aucun traceur ni outil de mesure d'audience.
- Hébergé sur GitHub Pages.

## Lancer en local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

## Contact

[LinkedIn](https://www.linkedin.com/in/nael-talbi) · talbinael10@gmail.com

© Nael Talbi. Le code est consultable ; les textes et les certificats ne sont pas réutilisables.
