# Nael Talbi, portfolio

**[wazapcmd.github.io](https://wazapcmd.github.io)**

![La baie 3D de la page d'accueil](img/partage-v2.jpg)

Portfolio d'un administrateur systèmes, réseaux et IA appliquée en formation (BTS SIO, option SISR), à Marseille.

Le site s'ouvre sur mon home lab en 3D : une baie de serveurs qu'on fait tourner, puis qui se déplie machine par machine quand on défile.

## Ce qu'on y trouve

- **La baie** : chaque machine du lab, du routeur à l'hyperviseur Proxmox. On passe d'une infrastructure à l'autre avec les boutons.
- **Compétences** : choisir un domaine fait avancer les serveurs qui le prouvent.
- **Projets** : pour chacun, mon rôle, les outils et le résultat.
- **Projets avec l'IA** : trois objets 3D, un par projet.
- **Certifications et parcours**.
- **Un terminal** : tapez `help`.
- **[Le carnet](https://wazapcmd.github.io/carnet/)** : trois articles techniques sur le lab.

Le site est en français et en [anglais](https://wazapcmd.github.io/?lang=en). Le CV et le carnet sont en français.

## Fabrication

- HTML, CSS et JavaScript, sans framework ni étape de compilation. Conçu par moi, codé avec Claude Code.
- [Three.js](https://threejs.org) r187 en copie locale (`vendor/`, licence MIT). Les objets 3D sont construits en code, sans modèle importé.
- Polices Archivo et JetBrains Mono hébergées dans `fonts/` (licence SIL OFL 1.1).
- La 3D s'adapte à l'appareil, et le site reste lisible sans elle.
- Aucun traceur ni mesure d'audience.

## Lancer en local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000. Ouvrir `index.html` directement ne marche pas : les modules JavaScript ont besoin d'un serveur.

## Documentation

- [Fonctionnement du site](docs/ARCHITECTURE.md) : fichiers, défilement, 3D, performances, essais.
- [Journal des versions](CHANGELOG.md).

## Contact

[LinkedIn](https://www.linkedin.com/in/nael-talbi) · talbinael10@gmail.com

© Nael Talbi. Le code est consultable ; les textes et les certificats ne sont pas réutilisables.
