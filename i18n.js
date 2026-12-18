// Langue du site : français par défaut, anglais avec ?lang=en ou le bouton EN (choix gardé dans le navigateur).
// Le HTML reste écrit en français ; en anglais, chaque texte est remplacé par sa traduction ci-dessous.
const lire = () => { try { return localStorage.getItem('lang'); } catch (e) { return null; } };
const garder = l => { try { localStorage.setItem('lang', l); } catch (e) {} };
export const LANG = (() => {
  const p = new URLSearchParams(location.search).get('lang');
  if (p === 'en' || p === 'fr') { garder(p); return p; }
  return lire() === 'en' ? 'en' : 'fr';
})();

const EN = {
  // barre, accueil
  'Le lab': 'The lab', 'Compétences': 'Skills', 'IA': 'AI', 'Certifs': 'Certs', 'Parcours': 'Background', 'Projets': 'Projects', 'Incidents': 'Incidents',
  'CV': 'Résumé',
  'Recruteur pressé ?': 'In a hurry?',
  'Disponible dès septembre 2027 · alternance Bac+3': 'Available from September 2027 · work-study bachelor',
  "Où je l'ai prouvé": 'Where I proved it', 'Voir mes projets': 'See my projects',
  'EN': 'FR', 'English version': 'Version française',
  'Maquette 3D de mon home lab : une baie avec un routeur, un hyperviseur et ses machines': '3D model of my home lab: a rack with a router, a hypervisor and its machines',
  'Métier': 'Field', 'Systèmes, réseaux et IA appliquée, en formation': 'Systems, networks and applied AI, in training',
  'En ce moment': 'Right now', 'Alternant dans un groupe de 17 cliniques · cofondateur de Phocelia': 'Work-study IT technician in a group of 17 clinics · co-founder of Phocelia',
  'Terrain de jeu': 'Playground', 'Un home lab Proxmox de 10 machines, monté et supervisé chez moi': 'A 10-machine Proxmox home lab, built and monitored at home',
  'Visite': 'Tour', 'Ouvrir la baie': 'Open the rack',
  'Home lab ·': 'Home lab ·', 'Infra à jour': 'Current setup', 'Infra précédente': 'Previous setup', 'Infra été 2026': 'Summer 2026 setup',
  'passer ↓': 'skip ↓', 'Étapes de la visite': 'Tour steps', "Voir l'infra précédente": 'See the previous setup', "Revenir à l'infra à jour": 'Back to the current setup',
  'conteneurs et VM': 'containers and VMs', 'réseaux séparés': 'separate networks', 'services supervisés': 'monitored services', 'sauvegarde, chaque nuit': 'backup, every night',
  // plan
  '01 · Le plan': '01 · The map', 'Comment tout se tient': 'How it all fits',
  "Le même lab, vu d'en haut. Trois réseaux séparés, un seul point d'entrée, et rien d'ouvert sur Internet.": 'The same lab, seen from above. Three separate networks, a single entry point, and nothing open to the Internet.',
  "Schéma du home lab : Internet, box, routeur DD-WRT, réseau de la maison, VLAN isolé avec l'hyperviseur Proxmox et ses machines, pfSense et son réseau de test, accès distant par Tailscale, alertes vers Discord": 'Home lab diagram: Internet, ISP box, DD-WRT router, home network, isolated VLAN with the Proxmox hypervisor and its machines, pfSense and its test network, remote access through Tailscale, alerts to Discord',
  'BOX FAI': 'ISP BOX', 'ROUTEUR': 'ROUTER', 'RÉSEAU DE LA MAISON': 'HOME NETWORK', 'VLAN 2 · ISOLÉ': 'VLAN 2 · ISOLATED', 'LAN DE TEST': 'TEST LAN',
  'SSD · SYSTÈMES': 'SSD · SYSTEMS', 'NVME · SAUVEGARDES': 'NVME · BACKUPS', 'DEHORS': 'OUTSIDE',
  'Schéma du home lab, version verticale': 'Home lab diagram, vertical version',
  'alertes': 'alerts', 'liaison réseau': 'network link', 'tunnel ou alerte': 'tunnel or alert', 'trafic': 'traffic', 'Adresses volontairement masquées': 'Addresses deliberately hidden',
  // compétences
  '02 · Compétences': '02 · Skills', 'Ce que je sais faire': 'What I can do',
  "Pas une liste de logos : ce que je fais vraiment, avec quoi, et où je l'ai prouvé.": "Not a wall of logos: what I actually do, with what, and where I've proven it.",
  'Systèmes': 'Systems', 'Installer, configurer et maintenir des serveurs Windows et Linux, virtualiser.': 'Install, configure and maintain Windows and Linux servers; virtualize.',
  'Réseaux': 'Networks', "Découper un réseau, isoler ce qui doit l'être, faire circuler ce qui doit passer.": 'Segment a network, isolate what must be isolated, let through what must pass.',
  'VLAN, DHCP, DNS, pfSense, DD-WRT, switchs Cisco, brassage': 'VLAN, DHCP, DNS, pfSense, DD-WRT, Cisco switches, cabling',
  'Sécurité': 'Security', "Réduire la surface d'attaque et pouvoir repartir après un incident.": 'Shrink the attack surface and be able to recover after an incident.',
  'Clés SSH, moindre privilège, certificats internes, sauvegardes, exercice de crise cyber': 'SSH keys, least privilege, internal certificates, backups, cyber crisis drill',
  'Supervision': 'Monitoring', "Savoir qu'un service tombe avant que quelqu'un ne le signale.": 'Know a service is down before anyone reports it.',
  'Uptime Kuma, Zabbix, alertes Discord, tableau de bord maison': 'Uptime Kuma, Zabbix, Discord alerts, home-made dashboard',
  'Prendre une demande, la résoudre, la tracer, sur un parc de 17 établissements.': 'Take a request, solve it, log it, across 17 sites.',
  'Jira Service Management, GLPI, sessions TSE, postes Windows': 'Jira Service Management, GLPI, RDS sessions, Windows workstations',
  'IA appliquée': 'Applied AI', "Faire travailler des agents d'IA sur de vraies tâches, avec des règles, une mémoire et un contrôle humain.": 'Put AI agents to work on real tasks, with rules, memory and human oversight.',
  'Claude Code, Codex, Gemini, automatisations, second cerveau Obsidian': 'Claude Code, Codex, Gemini, automations, Obsidian second brain',
  'Automatisation': 'Automation', 'Écrire une fois ce que je ferais cent fois à la main.': 'Write once what I would otherwise do a hundred times by hand.',
  'PowerShell, Bash, scripts BAT, Python': 'PowerShell, Bash, BAT scripts, Python',
  // IA
  '03 · Intelligence artificielle': '03 · Artificial intelligence', "L'IA travaille avec moi": 'AI works with me',
  "J'utilise des agents d'IA tous les jours, sur mes serveurs comme dans mon entreprise. Pas pour aller plus vite à tout prix : pour faire plus, sans baisser la garde.": "I use AI agents every day, on my servers and in my company. Not to go faster at any cost: to do more without lowering my guard.",
  "Boucle de travail avec un agent IA : ma demande, l'agent, ses règles, les machines par SSH, le journal, puis ma relecture ; un second modèle donne un avis en lecture seule": 'Work loop with an AI agent: my request, the agent, its rules, the machines over SSH, the log, then my review; a second model gives a read-only opinion',
  'MOI': 'ME', 'la demande': 'the request', "L'AGENT": 'THE AGENT', 'LES RÈGLES': 'THE RULES', 'jamais de mot de passe': 'never a password',
  "instantané avant d'agir": 'snapshot before acting', 'une étape, un contrôle': 'one step, one check', 'LES MACHINES': 'THE MACHINES', 'SSH par clé': 'key-based SSH',
  'LE JOURNAL': 'THE LOG', 'doc + Obsidian': 'docs + Obsidian', '2e AVIS': '2nd OPINION', 'autre modèle, lecture seule': 'other model, read-only',
  'je relis, je valide': 'I review, I approve', 'Boucle de travail avec un agent IA, version verticale': 'Work loop with an AI agent, vertical version',
  'lecture seule': 'read-only', 'je relis,': 'I review,', 'je valide': 'I approve',
  'Des agents sur mes infras': 'Agents on my infrastructure',
  "Claude Code, Codex et Gemini m'aident à diagnostiquer une panne, écrire et relire des scripts PowerShell ou Bash, et rédiger mes procédures. Je garde la main sur chaque commande.": 'Claude Code, Codex and Gemini help me troubleshoot, write and review PowerShell or Bash scripts, and draft my procedures. I stay in control of every command.',
  'Des garde-fous écrits': 'Written guardrails',
  "Chaque agent lit mes règles avant d'agir : aucun mot de passe lu ni écrit, instantané Proxmox avant toute action risquée, une étape puis une vérification, et un second modèle en lecture seule pour contre-vérifier.": 'Every agent reads my rules before acting: no password read or written, a Proxmox snapshot before any risky action, one step then a check, and a second read-only model to double-check.',
  'Une mémoire qui dure': 'A lasting memory',
  "Un second cerveau dans Obsidian : un index, une note par projet, un journal. Un script branché sur l'agent l'oblige à documenter à la fin de chaque tâche.": 'A second brain in Obsidian: an index, one note per project, a journal. A script hooked into the agent makes it document the end of every task.',
  'Automatiser le reste': 'Automate the rest',
  "Alertes de supervision envoyées sur Discord, sauvegardes surveillées chaque nuit, générateurs de scripts, documents produits automatiquement. Ce qui se répète ne se fait plus à la main.": 'Monitoring alerts sent to Discord, backups checked every night, script generators, documents produced automatically. What repeats is no longer done by hand.',
  'Le transmettre': 'Passing it on',
  "Avec Phocelia, je forme des équipes à l'IA (l'AI Act impose de former les salariés qui l'utilisent) et j'automatise leurs tâches. Certifié Google Gemini, Student et Educator.": 'With Phocelia, I train teams in AI (the EU AI Act requires training for employees who use it) and automate their tasks. Google Gemini certified, Student and Educator.',
  // certifications
  '04 · Certifications': '04 · Certifications', 'Les papiers qui le prouvent': 'The papers that prove it',
  'Quatre certifications en IA et en cybersécurité, et le CCNA en cours. Faites défiler pour feuilleter la pile.': 'Four certifications in AI and cybersecurity, plus the CCNA in progress. Scroll to leaf through the stack.',
  "Google for Education · 09/12/2026 · valable jusqu'en 2029": 'Google for Education · 09/12/2026 · valid until 2029',
  "Utiliser l'IA de Google de façon responsable pour préparer des formations adaptées à chaque public.": "Using Google's AI responsibly to prepare training tailored to each audience.",
  'Google for Education · 09/12/2026 · examen réussi à 83 %': 'Google for Education · 09/12/2026 · exam passed with 83%',
  "Fonctionnement de l'IA générative, prompts efficaces, vérification critique des réponses.": 'How generative AI works, effective prompts, critical checking of answers.',
  'ANSSI · 02/10/2024 · 4 modules, 96 % de moyenne': 'ANSSI (French cybersecurity agency) · 02/10/2024 · 4 modules, 96% average',
  'Panorama de la SSI, authentification forte, sécurité sur Internet, poste de travail et nomadisme.': 'Information security overview, strong authentication, Internet safety, workstation and mobile security.',
  'Cybermalveillance.gouv.fr · 02/10/2024 · e-sensibilisation': 'Cybermalveillance.gouv.fr · 02/10/2024 · e-awareness',
  'Menaces actuelles, bonnes pratiques, et savoir sensibiliser ses collègues.': 'Current threats, good practices, and raising awareness among colleagues.',
  'en cours': 'in progress', 'Cisco Networking Academy · module 1 validé': 'Cisco Networking Academy · module 1 passed',
  'Réseaux, commutation et routage : VLAN 802.1Q, routage inter-VLAN, Cisco IOS en ligne de commande. Modules 2 et 3 en cours.': 'Networking, switching and routing: 802.1Q VLANs, inter-VLAN routing, Cisco IOS command line. Modules 2 and 3 in progress.',
  'Certificat Gemini Certified Educator, Google for Education, au nom de Nael Talbi': 'Gemini Certified Educator certificate, Google for Education, issued to Nael Talbi',
  'CERTIFIÉ': 'CERTIFIED',
  'Certificat Gemini Certified Student, Google for Education, au nom de Nael Talbi': 'Gemini Certified Student certificate, Google for Education, issued to Nael Talbi',
  'Certificat SecNumacadémie, ANSSI, au nom de Nael Talbi': 'SecNumacadémie certificate, ANSSI, issued to Nael Talbi',
  'Certificat SensCyber, Cybermalveillance.gouv.fr, au nom de Nael Talbi': 'SensCyber certificate, Cybermalveillance.gouv.fr, issued to Nael Talbi',
  'SUIVIE': 'COMPLETED',
  'CCNA, Cisco Networking Academy, en cours : module 1 validé, modules 2 et 3 en cours': 'CCNA, Cisco Networking Academy, in progress: module 1 passed, modules 2 and 3 in progress',
  'Introduction aux réseaux': 'Introduction to Networks', 'validé': 'passed', 'Commutation, routage, sans fil': 'Switching, Routing, and Wireless Essentials',
  "Réseaux d'entreprise, sécurité, automatisation": 'Enterprise Networking, Security, and Automation', 'à venir': 'upcoming', 'EN COURS': 'IN PROGRESS',
  'Aussi suivis': 'Also completed', 'Atelier RGPD, CNIL (données de santé, durées de conservation)': 'GDPR workshop, CNIL (health data, retention periods)',
  // parcours
  '05 · Parcours': '05 · Background', "D'où je viens": 'Where I come from',
  'Cofondateur. Conseil en intelligence artificielle et en infrastructure pour les petites entreprises de Marseille.': 'Co-founder. AI and infrastructure consulting for small businesses in Marseille.',
  'Clinique Montfleuri': 'Montfleuri Clinic',
  "Alternant en informatique dans un groupe de 17 établissements de santé : support, postes, réseau, exercices de crise.": 'Work-study IT technician in a group of 17 healthcare facilities: support, workstations, network, crisis drills.',
  'Services informatiques aux organisations, option systèmes et réseaux. M2S Formation, Marseille.': 'French two-year degree in IT services, systems and networks track. M2S Formation, Marseille.',
  'Depuis 2025': 'Since 2025', "Un ancien PC de bureau devenu hyperviseur. Tout ce que j'apprends, je le monte ici d'abord.": 'An old office PC turned hypervisor. Everything I learn, I build here first.',
  // méthode
  '06 · Méthode': '06 · Method', 'Quatre réflexes': 'Four habits',
  "Ce qui ne change pas, que ce soit dans mon salon, au labo de l'école ou dans une clinique.": "What never changes, whether in my living room, in the school lab or in a clinic.",
  'Je documente': 'I document',
  "Une procédure par installation, un README par projet, une trace dans chaque ticket. Si je pars demain, quelqu'un reprend.": 'One procedure per install, one README per project, a trace in every ticket. If I leave tomorrow, someone can take over.',
  'Je supervise': 'I monitor',
  "Uptime Kuma chez moi, Zabbix à l'école. Je veux savoir qu'un service est tombé avant que quelqu'un ne m'appelle.": 'Uptime Kuma at home, Zabbix at school. I want to know a service is down before anyone calls me.',
  'Je sauvegarde, puis je teste': 'I back up, then I test',
  'Une sauvegarde chaque nuit, un instantané avant chaque manipulation risquée. Une sauvegarde jamais restaurée ne compte pas.': 'A backup every night, a snapshot before every risky change. A backup never restored does not count.',
  'Je donne le minimum': 'I grant the minimum',
  'Comptes nominatifs, clés SSH plutôt que mots de passe, droits par groupe. Chacun a accès à ce dont il a besoin, rien de plus.': 'Named accounts, SSH keys rather than passwords, group-based rights. Everyone gets what they need, nothing more.',
  // projets
  '07 · Projets': '07 · Projects', "Ce que j'ai construit": "What I've built", 'Ouvrez une fiche pour voir mon rôle, les outils et le résultat.': 'Open a card to see my role, the tools and the result.',
  'Mon rôle': 'My role', 'Outils': 'Tools', 'Résultat': 'Result',
  "Tout : récupérer le PC, installer l'hyperviseur, découper le réseau, monter chaque service, le superviser et le sauvegarder.": 'Everything: salvage the PC, install the hypervisor, segment the network, build each service, monitor it and back it up.',
  "10 machines dans un VLAN isolé, des noms en HTTPS, une sauvegarde chaque nuit et une alerte dès qu'un service tombe.": '10 machines in an isolated VLAN, HTTPS names, a backup every night and an alert as soon as a service goes down.',
  'Supervision maison': 'Home-made monitoring', 'Concevoir et écrire une application web pour piloter mon lab depuis un seul écran.': 'Design and write a web app to run my lab from a single screen.',
  'Application web et API maison sur Proxmox, Anime.js, HTTPS interne': 'Home-made web app and API on Proxmox, Anime.js, internal HTTPS',
  'État en direct toutes les 5 secondes, historique sur 24 h et 7 jours, journaux, mises à jour, et actions sur les machines avec confirmation obligatoire.': 'Live status every 5 seconds, 24-hour and 7-day history, logs, updates, and actions on machines with mandatory confirmation.',
  "Infra d'entreprise": 'Company infrastructure', 'École': 'School',
  "Monter et administrer l'informatique d'une entreprise fictive, de l'annuaire au pare-feu.": 'Build and run the IT of a fictional company, from the directory to the firewall.',
  'Proxmox, 2 contrôleurs Active Directory, DNS, DHCP, GLPI, Zabbix, FOG, XiVO, UniFi, Artica, pfSense': 'Proxmox, 2 Active Directory domain controllers, DNS, DHCP, GLPI, Zabbix, FOG, XiVO, UniFi, Artica, pfSense',
  '10 machines dans un domaine, administrées à distance par clés SSH, avec une procédure écrite pour chaque service.': '10 machines in a domain, managed remotely with SSH keys, with a written procedure for every service.',
  'Boîte à outils chiffrée': 'Encrypted toolbox',
  'Créer un espace privé dans une page web statique, sans serveur, déchiffré seulement avec un code.': 'Build a private area inside a static web page, serverless, decrypted only with a code.',
  'WebCrypto, PBKDF2 (600 000 itérations), AES-256-GCM, Python pour le chiffrement': 'WebCrypto, PBKDF2 (600,000 iterations), AES-256-GCM, Python for encryption',
  'Des générateurs de scripts PowerShell, Cisco et Bash, à remplir puis copier, sans aucun secret stocké.': 'PowerShell, Cisco and Bash script generators, fill in then copy, with no secret stored.',
  'Agents encadrés': 'Supervised agents',
  "Mettre des agents d'IA au travail sur mes serveurs et mes projets, sans jamais leur confier un secret.": 'Put AI agents to work on my servers and projects without ever handing them a secret.',
  "Claude Code, Codex, Gemini, Obsidian, scripts branchés sur les événements de l'agent, SSH par clé dédiée": "Claude Code, Codex, Gemini, Obsidian, scripts hooked into the agent's events, SSH with a dedicated key",
  "Des règles lues avant chaque action, un journal tenu à jour tout seul, un second avis en lecture seule. L'IA exécute, je décide.": 'Rules read before every action, a log kept up to date automatically, a read-only second opinion. The AI executes, I decide.',
  "Cofondateur : l'offre infrastructure et sécurité, et le site de l'entreprise.": "Co-founder: the infrastructure and security offer, and the company's website.",
  'Three.js, HTML et CSS à la main, hébergement OVHcloud, référencement': 'Three.js, hand-written HTML and CSS, OVHcloud hosting, SEO',
  'Un site en ligne avec une maquette 3D, des pages de services et une démonstration en direct.': 'A live website with a 3D model, service pages and a live demo.',
  // terminal
  '08 · Terminal': '08 · Terminal', 'Posez la question': 'Ask away',
  'Un vrai prompt, de vraies réponses. Tapez une commande, ou choisissez-la dans la liste.': 'A real prompt, real answers. Type a command, or pick one from the list.',
  'Commande': 'Command', 'tapez une commande': 'type a command', 'Commandes disponibles': 'Available commands', 'Commandes': 'Commands',
  'qui je suis': 'who I am', 'mes machines': 'my machines', 'ce que je sais faire': 'what I can do', "mon travail avec l'IA": 'my work with AI',
  'depuis quand': 'since when', 'suis-je disponible ?': 'am I available?', 'télécharger mon CV': 'download my résumé', 'me joindre': 'reach me', 'le lab, en direct': 'the lab, live',
  // contact
  '09 · Contact': '09 · Contact', 'Un poste, une alternance, un projet ou une question sur mon lab : écrivez-moi.': 'A job, a work-study position, a project or a question about my lab: write to me.',
  'PDF · 1 page · 320 Ko': 'PDF · 1 page · 320 KB · in French', 'Télécharger mon CV': 'Download my résumé',
  'Conçu et codé à la main · Three.js · aucun traceur': 'Designed and hand-coded · Three.js · no trackers',
  // en direct
  'En direct · publié par le lab lui-même, quatre fois par jour': 'Live · published by the lab itself, four times a day',
  'services répondent': 'services up', 'disponibilité sur 24 h': '24 h availability', 'sauvegarde de nuit': 'nightly backup',
  'serveur allumé sans interruption': 'server up without interruption', 'Processeur · 7 derniers jours': 'CPU · last 7 days',
  'Charge du processeur sur 7 jours': 'CPU load over 7 days', 'il y a 7 j': '7 days ago', 'maintenant': 'now',
  '14 derniers jours': 'Last 14 days', 'disponibilité · sauvegarde': 'availability · backup',
  'sauvegarde réussie': 'backup succeeded', 'échec': 'failed', 'pas encore de relevé': 'no report yet', 'En ligne': 'Online',
  // version 30 secondes
  'Version 30 secondes': '30-second version', "L'essentiel": 'The essentials', 'Fermer': 'Close',
  'Je cherche': "I'm looking for", 'Une alternance Bac+3': 'A work-study bachelor',
  'Systèmes, réseaux, cybersécurité · dès septembre 2027 · basé à Marseille': 'Systems, networks, cybersecurity · from September 2027 · based in Marseille',
  "Aujourd'hui": 'Today',
  'BTS SIO SISR en alternance, diplôme en 2027.': 'BTS SIO SISR (French two-year IT degree) in work-study, graduating in 2027.',
  'machines dans mon home lab': 'machines in my home lab', 'certifications · CCNA en cours': 'certifications · CCNA in progress',
  'Mes points forts': 'My strengths', 'agents encadrés': 'supervised agents',
  'La preuve': 'The proof', '6 projets, du home lab à Phocelia': '6 projects, from the home lab to Phocelia',
  'PDF · 1 page': 'PDF · 1 page · in French', 'Me joindre': 'Reach me',
  // baies (app.js)
  'routeur · VLAN · pare-feu': 'router · VLAN · firewall', 'Le réseau': 'The network', 'segmentation': 'segmentation',
  "Un routeur Netgear passé sous DD-WRT : DHCP, VLAN et pare-feu. Le lab vit dans son propre VLAN, isolé du réseau de la maison.": 'A Netgear router flashed with DD-WRT: DHCP, VLANs and firewall. The lab lives in its own VLAN, isolated from the home network.',
  "L'hyperviseur": 'The hypervisor', 'stockage': 'storage',
  "Un PC de bureau recyclé en hyperviseur Proxmox. Une dizaine de conteneurs et machines virtuelles, un SSD pour les systèmes, un NVMe réservé aux sauvegardes.": 'An office PC recycled into a Proxmox hypervisor. About ten containers and virtual machines, an SSD for systems, an NVMe drive reserved for backups.',
  'DNS filtrant · LXC': 'filtering DNS · LXC', 'Le DNS': 'The DNS', 'filtrage': 'filtering',
  "AdGuard Home répond à toutes les requêtes DNS du réseau, même quand je suis dehors grâce à Tailscale. Trois listes de blocage et les noms en .lab.": "AdGuard Home answers every DNS query on the network, even when I'm out thanks to Tailscale. Three blocklists and the .lab names.",
  'supervision · LXC': 'monitoring · LXC', 'La supervision': 'Monitoring',
  "Uptime Kuma surveille dix services, dont le contrôleur de domaine, GLPI et pfSense. Si l'un tombe, je reçois une alerte sur Discord avec un message que j'ai mis en forme.": 'Uptime Kuma watches ten services, including the domain controller, GLPI and pfSense. If one goes down, I get a Discord alert with a message I formatted myself.',
  "Uptime Kuma surveille chaque service, dont GLPI, pfSense et mes agents IA. Si l'un tombe, je reçois une alerte sur Discord avec un message que j'ai mis en forme.": 'Uptime Kuma watches every service, including GLPI, pfSense and my AI agents. If one goes down, I get a Discord alert with a message I formatted myself.',
  'sauvegardes · LXC': 'backups · LXC', 'Les sauvegardes': 'Backups', 'rétention': 'retention',
  "Proxmox Backup Server sauvegarde chaque machine toutes les nuits à 2 h, sur un disque à part. Une sauvegarde qui échoue déclenche une alerte.": 'Proxmox Backup Server backs up every machine each night at 2 a.m., to a separate drive. A failed backup triggers an alert.',
  'Le HTTPS interne': 'Internal HTTPS',
  "Caddy publie chaque service sous un nom en .lab (proxmox.lab, kuma.lab, glpi.lab), en HTTPS, avec ma propre autorité de certification installée sur mes appareils.": 'Caddy serves each service under a .lab name (proxmox.lab, kuma.lab, glpi.lab), over HTTPS, with my own certificate authority installed on my devices.',
  'portail · supervision': 'portal · monitoring', 'Mon tableau de bord': 'My dashboard', 'développement web': 'web development', 'temps réel': 'real time',
  "Une application que j'ai écrite : état du lab en direct toutes les cinq secondes, historique sur 24 h et 7 jours, journaux, et actions sur les machines avec confirmation obligatoire.": 'An app I wrote: live lab status every five seconds, 24-hour and 7-day history, logs, and actions on machines with mandatory confirmation.',
  "L'annuaire": 'The directory',
  "Un Windows Server 2022 installé et nommé, adresse fixe. Prochaine étape : le promouvoir contrôleur du domaine ad.homelab.test et y joindre un poste Windows 11.": 'A Windows Server 2022 installed and named, with a static address. Next step: promote it to domain controller for ad.homelab.test and join a Windows 11 client.',
  'parc · tickets · LXC': 'assets · tickets · LXC', 'Le parc': 'Asset management', 'inventaire': 'inventory', 'tickets': 'tickets',
  "GLPI 12 pour l'inventaire et les tickets, servi en HTTPS sur glpi.lab. Le même outil que celui que j'utilise à l'école.": 'GLPI 12 for inventory and tickets, served over HTTPS on glpi.lab. The same tool I use at school.',
  'pare-feu · VM': 'firewall · VM', 'Le bac à sable': 'The sandbox', 'règles': 'rules',
  "Un pfSense d'entraînement avec son propre réseau, relié à aucun port physique. Je peux tout casser derrière sans toucher au reste.": 'A practice pfSense with its own network, tied to no physical port. I can break anything behind it without touching the rest.',
  'Les postes de test': 'Test clients',
  "Un poste Debian et un poste Windows derrière pfSense, pour vérifier une règle de pare-feu, un DNS ou, bientôt, la jonction au domaine.": 'A Debian and a Windows client behind pfSense, to check a firewall rule, DNS or, soon, domain join.',
  'T3 Code · agents IA · LXC': 'T3 Code · AI agents · LXC', 'Mes agents IA': 'My AI agents',
  "Un conteneur allumé 24 h/24 qui fait tourner T3 Code : je pilote mes agents IA à distance, même depuis mon téléphone. Ils travaillent avec mon second cerveau Obsidian, qui garde la mémoire de chaque projet.": 'A container running 24/7 with T3 Code: I drive my AI agents remotely, even from my phone. They work with my Obsidian second brain, which keeps the memory of every project.',
  'Le poste de test': 'The test client',
  "Un poste Debian derrière pfSense, pour vérifier une règle de pare-feu ou un DNS avant de toucher au vrai réseau.": 'A Debian client behind pfSense, to check a firewall rule or DNS before touching the real network.',
  'pare-feu · routeur · VLAN': 'firewall · router · VLAN', 'Le pare-feu': 'The firewall',
  "pfSense en tête de réseau : routage, règles de filtrage et un VLAN pour le lab, séparé de mes appareils personnels.": 'pfSense at the network edge: routing, filtering rules and a VLAN for the lab, separate from my personal devices.',
  'switch administrable · trunk': 'managed switch · trunk', 'Le switch': 'The switch',
  "Un switch Netgear administrable : les VLAN partent en trunk jusqu'à l'hyperviseur, chaque port a son réseau.": 'A managed Netgear switch: VLANs are trunked to the hypervisor, each port has its network.',
  'hyperviseur': 'hypervisor', "Déjà Proxmox : chaque service tourne à part, je peux en casser un sans toucher aux autres.": 'Proxmox already: each service runs on its own, I can break one without touching the others.',
  "AdGuard Home filtre la publicité et les traqueurs pour tout le réseau. Tailscale me donne accès au lab depuis l'extérieur.": 'AdGuard Home filters ads and trackers for the whole network. Tailscale gives me access to the lab from outside.',
  'supervision': 'monitoring', 'disponibilité': 'availability',
  "Ma première supervision : Uptime Kuma vérifie que chaque service répond et me prévient quand l'un tombe.": 'My first monitoring: Uptime Kuma checks that each service answers and warns me when one goes down.',
  'cloud privé': 'private cloud', 'Mon cloud privé': 'My private cloud', 'auto-hébergement': 'self-hosting',
  "Nextcloud à la place de Google Drive : mes fichiers restent chez moi et je les retrouve partout.": 'Nextcloud instead of Google Drive: my files stay at home and I can reach them anywhere.',
  'médiathèque · Docker': 'media library · Docker', 'La médiathèque': 'The media library',
  "Jellyfin dans Docker : une médiathèque à moi, en streaming sur la télé, le téléphone et l'ordinateur.": 'Jellyfin in Docker: my own media library, streaming to the TV, phone and computer.',
  'automatisation · films': 'automation · movies', "L'automatisation (films)": 'Automation (movies)', 'automatisation': 'automation',
  "Radarr automatise la partie films de la médiathèque : il range, renomme et met à jour la bibliothèque Jellyfin tout seul.": 'Radarr automates the movie side of the library: it sorts, renames and updates the Jellyfin library by itself.',
  'automatisation · séries': 'automation · TV shows', "L'automatisation (séries)": 'Automation (TV shows)',
  "Sonarr fait la même chose pour les séries, épisode par épisode. Tout l'ensemble se relance avec un seul fichier Docker Compose.": 'Sonarr does the same for TV shows, episode by episode. The whole stack restarts from a single Docker Compose file.',
  'Voir : ': 'See: ', 'Revenir : ': 'Back to: ',
};

export const t = s => (LANG === 'en' && EN[s] !== undefined ? EN[s] : s);

// Remplace les textes et quelques attributs de la page (rien à faire en français)
export function traduirePage() {
  const lien = document.getElementById('langue');
  if (lien) lien.href = LANG === 'en' ? '?lang=fr' : '?lang=en';
  if (LANG !== 'en') return;
  document.documentElement.lang = 'en';
  if (lien) { lien.hreflang = 'fr'; lien.lang = 'fr'; }
  document.title = 'Nael Talbi · Systems, networks, AI';
  document.querySelector('meta[name="description"]')?.setAttribute('content', 'Nael Talbi, systems, networks and applied AI, in training in Marseille. Proxmox home lab in 3D, Active Directory, monitoring, backups, AI agents.');
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('script, style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  for (let n; (n = w.nextNode());) {
    const brut = n.nodeValue, cle = brut.trim();
    if (cle && EN[cle] !== undefined) n.nodeValue = brut.replace(cle, EN[cle]);
  }
  document.querySelectorAll('[aria-label], [placeholder], [alt]').forEach(el => ['aria-label', 'placeholder', 'alt'].forEach(a => {
    const v = el.getAttribute(a); if (v && EN[v] !== undefined) el.setAttribute(a, EN[v]);
  }));
}
