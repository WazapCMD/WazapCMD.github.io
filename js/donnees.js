import { t } from './langue.js';

// Infra précédente (jusqu'au 15/12/2026), de haut en bas de la baie.
const ANCIENNE = [
  { code: 'RTR-01  DD-WRT', sous: 'routeur · VLAN · pare-feu', u: 1, type: 'routeur',
    titre: 'Le réseau', tags: ['VLAN', 'DHCP', 'segmentation'],
    texte: "Un routeur Netgear passé sous DD-WRT : DHCP, VLAN et pare-feu. Le lab vit dans son propre VLAN, isolé du réseau de la maison." },
  { code: 'PVE  OPTIPLEX 3070', sous: 'Proxmox VE · SSD 480 Go + NVMe 512 Go', u: 2, type: 'hote',
    titre: "L'hyperviseur", tags: ['Proxmox VE', 'LXC', 'KVM', 'stockage'],
    texte: "Un PC de bureau recyclé en hyperviseur Proxmox. Une dizaine de conteneurs et machines virtuelles, un SSD pour les systèmes, un NVMe réservé aux sauvegardes." },
  { code: '102  SRV-ADGUARD', sous: 'DNS filtrant · LXC', u: 1,
    titre: 'Le DNS', tags: ['DNS', 'AdGuard Home', 'filtrage'],
    texte: "AdGuard Home répond à toutes les requêtes DNS du réseau, même quand je suis dehors grâce à Tailscale. Trois listes de blocage et les noms en .lab." },
  { code: '103  SRV-KUMA', sous: 'supervision · LXC', u: 1,
    titre: 'La supervision', tags: ['Uptime Kuma', 'alertes', 'Discord'],
    texte: "Uptime Kuma surveille dix services, dont le contrôleur de domaine, GLPI et pfSense. Si l'un tombe, je reçois une alerte sur Discord avec un message que j'ai mis en forme." },
  { code: '104  SRV-PBS', sous: 'sauvegardes · LXC', u: 1,
    titre: 'Les sauvegardes', tags: ['Proxmox Backup Server', 'rétention', 'alertes'],
    texte: "Proxmox Backup Server sauvegarde chaque machine toutes les nuits à 2 h, sur un disque à part. Une sauvegarde qui échoue déclenche une alerte." },
  { code: '106  SRV-PROXY', sous: 'Caddy · HTTPS .lab', u: 1,
    titre: 'Le HTTPS interne', tags: ['Caddy', 'reverse proxy', 'PKI'],
    texte: "Caddy publie chaque service sous un nom en .lab (proxmox.lab, kuma.lab, glpi.lab), en HTTPS, avec ma propre autorité de certification installée sur mes appareils." },
  { code: '105  SRV-PORTAIL', sous: 'portail · supervision', u: 1,
    titre: 'Mon tableau de bord', tags: ['développement web', 'API', 'temps réel'],
    texte: "Une application que j'ai écrite : état du lab en direct toutes les cinq secondes, historique sur 24 h et 7 jours, journaux, et actions sur les machines avec confirmation obligatoire." },
  { code: '107  DC01', sous: 'Windows Server 2022 · VM', u: 1,
    titre: "L'annuaire", tags: ['Windows Server', 'AD DS', 'DNS'],
    texte: "Un Windows Server 2022 installé et nommé, adresse fixe. Prochaine étape : le promouvoir contrôleur du domaine ad.homelab.test et y joindre un poste Windows 11." },
  { code: '108  SRV-GLPI', sous: 'parc · tickets · LXC', u: 1,
    titre: 'Le parc', tags: ['GLPI 12', 'inventaire', 'tickets'],
    texte: "GLPI 12 pour l'inventaire et les tickets, servi en HTTPS sur glpi.lab. Le même outil que celui que j'utilise à l'école." },
  { code: '109  PFSENSE', sous: 'pare-feu · VM', u: 1,
    titre: 'Le bac à sable', tags: ['pfSense 2.7', 'règles', 'isolation'],
    texte: "Un pfSense d'entraînement avec son propre réseau, relié à aucun port physique. Je peux tout casser derrière sans toucher au reste." },
  { code: '110 · 111  POSTES', sous: 'Debian 13 · Windows 11', u: 1,
    titre: 'Les postes de test', tags: ['Debian', 'Windows 11', 'tests'],
    texte: "Un poste Debian et un poste Windows derrière pfSense, pour vérifier une règle de pare-feu, un DNS ou, bientôt, la jonction au domaine." },
];

// Infra à jour : l'annuaire et le poste Windows laissent la place à SRV-T3 (T3 Code + Obsidian).
const remplacer = { '107  DC01': {
    code: '113  SRV-T3', sous: 'T3 Code · agents IA · LXC', u: 1,
    titre: 'Mes agents IA', tags: ['T3 Code', 'Claude Code', 'Codex', 'Obsidian'],
    texte: "Un conteneur allumé 24 h/24 qui fait tourner T3 Code : je pilote mes agents IA à distance, même depuis mon téléphone. Ils travaillent avec mon second cerveau Obsidian, qui garde la mémoire de chaque projet." },
  '110 · 111  POSTES': {
    code: '110  PC-TEST', sous: 'Debian 13 · VM', u: 1,
    titre: 'Le poste de test', tags: ['Debian 13', 'pfSense', 'tests'],
    texte: "Un poste Debian derrière pfSense, pour vérifier une règle de pare-feu ou un DNS avant de toucher au vrai réseau." },
};
const ACTUELLE = ANCIENNE.map(u => remplacer[u.code] || u).map(u => u.code === '103  SRV-KUMA'
  ? { ...u, texte: "Uptime Kuma surveille chaque service, dont GLPI, pfSense et mes agents IA. Si l'un tombe, je reçois une alerte sur Discord avec un message que j'ai mis en forme." }
  : u);
// Infra de l'été 2026 : pfSense, Docker et une médiathèque automatisée (12 U, comme les autres baies).
const ETE = [
  { code: 'FW  PFSENSE', sous: 'pare-feu · routeur · VLAN', u: 1, type: 'routeur',
    titre: 'Le pare-feu', tags: ['pfSense', 'VLAN', 'filtrage'],
    texte: "pfSense en tête de réseau : routage, règles de filtrage et un VLAN pour le lab, séparé de mes appareils personnels." },
  { code: 'SW  GS308EP', sous: 'switch administrable · trunk', u: 1, type: 'switch',
    titre: 'Le switch', tags: ['Netgear GS308EP', 'VLAN', 'trunk 802.1Q'],
    texte: "Un switch Netgear administrable : les VLAN partent en trunk jusqu'à l'hyperviseur, chaque port a son réseau." },
  { code: 'PVE  PROXMOX VE', sous: 'hyperviseur', u: 2, type: 'hote',
    titre: "L'hyperviseur", tags: ['Proxmox VE', 'VM', 'LXC'],
    texte: "Déjà Proxmox : chaque service tourne à part, je peux en casser un sans toucher aux autres." },
  { code: 'DNS  ADGUARD', sous: 'DNS filtrant', u: 1,
    titre: 'Le DNS', tags: ['AdGuard Home', 'DNS', 'Tailscale'],
    texte: "AdGuard Home filtre la publicité et les traqueurs pour tout le réseau. Tailscale me donne accès au lab depuis l'extérieur." },
  { code: 'MON  KUMA', sous: 'supervision', u: 1,
    titre: 'La supervision', tags: ['Uptime Kuma', 'disponibilité'],
    texte: "Ma première supervision : Uptime Kuma vérifie que chaque service répond et me prévient quand l'un tombe." },
  { code: 'CLOUD  NEXTCLOUD', sous: 'cloud privé', u: 2,
    titre: 'Mon cloud privé', tags: ['Nextcloud', 'stockage', 'auto-hébergement'],
    texte: "Nextcloud à la place de Google Drive : mes fichiers restent chez moi et je les retrouve partout." },
  { code: 'DOCKER  JELLYFIN', sous: 'médiathèque · Docker', u: 2,
    titre: 'La médiathèque', tags: ['Docker', 'Jellyfin', 'streaming'],
    texte: "Jellyfin dans Docker : une médiathèque à moi, en streaming sur la télé, le téléphone et l'ordinateur." },
  { code: 'DOCKER  RADARR', sous: 'automatisation · films', u: 1,
    titre: "L'automatisation (films)", tags: ['Radarr', 'Docker Compose', 'automatisation'],
    texte: "Radarr automatise la partie films de la médiathèque : il range, renomme et met à jour la bibliothèque Jellyfin tout seul." },
  { code: 'DOCKER  SONARR', sous: 'automatisation · séries', u: 1,
    titre: "L'automatisation (séries)", tags: ['Sonarr', 'Docker Compose', 'automatisation'],
    texte: "Sonarr fait la même chose pour les séries, épisode par épisode. Tout l'ensemble se relance avec un seul fichier Docker Compose." },
];
const INFRAS = [
  { nom: 'Infra à jour', unites: ACTUELLE },
  { nom: 'Infra précédente', unites: ANCIENNE },
  { nom: 'Été 2026', unites: ETE },
];
// Mot géant affiché derrière la machine active
const MOTS = { 'RTR-01': 'RÉSEAU', PVE: 'PROXMOX', '102': 'DNS', '103': 'ALERTE', '104': '02:00', '106': 'HTTPS', '105': 'PORTAIL', '107': 'ANNUAIRE', '113': 'AGENTS', '108': 'PARC', '109': 'FILTRE', '110': 'TEST', FW: 'PFSENSE', SW: 'SWITCH', DNS: 'DNS', MON: 'ALERTE', CLOUD: 'CLOUD' };
for (const f of INFRAS) {
  f.nom = t(f.nom);
  f.unites = f.unites.map(u => { // copies : une machine peut servir à deux infrastructures
    const [id, nom] = u.code.split(/\s{2,}/);
    return { ...u, titre: t(u.titre), texte: t(u.texte), sous: t(u.sous), tags: u.tags.map(t), mot: t(MOTS[id] || MOTS[id.split(' ')[0]] || nom) };
  });
}
export { INFRAS };
