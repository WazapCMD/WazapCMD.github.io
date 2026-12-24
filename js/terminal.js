// Terminal : un vrai prompt, des réponses écrites à l'avance, et l'état du lab lu à la demande.
import { t, EN, LOCALE, TERMINAL } from './langue.js';
import { INFRAS } from './donnees.js';

const UNITES = INFRAS[0].unites, MACHINES = UNITES.slice(2); // sans le routeur ni l'hyperviseur
const sortie = document.getElementById('terminalSortie');
const entree = document.getElementById('terminalEntree');
const echap = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// Le lab publie lui-même statut.json : des chiffres seulement, aucune adresse ni nom de machine
const ilYa = s => { const m = Math.round(s / 60), h = Math.round(s / 3600), il = (n, u) => t(`il y a {n} ${u}`).replace('{n}', n); return m < 2 ? t("à l'instant") : m < 60 ? il(m, 'min') : h < 36 ? il(h, 'h') : il(Math.round(s / 86400), 'j'); };
const quand = (ts, options) => new Intl.DateTimeFormat(LOCALE, { ...options, timeZone: 'Europe/Paris' }).format(ts * 1000);
function lireStatut(s) {
  const maintenant = Date.now() / 1000, age = maintenant - s.ts, panne = s.services.total - s.services.up, sv = s.sauvegarde || {};
  const heure = sv.fin && quand(sv.fin, { hour: '2-digit', minute: '2-digit' });
  return [
    `● ${age > 30 * 3600 ? t('Dernier relevé du lab') : t('Lab en ligne') + (panne > 0 ? ` · ${panne} ${t(panne > 1 ? 'services en panne' : 'service en panne')}` : '')}`,
    `  ${s.services.up}/${s.services.total} ${t('services répondent')}`,
    s.dispo24 != null && `  ${t('dispo 24 h :')} ${EN ? s.dispo24 + '%' : String(s.dispo24).replace('.', ',') + ' %'}`,
    sv.fin && `  ${t('sauvegarde')} ${maintenant - sv.fin < 20 * 3600 ? t('cette nuit') : `${t('le')} ${quand(sv.fin, { day: 'numeric', month: 'short' })}`} ${t('à')} ${heure} ${sv.ok ? '✓' : '✕'}`,
    `  ${t('relevé')} ${ilYa(age)}`,
  ].filter(Boolean).join('\n');
}
async function statut() {
  try {
    const r = await fetch('statut.json?t=' + Math.floor(Date.now() / 300000), { cache: 'no-store' }), s = r.ok && await r.json();
    if (s && s.ts && s.services && !s._exemple) return lireStatut(s);
  } catch (e) { /* pas de relevé */ }
  return t('statut : aucun relevé reçu du lab pour le moment.');
}

const COMMANDES = {
  help: () => `Commandes disponibles :
  whoami      qui je suis
  lab         les machines de mon home lab
  skills      ce que je sais faire
  cv          télécharger mon CV
  ai          comment je travaille avec l'IA
  uptime      depuis quand je fais ça
  ping nael   suis-je disponible ?
  status      l'état du lab, en direct
  contact     comment me joindre
  clear       effacer l'écran`,
  whoami: () => `Nael Talbi
Administrateur systèmes et réseaux, en formation (BTS SIO SISR)
Alternant dans un groupe de 17 établissements de santé
Cofondateur de Phocelia
Marseille`,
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
64 octets de nael : icmp_seq=2 ttl=64 temps=0.4 ms  cherche une alternance Bac+3 (sept. 2027)
--- nael : 2 paquets transmis, 2 reçus, 0 % de perte ---`,
  ai: () => `agents     Claude Code, Codex, Gemini, sur mes serveurs par SSH à clé
règles     aucun secret, instantané avant d'agir, une étape puis un contrôle
mémoire    second cerveau Obsidian, journal tenu à chaque tâche
formation  Phocelia : former les équipes, automatiser les PME
certifs    Google Gemini Student et Educator`,
  lab: () => `VMID       ${t('NOM').padEnd(14)} ${t('RÔLE')}\n` + MACHINES.map(u => {
    const [id, ...n] = u.code.split(/\s{2,}/);
    return `${id.padEnd(10)} ${n.join(' ').padEnd(14)} ${u.titre[0].toLowerCase()}${u.titre.slice(1)}`;
  }).join('\n') + `\n\n${MACHINES.length} ${t('conteneurs et VM sur 1 hyperviseur · sauvegarde chaque nuit à 02:00')}`,
  cv: () => { const a = document.createElement('a'); a.href = 'CV_Nael_Talbi.pdf'; a.download = ''; setTimeout(() => a.click(), 400); return t('Téléchargement de CV_Nael_Talbi.pdf…'); },
  contact: () => `e-mail    talbinael10@gmail.com
linkedin  linkedin.com/in/nael-talbi
github    github.com/WazapCMD`,
  status: statut,
};
if (TERMINAL) for (const c in TERMINAL) COMMANDES[c] = () => TERMINAL[c];
function repondre(c) {
  const mot = c.split(' ')[0];
  if (!c) return '';
  if (/^sudo hire( nael)?$/.test(c)) { setTimeout(() => document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }), 900); return t('[sudo] accès accordé. Ouverture du contact…'); }
  if (mot === 'sudo') return t("nael n'est pas dans le fichier sudoers. Cet incident sera signalé.");
  if (/^ls( -la| lab)?$/.test(c)) return COMMANDES.lab();
  if (/^(cat|less|more) /.test(c)) return `${c.split(' ')[1]}${EN ? ':' : ' :'} ${t('permission refusée (moindre privilège, désolé)')}`;
  if (mot === 'rm') return t('Refusé. Ici, on fait un instantané avant de supprimer quoi que ce soit.');
  const cle = c === 'systemctl status' ? 'status' : c.toLowerCase();
  return Object.prototype.hasOwnProperty.call(COMMANDES, cle) ? COMMANDES[cle]() : `${mot}${EN ? ':' : ' :'} ${t('commande introuvable. Tapez help.')}`;
}

const index = document.getElementById('terminalRaccourcis');
async function executer(cmd) {
  const c = cmd.trim().replace(/\s+/g, ' ');
  index.querySelectorAll('button').forEach(b => b.classList.toggle('joue', b.dataset.cmd === c));
  if (c === 'clear') return sortie.replaceChildren();
  const texte = await repondre(c), bloc = document.createElement('div');
  bloc.innerHTML = `<div class="cmd">nael@pve:~$ <b>${echap(c)}</b></div>` +
    texte.split('\n').map((l, i) => `<span class="ligne-sortie" style="animation-delay:${i * 0.035}s">${echap(l) || ' '}</span>`).join('');
  sortie.replaceChildren(bloc); // une réponse à la fois : aucun défilement interne, le swipe n'est jamais retenu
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

