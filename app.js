// Portfolio perso : visite du lab (défilement épinglé), horloge, apparitions, aperçus des projets.
import { creerLab } from './lab3d.js?v=33';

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
  { nom: 'Infra été 2026', unites: ETE },
];
let infra = 0;
let UNITES = INFRAS[0].unites;

const deux = n => String(n).padStart(2, '0');
const toile = document.getElementById('toile');
const panneaux = document.getElementById('panneaux');
const avance = document.getElementById('avance');
const piste = document.getElementById('piste');
const compteur = document.getElementById('labCompteur');

// Panneaux de texte et barre d'avancement
let lesPanneaux = [], lesBoutons = [];
function remplirPanneaux() {
  panneaux.innerHTML = ''; avance.innerHTML = '';
  UNITES.forEach((u, i) => {
    panneaux.insertAdjacentHTML('beforeend', `
    <article class="panneau" data-i="${i}">
      <div class="num"><span>${deux(i + 1)} / ${deux(UNITES.length)}</span><span>${u.code.replace(/\s+/g, ' ')}</span></div>
      <h3>${u.titre}</h3>
      <p>${u.texte}</p>
      <div class="tags">${u.tags.map(t => `<span>${t}</span>`).join('')}</div>
    </article>`);
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', `${deux(i + 1)} · ${u.titre}`);
    b.addEventListener('click', () => allerA(i));
    avance.appendChild(b);
  });
  lesPanneaux = [...panneaux.children];
  lesBoutons = [...avance.children];
}
remplirPanneaux();
const tel = matchMedia('(max-width: 900px)').matches;
piste.style.height = `${(UNITES.length + 1) * (tel ? 42 : 52)}svh`; // ~½ écran par machine : visite plus courte

// La 3D (repli sur le schéma si WebGL est absent)
let lab = null;
await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); // étiquettes en JetBrains Mono
try { lab = creerLab(toile, UNITES); } catch (e) { console.warn(e); }
// Accueil sur téléphone : la baie se loge entre le nom et le socle
function mesurerZone() {
  if (!lab) return;
  const g = document.querySelector('.geant').getBoundingClientRect();
  const so = document.querySelector('.socle').getBoundingClientRect();
  const h = innerHeight;
  lab.zone((g.bottom + 12) / h, (so.top - 8) / h);
}
document.fonts.ready.then(mesurerZone);
addEventListener('resize', mesurerZone);
mesurerZone();
if (!lab) document.body.classList.add('sans-3d');

// Position du défilement → étape du lab
let etape = -2;
function majDefilement() {
  const r = piste.getBoundingClientRect();
  const vh = innerHeight;
  const p = (-r.top) / (r.height - vh);          // 0 → 1 pendant la visite
  let e;
  if (r.top > vh * 0.35) e = -1;                  // encore sur l'accueil
  else e = Math.min(UNITES.length - 1, Math.max(0, Math.floor(p * UNITES.length)));
  if (e !== etape) {
    etape = e;
    lesPanneaux.forEach((el, i) => el.classList.toggle('actif', i === e));
    lesBoutons.forEach((b, i) => { b.classList.toggle('actif', i === e); b.classList.toggle('fait', i < e); });
    compteur.textContent = `${deux(Math.max(e + 1, 0))} / ${deux(UNITES.length)}`;
    if (lab) e < 0 ? lab.accueil() : lab.unite(e);
  }
  document.querySelector('.barre').classList.toggle('defile', scrollY > 20);
  // la baie disparaît après la visite, et le rendu s'arrête
  const apres = r.bottom < vh * 0.55;
  toile.classList.toggle('cachee', apres);
  if (lab) lab.pause(apres && r.bottom < 0);
}
function allerA(i) {
  const r = piste.getBoundingClientRect();
  const y = scrollY + r.top + (i + 0.5) / UNITES.length * (r.height - innerHeight);
  scrollTo({ top: y, behavior: 'smooth' });
}
let attente = false;
addEventListener('scroll', () => { if (!attente) { attente = true; requestAnimationFrame(() => { attente = false; majDefilement(); }); } }, { passive: true });
addEventListener('resize', majDefilement);
majDefilement();

// Horloge de Marseille
const heure = document.getElementById('heure');
const fmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
const tic = () => { heure.textContent = fmt.format(new Date()); };
tic(); setInterval(tic, 15000);

// Titres découpés en mots (montée mot par mot)
document.querySelectorAll('.bloc-tete h2').forEach(h => {
  h.innerHTML = h.textContent.trim().split(/\s+/).map((m, i) => `<span class="mot"><span style="transition-delay:${i * 0.07}s">${m}</span></span>`).join(' ');
});
// Schémas : longueur de chaque trait pour le dessiner au défilement
document.querySelectorAll('[data-schema] .liens path').forEach(p => { let l = 0; try { l = p.getTotalLength(); } catch (e) {} p.style.setProperty('--l', Math.ceil(l) || 2000); });
// Chiffres qui défilent jusqu'à leur valeur
document.querySelectorAll('.chiffres b').forEach(b => {
  const t = b.textContent;
  if (!/^\d+$/.test(t)) return;
  b.dataset.n = t; b.textContent = '0';
});
function compter(b) {
  const n = +b.dataset.n, t0 = performance.now();
  const pas = now => { const k = Math.min((now - t0) / 1100, 1); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(pas); };
  requestAnimationFrame(pas);
}

// Apparitions au défilement
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('vu'); io.unobserve(e.target);
  e.target.querySelectorAll('b[data-n]').forEach(compter);
}), { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('.rv, .chiffres').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 0.06}s`; io.observe(el); });

// Terminal : un vrai prompt avec des réponses écrites à l'avance
const sortie = document.getElementById('terminalSortie');
const entree = document.getElementById('terminalEntree');
const echap = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const COMMANDES = {
  help: () => `Commandes disponibles :
  whoami     qui je suis
  lab        les machines de mon home lab
  skills     ce que je sais faire
  cv         télécharger mon CV
  ai         comment je travaille avec l'IA
  uptime     depuis quand je fais ça
  ping nael  suis-je disponible ?
  contact    comment me joindre
  clear      effacer l'écran`,
  whoami: () => `Nael Talbi
Administrateur systèmes et réseaux, en formation (BTS SIO SISR)
Alternant dans un groupe de 17 cliniques · cofondateur de Phocelia
Marseille`,
  lab: () => 'VMID       NOM            RÔLE\n' + UNITES.slice(2).map(u => {
    const [id, ...n] = u.code.split(/\s{2,}/);
    return `${id.padEnd(10)} ${n.join(' ').padEnd(14)} ${u.titre.toLowerCase()}`;
  }).join('\n') + '\n\n10 conteneurs et VM sur 1 hyperviseur · sauvegarde chaque nuit à 02:00',
  skills: () => `systèmes     Proxmox, LXC, Windows Server, Debian, Active Directory, GPO
réseaux      VLAN, DHCP, DNS, pfSense, DD-WRT, Cisco
sécurité     clés SSH, moindre privilège, certificats internes, sauvegardes
supervision  Uptime Kuma, Zabbix, alertes
support      Jira Service Management, GLPI
scripts      PowerShell, Bash, BAT, Python`,
  uptime: () => `home lab     depuis 2025
BTS SIO      depuis septembre 2025
alternance   depuis janvier 2026
load average : curieux, curieux, curieux`,
  'ping nael': () => `PING nael (Marseille) : 56 octets de données
64 octets de nael : icmp_seq=1 ttl=64 temps=0.4 ms  ouvert aux échanges
64 octets de nael : icmp_seq=2 ttl=64 temps=0.4 ms  répond aux e-mails
--- nael : 2 paquets transmis, 2 reçus, 0 % de perte ---`,
  ai: () => `agents     Claude Code, Codex, Gemini, sur mes serveurs par SSH à clé
règles     aucun secret, instantané avant d'agir, une étape puis un contrôle
mémoire    second cerveau Obsidian, journal tenu à chaque tâche
formation  Phocelia : former les équipes, automatiser les PME
certifs    Google Gemini Student et Educator`,
  cv: () => { setTimeout(() => { const a = document.createElement('a'); a.href = 'CV_Nael_Talbi.pdf'; a.download = ''; a.click(); }, 400); return 'Téléchargement de CV_Nael_Talbi.pdf…'; },
  contact: () => `e-mail    talbinael10@gmail.com
linkedin  linkedin.com/in/nael-talbi
github    github.com/WazapCMD`,
};
function repondre(c) {
  if (!c) return '';
  if (/^sudo\b/.test(c)) return "nael n'est pas dans le fichier sudoers. Cet incident sera signalé.";
  if (/^(ls|ls -la|ls lab)$/.test(c)) return COMMANDES.lab();
  if (/^(cat|less|more) /.test(c)) return `${c.split(' ')[1]} : permission refusée (moindre privilège, désolé)`;
  if (/^rm\b/.test(c)) return 'Refusé. Ici, on fait un instantané avant de supprimer quoi que ce soit.';
  if (COMMANDES[c]) return COMMANDES[c]();
  return `${c.split(' ')[0]} : commande introuvable. Tapez help.`;
}
const index = document.getElementById('terminalRaccourcis');
function executer(cmd) {
  const c = cmd.trim().replace(/\s+/g, ' ');
  if (c === 'clear') { sortie.innerHTML = ''; return; }
  index.querySelectorAll('button').forEach(b => b.classList.toggle('joue', b.dataset.cmd === c));
  const bloc = document.createElement('div');
  bloc.innerHTML = `<div class="cmd">nael@pve:~$ <b>${echap(c)}</b></div>` +
    repondre(c).split('\n').map((l, i) => `<span class="ligne-sortie" style="animation-delay:${i * 0.035}s">${echap(l) || ' '}</span>`).join('');
  sortie.appendChild(bloc);
  sortie.scrollTo({ top: sortie.scrollHeight, behavior: 'smooth' });
}
// une commande choisie dans la liste s'écrit lettre par lettre, puis s'exécute
let frappe = null;
function taper(cmd) {
  clearInterval(frappe);
  entree.value = '';
  let i = 0;
  frappe = setInterval(() => {
    entree.value = cmd.slice(0, ++i);
    if (i >= cmd.length) { clearInterval(frappe); setTimeout(() => { executer(cmd); entree.value = ''; }, 180); }
  }, 45);
}
const historique = []; let pos = 0;
document.getElementById('terminalForm').addEventListener('submit', e => {
  e.preventDefault();
  if (entree.value.trim()) historique.push(entree.value);
  pos = historique.length;
  executer(entree.value); entree.value = '';
});
entree.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp' && pos > 0) { entree.value = historique[--pos]; e.preventDefault(); }
  if (e.key === 'ArrowDown') { pos = Math.min(historique.length, pos + 1); entree.value = historique[pos] || ''; }
});
index.addEventListener('click', e => { const b = e.target.closest('button'); if (b) taper(b.dataset.cmd); });
document.querySelector('.terminal-zone').addEventListener('click', () => { if (matchMedia('(pointer: fine)').matches) entree.focus({ preventScroll: true }); });
// démonstration : la première fois que le terminal apparaît, « whoami » se tape tout seul
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => taper('whoami'), 500); } }, { threshold: 0.4 }).observe(sortie);

// Lien actif dans la barre
const liens = [...document.querySelectorAll('.barre nav a')];
const io2 = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) liens.forEach(a => a.classList.toggle('ici', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
['lab', 'competences', 'ia', 'certifs', 'parcours', 'projets', 'contact'].forEach(id => io2.observe(document.getElementById(id)));

// Bandeau d'outils : glisse avec le défilement (transform seulement, seulement quand il est visible)
const bandeau = document.getElementById('bandeau');
bandeau.textContent = bandeau.textContent.repeat(4);
let bandeauVisible = false;
new IntersectionObserver(([e]) => { bandeauVisible = e.isIntersecting; if (bandeauVisible) glisser(); }).observe(bandeau.parentElement);
function glisser() {
  if (!bandeauVisible) return;
  const r = bandeau.parentElement.getBoundingClientRect();
  const x = -((innerHeight - r.top) * 0.6) % (bandeau.scrollWidth / 4);
  bandeau.style.transform = `translate3d(${x}px, 0, 0)`;
  requestAnimationFrame(glisser);
}

// Les paquets des schémas ne tournent que quand le schéma est à l'écran (économie de batterie)
document.querySelectorAll('[data-schema] svg').forEach(svg => {
  svg.pauseAnimations();
  new IntersectionObserver(([e]) => e.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations()).observe(svg);
});

// Certifications : la pile se feuillette au défilement ; le diplôme du dessus suit la souris
{
  const piste = document.getElementById('certifsPiste');
  const scene = document.getElementById('certifsScene');
  const cartes = [...scene.querySelectorAll('.diplome')];
  const items = [...document.querySelectorAll('#certifsListe li')];
  const numero = document.getElementById('certifsN');
  const N = cartes.length;
  const penche = [-2.5, 1.8, -1.2, 2.4, -1.6];
  let incl = { x: 0, y: 0 }, actif = -1, visible = false;

  function poser() {
    const r = piste.getBoundingClientRect();
    const course = r.height - innerHeight;
    const p = Math.min(Math.max(Math.min(Math.max(-r.top / course, 0), 1) * (N - 1 + 0.65) - 0.3, 0), N - 1); // la dernière feuille reste posée // progression continue, avec un temps d'arrêt au début
    const i0 = Math.min(Math.round(p - 0.15), N - 1);
    cartes.forEach((c, i) => {
      const d = i - p;
      let t;
      if (d < -0.0) {
        // envolée vers le haut à droite, en tournant, comme une feuille qu'on retire
        const k = Math.min(-d, 1.2);
        t = `translate(-50%, -50%) translate(${k * 95}%, ${-k * 35}%) rotate(${k * 18 + penche[i]}deg) rotateY(${-k * 25}deg)`;
        c.style.opacity = String(Math.max(1 - Math.max(k - 0.6, 0) * 2.5, 0)); // reste opaque, puis s'efface en sortant
      } else {
        // dans la pile : décalée, un peu plus petite et inclinée
        const k = Math.min(d, 3);
        const tilt = i === i0 ? `rotateX(${incl.y}deg) rotateY(${incl.x}deg)` : '';
        t = `translate(-50%, -50%) translate(${k * 3}%, ${k * 4}%) scale(${1 - k * 0.05}) rotate(${penche[i] * (k > 0.05 ? 1 : k * 20)}deg) ${tilt}`;
        c.style.opacity = '1';
      }
      c.style.transform = t;
      c.style.zIndex = String(N - i);
      c.classList.toggle('dessus', i === i0);
    });
    if (i0 !== actif) {
      actif = i0;
      items.forEach((li, i) => li.classList.toggle('actif', i === i0));
      numero.textContent = String(i0 + 1).padStart(2, '0');
    }
  }
  function boucle() { if (!visible) return; poser(); requestAnimationFrame(boucle); }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) boucle(); }).observe(piste);
  poser();

  // clic dans la liste : aller au diplôme
  items.forEach((li, i) => li.addEventListener('click', () => {
    const r = piste.getBoundingClientRect();
    const course = r.height - innerHeight;
    scrollTo({ top: scrollY + r.top + course * ((i + 0.3) / (N - 1 + 0.65)) + 2, behavior: 'smooth' });
  }));

  // inclinaison et reflet qui suivent la souris (seulement avec une souris)
  if (matchMedia('(pointer: fine)').matches) {
    scene.addEventListener('pointermove', e => {
      const r = scene.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      incl = { x: (x - 0.5) * 16, y: (0.5 - y) * 12 };
      scene.classList.add('survol');
      const c = cartes[actif]; if (c) { c.style.setProperty('--rx', `${x * 100}%`); c.style.setProperty('--ry', `${y * 100}%`); }
    });
    scene.addEventListener('pointerleave', () => { incl = { x: 0, y: 0 }; scene.classList.remove('survol'); });
  }
}

// Adresse mail : taille calculée pour remplir exactement la largeur, sur une seule ligne
const mail = document.querySelector('.contact .mail');
if (mail) {
  const ajuster = () => {
    mail.style.fontSize = '100px';
    const dispo = mail.parentElement.clientWidth - parseFloat(getComputedStyle(mail.parentElement).paddingLeft) - parseFloat(getComputedStyle(mail.parentElement).paddingRight);
    mail.style.fontSize = Math.min(128, Math.floor(100 * dispo / mail.scrollWidth * 0.98)) + 'px';
  };
  ajuster();
  document.fonts?.ready.then(ajuster);
  addEventListener('resize', ajuster);
}

// Changer de baie : infra à jour ↔ infra précédente (flèches, clavier ou glissement du doigt)
const nomInfra = document.getElementById('nomInfra');
const flecheSuiv = document.getElementById('infraSuiv');
const flechePrec = document.getElementById('infraPrec');
function changerInfra(n) {
  if (n === infra || n < 0 || n >= INFRAS.length) return;
  const dir = n > infra ? 1 : -1;
  infra = n;
  UNITES = INFRAS[n].unites;
  remplirPanneaux();
  etape = -2; majDefilement();
  nomInfra.textContent = INFRAS[n].nom;
  document.getElementById('lab').classList.toggle('ancienne', n > 0);
  flecheSuiv.hidden = n === INFRAS.length - 1;
  flechePrec.hidden = n === 0;
  if (n < INFRAS.length - 1) { flecheSuiv.querySelector('span').textContent = INFRAS[n + 1].nom; flecheSuiv.setAttribute('aria-label', `Voir : ${INFRAS[n + 1].nom}`); }
  if (n > 0) { flechePrec.querySelector('span').textContent = INFRAS[n - 1].nom; flechePrec.setAttribute('aria-label', `Revenir : ${INFRAS[n - 1].nom}`); }
  if (lab) lab.changer(UNITES, dir);
}
flecheSuiv.addEventListener('click', () => changerInfra(infra + 1));
flechePrec.addEventListener('click', () => changerInfra(infra - 1));
addEventListener('keydown', e => {
  const r = piste.getBoundingClientRect();
  if (r.top > 0 || r.bottom < innerHeight || e.target.closest('input, textarea')) return;
  if (e.key === 'ArrowRight') changerInfra(infra + 1);
  if (e.key === 'ArrowLeft') changerInfra(infra - 1);
});
let depart = null;
const colle = piste.querySelector('.colle');
colle.addEventListener('touchstart', e => { const t = e.touches[0]; depart = { x: t.clientX, y: t.clientY }; }, { passive: true });
colle.addEventListener('touchend', e => {
  if (!depart) return;
  const t = e.changedTouches[0], dx = t.clientX - depart.x, dy = t.clientY - depart.y;
  depart = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) changerInfra(infra + (dx < 0 ? 1 : -1));
}, { passive: true });
