/* vuk/markovic terminal */
(() => {
  'use strict';

  const LINKS = {
    linkedin: 'https://www.linkedin.com/in/vuk-markovic-3103a9420/',
    youtube: 'https://www.youtube.com/@OffensiveUnicornCrew',
    github: 'https://github.com/Wh1teHatUn1c0rn',
    email: 'offensiveunicorncrew@pm.me',
    vault: 'https://drive.google.com/file/d/1RcRCpwubwTGDb-FC4cBvHUrWiIF47Rpv/view?usp=sharing',
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;

  const screenEl = document.getElementById('screen');
  const output = document.getElementById('output');
  const form = document.getElementById('prompt-form');
  const input = document.getElementById('cmd');
  const sizeEl = document.getElementById('size');
  const clockEl = document.getElementById('clock');

  /* ================================================================
     output helpers
     Rich strings understand three tokens:
       <<cmd>> or <<cmd|label>>   a button that runs cmd
       [[https://url|label]]      an external link
       {{class:text}}             a styled span
     User input never goes through rich(); it is printed as text.
  ================================================================ */

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };

  const TOKEN = /<<([^|>]+)(?:\|([^>]+))?>>|\[\[([^|\]]+)\|([^\]]+)\]\]|\{\{([\w-]+):([^}]*)\}\}/g;
  const SAFE_URL = /^https:\/\/\S+$/;

  function cmdButton(cmd, label) {
    const b = el('button', 'cmd', label || cmd);
    b.type = 'button';
    b.dataset.cmd = cmd;
    return b;
  }

  function rich(str) {
    const frag = document.createDocumentFragment();
    const re = new RegExp(TOKEN.source, 'g');
    let last = 0;
    let m;
    while ((m = re.exec(str))) {
      if (m.index > last) frag.append(str.slice(last, m.index));
      if (m[1] !== undefined) {
        frag.append(cmdButton(m[1], m[2]));
      } else if (m[3] !== undefined) {
        if (SAFE_URL.test(m[3])) {
          const a = el('a', null, m[4]);
          a.href = m[3];
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          frag.append(a);
        } else {
          frag.append(m[4]);
        }
      } else {
        frag.append(el('span', m[5], m[6]));
      }
      last = re.lastIndex;
    }
    if (last < str.length) frag.append(str.slice(last));
    return frag;
  }

  function line(str = '', cls = '', parent = output) {
    const d = el('div', cls ? 'line ' + cls : 'line');
    d.append(rich(str));
    parent.append(d);
    return d;
  }

  function plain(str, cls = '', parent = output) {
    const d = el('div', cls ? 'line ' + cls : 'line', str);
    parent.append(d);
    return d;
  }

  function row(key, val, parent = output) {
    const d = el('div', 'row');
    const k = el('span', 'k');
    k.append(rich(key));
    const v = el('span', 'v');
    v.append(rich(val));
    d.append(k, v);
    parent.append(d);
    return d;
  }

  function group(cls) {
    const d = el('div', cls);
    output.append(d);
    return d;
  }

  const gap = (parent = output) => parent.append(el('div', 'line'));

  function promptNode() {
    const s = el('span', 'prompt');
    s.append(el('span', 'u', 'vuk'), el('span', 'at', '@'), el('span', 'h', 'unicorn'),
      el('span', 'at', ':'), el('span', 'p', '~'), el('span', 'sym', '$'));
    return s;
  }

  function echo(text) {
    const d = el('div', 'line echo');
    d.append(promptNode(), ' ', el('span', 'typed', text));
    output.append(d);
    return d;
  }

  const scrollToEnd = () => { screenEl.scrollTop = screenEl.scrollHeight; };

  // Long output: show it from its first line. Short output: stick to the bottom.
  function settle(start) {
    requestAnimationFrame(() => {
      if (!start || !start.isConnected) { screenEl.scrollTop = 0; return; }
      const outHeight = screenEl.scrollHeight - start.offsetTop;
      screenEl.scrollTop = outHeight > screenEl.clientHeight
        ? start.offsetTop - 10
        : screenEl.scrollHeight;
    });
  }

  function openLink(url) {
    const w = window.open(url, '_blank', 'noopener,noreferrer');
    if (w) w.opener = null;
  }

  /* ================================================================
     content
  ================================================================ */

  // the logo as static glyph art, for whoami (same sampler as the background)
  function sigilArt(pre) {
    const HEXC = '0123456789abcdef';
    logoReady.then((img) => {
      const cols = 22;
      // glyph cells in .sigil-art are about 0.55 as wide as they are tall
      const rowsN = Math.round(cols * (img.naturalHeight / img.naturalWidth) * 0.55);
      const grid = new Map(sampleLogo(img, cols, rowsN).map((c) => [c.j * cols + c.i, c]));
      for (let j = 0; j < rowsN; j++) {
        let run = '';
        let runCls = null;
        const flush = () => {
          if (run) pre.append(runCls ? el('span', runCls, run) : run);
          run = '';
        };
        for (let i = 0; i < cols; i++) {
          const c = grid.get(j * cols + i);
          let cls = null;
          let ch = ' ';
          if (c) {
            ch = HEXC[hashCell(i, j) & 15];
            cls = c.kind === 'eye' ? 'sg-eye' : c.kind === 'horn' ? 'sg-horn' : 'sg-f' + (1 + Math.round(c.level * 2));
            if (c.cov < 0.5) cls += ' sg-edge';
          }
          if (cls !== runCls) { flush(); runCls = cls; }
          run += ch;
        }
        flush();
        pre.append('\n');
      }
    }).catch(() => { pre.remove(); });
  }

  const STACK = [
    ['offense', ['kali-linux', 'metasploit', 'nmap', 'burp-suite', 'owasp-zap', 'nessus', 'wireshark', 'postman', 'swagger', 'putty']],
    ['defense', ['waf', 'qradar', 'graylog', 'darktrace', 'trend-micro', 'zscaler', 'threataware', 'crowdstrike-falcon', 'splunk', 'misp', 'snort', 'qualys', 'tenable', 'solarwinds', 'sonarqube']],
    ['cloud', ['aws', 'azure', 'cloudflare', 'docker', 'terraform', 'ansible']],
    ['systems', ['active-directory', 'windows', 'ubuntu', 'debian', 'centos', 'red-hat', 'raspberry-pi', 'cisco', 'apache', 'vpn']],
    ['code', ['python', 'bash', 'powershell', 'javascript', 'jquery', 'django', 'graphql']],
    ['data', ['mysql', 'mssql', 'mongodb', 'oracle', 'elasticsearch']],
    ['workflow', ['git', 'github', 'gitlab', 'jira', 'confluence', 'sanity']],
  ];
  const STACK_COUNT = STACK.reduce((n, [, tools]) => n + tools.length, 0);

  // whole years since a start month (month is 0-based)
  const NOW = new Date();
  const yearsSince = (y, m) => NOW.getFullYear() - y - (NOW.getMonth() < m ? 1 : 0);
  const YEARS = yearsSince(2020, 11);     // offensive security, since Dec 2020
  const SEC_YEARS = yearsSince(2018, 0);  // security, since Jan 2018
  const IT_YEARS = yearsSince(2016, 0);   // IT, since Jan 2016

  // Skill matrix. level: 1 learning, 2 working, 3 solid, 4 advanced, 5 expert.
  // work / cert / code / teach: where the skill has been put to use.
  const SKILL_MATRIX = [
    ['web application pentesting', 5, 1, 1, 1, 1],
    ['network & infrastructure pentesting', 5, 1, 1, 1, 1],
    ['application security (owasp)', 4, 1, 1, 1, 0],
    ['api security testing', 4, 1, 1, 0, 0],
    ['phishing & social engineering', 4, 1, 0, 1, 1],
    ['osint & reconnaissance', 4, 1, 1, 1, 0],
    ['network & system administration', 4, 1, 0, 1, 1],
    ['cloud security (aws, azure)', 4, 1, 0, 1, 0],
    ['vulnerability management', 4, 1, 0, 1, 0],
    ['security architecture & policy', 4, 1, 0, 0, 0],
    ['scripting & automation', 4, 0, 1, 1, 1],
    ['incident response & forensics', 3, 1, 1, 1, 0],
    ['siem, edr & threat detection', 4, 1, 0, 0, 0],
    ['identity, access & zero trust', 3, 1, 0, 0, 0],
    ['compliance (iso 27001, pci dss, soc 2)', 3, 1, 0, 0, 1],
    ['ai & llm security', 3, 0, 0, 1, 0],
    ['mentoring & security training', 5, 1, 0, 0, 1],
  ];

  const EXPERIENCE = [
    {
      when: 'dec 2023 – now',
      role: 'IT Security Engineer',
      org: 'cadooz GmbH, remote',
      points: [
        'Web application and infrastructure penetration tests.',
        'WAF and server security.',
        'Vulnerability management and code scanning with Qualys and SonarQube.',
        'Monitoring and detection with QRadar, Graylog and Darktrace.',
        'Endpoint, web and asset security with Trend Micro, Zscaler and ThreatAware.',
      ],
    },
    {
      when: 'dec 2022 – now',
      role: 'Mentor',
      org: 'volunteer',
      points: [
        'Teaching people interested in hacking and cyber security from scratch.',
        'Program: networking, Linux and Windows administration, DevOps fundamentals, Python, a hands-on hacking module, data protection and compliance.',
      ],
      more: '<<mentoring|the program and how to apply>>',
    },
    {
      when: 'oct 2021 – apr 2023',
      role: 'Penetration Tester, offense and defense',
      org: 'ExamRoom.AI, Belgrade',
      points: [
        'Full pentests of web applications and network infrastructure.',
        'Code analysis and cloud security on AWS; worked with DevOps on GitLab and AWS.',
        'Monthly phishing campaigns, social engineering and security training for employees.',
        'Security architecture and policies; reports that guided developers to good code practice.',
        'Configured and monitored firewalls, AWS and VPN; vulnerability management with Qualys and Tenable.',
        'Mentored junior penetration testers.',
      ],
    },
    {
      when: 'dec 2020 – oct 2021',
      role: 'Ethical Hacker, red team',
      org: 'Zoneman d.o.o., Belgrade',
      points: [
        'Recon, user enumeration, database brute-forcing, internal and external network scanning.',
        'Network sniffing and packet analysis, with exploitation on request.',
        'Phishing campaigns, confidentiality agreements and client reports.',
        'Daily research on NIST, CVSS scoring, OWASP and the OWASP API Top 10.',
      ],
    },
    {
      when: 'jan 2018 – dec 2020',
      role: 'Cyber Security Analyst',
      org: 'JustTechServices d.o.o., Belgrade',
      points: [],
    },
    {
      when: 'feb 2017 – jan 2018',
      role: 'System Network Administrator',
      org: 'JustTechServices d.o.o., Belgrade',
      points: [],
    },
    {
      when: 'jan 2016 – feb 2017',
      role: 'Help Desk Specialist',
      org: 'ProVoda d.o.o., Belgrade',
      points: [],
    },
  ];

  const INTERVIEWS = [
    ['Pentest-Tools.com: Offensive security pros share how ChatGPT impacts their work',
      'https://pentest-tools.com/blog/offensive-security-pros-chatgpt-impact-work'],
  ];

  const CERTS = [
    'Linux Foundation: Developing Secure Software (LFD121)',
    'CompTIA PenTest+ (TryHackMe)',
    'EC-Council CodeRed: EHE, DFE, NDE, OSINT T2',
    'API University: API Penetration Testing',
    'HackerRank: Problem Solving (Advanced)',
  ];

  const ASSESSMENTS = 'web application, network, database, physical and APT assessments; ISO 27001, PCI DSS, HIPAA, SOC 1 and SOC 2 audits; blockchain; code analysis; security architecture and policies';

  const PROJECTS = [
    {
      name: 'coldlight-framework',
      repo: 'ColdLight_Framework',
      meta: 'python, 2026',
      pinned: true,
      what: 'Security assessment framework that finds the problem, proves it looked, and says plainly what it did not check.',
      detail: 'Checks dependencies and SBOMs against OSV.dev and CISA KEV, scans code and git history for leaked secrets, audits email spoofability and web posture, runs authorized awareness campaigns and prompt-injection probes, and signs its results. Stdlib-only, exports SARIF for GitHub code scanning.',
    },
    {
      name: 'jwtear',
      repo: 'JWTear',
      meta: 'python, 2026',
      what: 'JWT attack toolkit: decodes, cracks weak HMAC secrets, forges tokens, and tests endpoints for alg none, RS256-to-HS256 key confusion, kid injection and unenforced expiry.',
    },
    {
      name: 'authzprobe',
      repo: 'AuthzProbe',
      meta: 'python, 2026',
      what: 'Finds BOLA/IDOR, missing authentication, admin functions open to normal users and mass assignment in REST APIs, from their OpenAPI spec and two user accounts.',
    },
    {
      name: 'subsnipe',
      repo: 'SubSnipe',
      meta: 'python, 2026',
      what: 'Subdomain takeover hunter: certificate transparency discovery, DNS-over-HTTPS resolution, wildcard filtering and fingerprints for 27 services.',
    },
    {
      name: 'scanme',
      repo: 'ScanMe',
      meta: 'python',
      what: 'Port scanner with SYN and connect scans, decoys, IP fragmentation, randomized port order, banner grabbing and multithreading.',
    },
    {
      name: 'xsscanner',
      repo: 'XsScanner',
      meta: 'python',
      what: 'Reflected XSS scanner: crawls a site, submits payloads to every form field and URL parameter, and confirms which ones would execute.',
    },
    {
      name: 'winprivaudit',
      repo: 'WinPrivAudit',
      meta: 'powershell, 2026',
      what: 'Read-only audit of a Windows host for privilege escalation paths: token privileges, unquoted and writable services, AlwaysInstallElevated, stored passwords and writable tasks.',
    },
    {
      name: 'autoserver',
      repo: 'autoserver',
      meta: 'terraform, ansible',
      what: 'Hardened AWS provisioning: KMS-encrypted S3 and EBS, GuardDuty, AWS Config rules and SSM patching, with web and database servers configured by Ansible.',
    },
    {
      name: 'auto-shoot',
      repo: 'Auto-Shoot',
      meta: 'powershell, bash',
      what: 'Troubleshooting toolkit for sysadmins and helpdesk on Windows and Linux: logs, services, network, packet capture, repairs and audit reports.',
    },
    {
      name: 'email-scrapper',
      repo: 'Email-Scrapper',
      meta: 'python',
      what: 'OSINT crawler that maps the email addresses a site exposes, including mailto links and Cloudflare-protected addresses.',
    },
  ];

  const PLAYBOOK = [
    ['scope', 'Agree on what is in bounds, what is not, and who to call if something breaks.'],
    ['recon', 'Map the attack surface the way an attacker would: domains, hosts, people, leaks.'],
    ['scan', 'Find exposed services and known vulnerabilities, then throw out the noise.'],
    ['exploit', 'Prove impact with controlled exploitation instead of theoretical scores.'],
    ['escalate', 'See how far one foothold goes: lateral movement, privileges, data.'],
    ['report', 'Findings ranked by real risk, written for engineers and for management.'],
    ['retest', 'Check that the fixes actually hold.'],
  ];

  const FINDINGS = [
    ['crit', 'Default credentials on an admin panel',
      'admin:admin still opens the device nobody remembers installing.'],
    ['crit', 'Remote access open to the internet',
      'RDP or a remote support tool, reachable from anywhere, with no MFA.'],
    ['high', 'VPN appliance three patches behind',
      'The edge device is the front door, and attackers check it first.'],
    ['high', 'One local admin password on every machine',
      'One compromised laptop becomes the whole network.'],
    ['med', '.git folder exposed on the web server',
      'Source code, config files and secrets, one download away.'],
    ['med', 'Backups on the same network as everything else',
      'Ransomware encrypts them along with the rest.'],
  ];

  const SOS_STEPS = [
    'Disconnect affected machines from the network. Do not power them off: memory holds evidence.',
    'Do not wipe or reinstall yet. That destroys the trail showing how they got in.',
    'Change passwords from a clean device, starting with email and admin accounts.',
    'Write down what you saw and when: messages, file names, ransom notes, screenshots.',
    'Get help from someone who does incident response.',
  ];

  // how mentoring runs, as two mentees described it in their letters
  const MENTORING_HOW = [
    'I start with where you are: what you already know, and how you think through real-life scenarios.',
    'Basics first. Hardware and software come before hacking.',
    'Then I build a curriculum around your goals, interests, learning style and pace, split into milestones.',
    'We meet regularly, often for a few hours: a recap of the last session, then new material, mixing theory with practical exercises and quizzes.',
    'You rarely get a straight answer. You work it out yourself, and that is the point.',
  ];

  // Excerpts from reference letters, word for word. Contact details stay off the site.
  const RECOMMENDATIONS = [
    {
      who: 'Marko Jankovic',
      role: 'HR Manager, ExamRoom.AI',
      note: 'reference letter',
      quote: [
        'Vuk is an extraordinary expert able to give you a solution you never thought of!',
        'He can communicate the smallest technical details to engineers and the big picture to business leads.',
        'He definitely leads by example.',
      ],
    },
    {
      who: 'Tamara Zarić',
      role: 'mentee since november 2022, Senior Application Specialist at Gorgias',
      note: 'letter of recommendation, august 2023',
      quote: [
        'It’s OK not to know some things, but in most cases you won’t just get a straight answer. He will make you get to it yourself, and without fail, you will.',
        'Working with Vuk, there is no doubt that you would be working alongside someone incredibly knowledgeable, driven, and meticulous.',
      ],
    },
    {
      who: 'Aleksa Petrović',
      role: 'mentee, NCR Corporation',
      note: 'reference letter, august 2023',
      quote: [
        'Vuk’s approach as mentor is phenomenal.',
        'I find Vuk’s teaching very beneficial to me as I am confident that with each new week my skills are exponentially increasing, and confidence and interest are growing bigger.',
      ],
    },
  ];

  // the mentoring program, in the order the CV lists it
  const MENTORING = [
    'networking',
    'linux and windows administration',
    'devops fundamentals',
    'python programming',
    'hands-on hacking and cyber security',
    'data protection and compliance',
  ];

  // virtual files -> the command they show
  const FILES = [
    ['about.txt', 'about'],
    ['experience.log', 'experience'],
    ['skills.matrix', 'skills'],
    ['projects/', 'projects'],
    ['stack.lst', 'stack'],
    ['playbook.md', 'playbook'],
    ['mentoring.md', 'mentoring'],
    ['recommendations.txt', 'recommendations'],
    ['findings.log', 'findings'],
    ['news.feed', 'news'],
    ['videos.lst', 'videos'],
    ['contact.vcf', 'contact'],
    ['scope.sh', 'scope'],
    ['sos.sh', 'sos'],
  ];
  const FILE_MAP = {
    'about.txt': 'about', about: 'about',
    'experience.log': 'experience', experience: 'experience',
    'skills.matrix': 'skills', skills: 'skills',
    projects: 'projects',
    'news.feed': 'news', news: 'news',
    'videos.lst': 'videos', videos: 'videos',
    '.well-known/security.txt': 'security', 'security.txt': 'security',
    'stack.lst': 'stack', stack: 'stack',
    'playbook.md': 'playbook', playbook: 'playbook',
    'mentoring.md': 'mentoring', mentoring: 'mentoring',
    'recommendations.txt': 'recommendations', recommendations: 'recommendations',
    'findings.log': 'findings', findings: 'findings',
    'contact.vcf': 'contact', contact: 'contact',
    'sos.sh': 'sos',
    'scope.sh': 'scope',
    '.vault': 'vault',
    '.vault/encryption.txt': 'locked',
    'encryption.txt': 'locked',
  };
  const normPath = (p) => p.replace(/^(\.\/|~\/)+/, '').replace(/\/+$/, '').toLowerCase();

  /* ================================================================
     commands
  ================================================================ */

  const COMMANDS = {};
  const def = (name, desc, fn) => { COMMANDS[name] = { desc, fn }; };

  const ALIASES = {
    neofetch: 'whoami', whois: 'about', '?': 'help', cls: 'clear',
    './sos.sh': 'sos',
    vi: 'vim', nano: 'vim', emacs: 'vim',
    logout: 'exit', quit: 'exit',
    hi: 'hello', hey: 'hello', zdravo: 'hello', cao: 'hello',
    dir: 'ls', ll: 'ls', la: 'ls',
    'red-pill': 'redpill', 'blue-pill': 'bluepill',
    cv: 'experience', resume: 'experience', work: 'experience', xp: 'experience',
    project: 'projects', repos: 'projects', matrix: 'skills', wire: 'news', feed: 'news',
    mail: 'contact', email: 'contact',
    video: 'videos', yt: 'videos', 'security.txt': 'security',
    hire: 'scope', quote: 'scope', pentest: 'scope', request: 'scope', './scope.sh': 'scope',
    mentor: 'mentoring', mentorship: 'mentoring', mentee: 'mentoring', learn: 'mentoring',
    academy: 'mentoring', 'ouc-academy': 'mentoring',
    references: 'recommendations', refs: 'recommendations', testimonials: 'recommendations',
    reviews: 'recommendations', recs: 'recommendations', letters: 'recommendations',
  };

  const WINDOWS = ['whoami', 'about', 'experience', 'skills', 'projects', 'news', 'findings', 'contact'];
  // commands a link can open directly, as offsecvukmarkovic.com/#name
  const DEEP_LINKS = WINDOWS.concat('sos', 'scope', 'mentoring', 'recommendations');

  def('help', 'list commands', () => {
    line('{{m:Click a command or type it.}}');
    gap();
    const box = group('rows key-narrow');
    Object.entries(COMMANDS)
      .filter(([, c]) => c.desc)
      .forEach(([name, c]) => row('<<' + name + '>>', c.desc, box));
    gap();
    line('{{f:# tab completes, ↑ ↓ walks history, ctrl+l clears. A few commands are not on this list.}}');
  });

  def('whoami', 'the short version', () => {
    const wrap = group('fetch');
    const art = el('pre', 'art sigil-art');
    art.setAttribute('aria-hidden', 'true');
    sigilArt(art);
    const info = el('div', 'fetch-info');
    wrap.append(art, info);
    line('{{u:vuk}}{{at:@}}{{h:unicorn}}', '', info);
    line('{{f:───────────}}', '', info);
    const rows = el('div', 'key-narrow');
    info.append(rows);
    row('name', 'Vuk Marković', rows);
    row('crew', 'Offensive Unicorn Crew', rows);
    row('role', 'application security engineer, penetration tester, redops, content creator', rows);
    row('now', 'IT Security Engineer at cadooz GmbH', rows);
    row('focus', 'web, network and api pentesting, appsec, social engineering, cloud security', rows);
    row('base', 'Belgrade, Serbia', rows);
    row('uptime', IT_YEARS + 'y in IT, ' + SEC_YEARS + 'y in security, ' + YEARS + 'y offensive. see <<experience>>', rows);
    row('motto', 'hack to secure', rows);
    row('stack', STACK_COUNT + ' packages, see <<stack>>', rows);
    row('theme', document.body.dataset.theme + ', switch with <<theme>>', rows);
    const sw = el('div', 'swatches');
    ['--rule-hi', '--faint', '--muted', '--violet', '--violet-hot', '--crimson', '--crimson-deep']
      .forEach((v) => { const s = el('span'); s.style.background = 'var(' + v + ')'; sw.append(s); });
    sw.setAttribute('aria-hidden', 'true');
    info.append(sw);
  });

  def('about', 'background and approach', () => {
    line('{{head:ABOUT(1)}}                {{f:offensive unicorn crew manual}}');
    gap();
    line('{{head:NAME}}');
    line('vuk markovic, application security engineer and penetration tester', 'indent');
    gap();
    line('{{head:SYNOPSIS}}');
    line('hack {{k:--to}} secure [{{k:--red}}] [{{k:--blue}}]', 'indent');
    gap();
    line('{{head:DESCRIPTION}}');
    line('I break into web applications, networks and infrastructure for a living, so attackers don\'t get there first. Right now I\'m an IT security engineer at cadooz GmbH. I run web application and infrastructure penetration tests there, and I look after the defenses those tests are aimed at: the WAF and servers, vulnerability and code scanning with Qualys and SonarQube, detection with QRadar, Graylog and Darktrace, and endpoint and web security with Trend Micro, Zscaler and ThreatAware.', 'indent para');
    line('I came up through the infrastructure. I started on a help desk in 2016, moved into system and network administration, and spent 2018 to 2020 as a cyber security analyst. Knowing how networks are built and run is still the foundation of how I attack them.', 'indent para');
    line('Since 2020 my work has been offensive. As an ethical hacker on the red team at Zoneman, I handled recon, user enumeration, network scanning, sniffing and phishing campaigns, and wrote client reports. As a penetration tester at ExamRoom.AI, I tested web applications, network infrastructure and AWS, ran monthly phishing and social engineering exercises, wrote security architecture and policy, and mentored junior testers.', 'indent para');
    line('Outside work I mentor people learning security from scratch, build open source tooling like the ColdLight assessment framework, and publish as Offensive Unicorn Crew. The aim stays the same: hack to secure.', 'indent para');
    gap();
    line('{{head:OPTIONS}}');
    const opts = el('div', 'indent');
    output.append(opts);
    row('--red', 'web application, api and infrastructure pentesting, social engineering, osint', opts).classList.add('key-narrow');
    row('--blue', 'waf, siem and edr, vulnerability management, security policy, awareness training', opts).classList.add('key-narrow');
    gap();
    line('{{head:SEE ALSO}}');
    line('<<experience|experience(1)>>  <<skills|skills(1)>>  <<projects|projects(1)>>  <<contact|contact(1)>>', 'indent');
  });

  def('experience', 'roles, certifications and training', () => {
    line('{{m:IT since 2016, security since 2018, offensive security since 2020.}}');
    gap();
    EXPERIENCE.forEach((job) => {
      const box = group('xp');
      box.append(el('span', 'when', job.when));
      const body = el('div');
      box.append(body);
      line('{{b:' + job.role + '}}  {{m:' + job.org + '}}', '', body);
      job.points.forEach((p) => plain('- ' + p, 'pt', body));
      if (job.more) line('- ' + job.more, 'pt', body);
    });

    const edu = group('xp');
    edu.append(el('span', 'when', 'education'));
    const eduBody = el('div');
    edu.append(eduBody);
    line('{{b:Singidunum University}}  {{m:Software and Data Engineering}}', '', eduBody);

    const certs = group('xp');
    certs.append(el('span', 'when', 'certifications'));
    const certBody = el('div');
    certs.append(certBody);
    CERTS.forEach((c) => plain('- ' + c, 'pt', certBody));

    const proj = group('xp');
    proj.append(el('span', 'when', 'assessments'));
    const projBody = el('div');
    proj.append(projBody);
    plain(ASSESSMENTS + '.', 'pt m', projBody);

    const train = group('xp');
    train.append(el('span', 'when', 'training'));
    const trainBody = el('div');
    train.append(trainBody);
    plain('TryHackMe, TCM Security, Burp Suite Academy, Splunk, GNS3, the Intigriti bug bounty program, and home labs every day.', 'pt m', trainBody);

    const talks = group('xp');
    talks.append(el('span', 'when', 'interviews'));
    const talksBody = el('div');
    talks.append(talksBody);
    INTERVIEWS.forEach(([label, url]) => line('[[' + url + '|' + label + ']]', 'pt', talksBody));

    const refs = group('xp');
    refs.append(el('span', 'when', 'references'));
    const refsBody = el('div');
    refs.append(refsBody);
    line('Marko Jankovic, HR Manager at ExamRoom.AI, and two mentees.  <<recommendations|read them>>', 'pt', refsBody);

    gap();
    line('{{f:# what that adds up to:}} <<skills>>  {{f:what i build:}} <<projects>>');
  });

  def('skills', 'skill matrix', () => {
    line('{{m:Level from 1 to 5, and where each skill has been put to work.}}');
    gap();
    const mx = group('mx');
    const head = el('div', 'mx-row mx-head');
    ['', 'level', 'work', 'cert', 'code', 'teach'].forEach((h, i) => head.append(el('span', i === 0 ? 'mx-name' : '', h)));
    mx.append(head);
    SKILL_MATRIX.forEach(([name, level, ...where]) => {
      const r = el('div', 'mx-row');
      const lvl = el('span', 'mx-lvl', '█'.repeat(level));
      lvl.append(el('span', 'off', '░'.repeat(5 - level)));
      lvl.setAttribute('aria-label', 'level ' + level + ' of 5');
      r.append(el('span', 'mx-name', name), lvl);
      where.forEach((w, i) => {
        const cell = el('span', w ? 'mx-yes' : 'mx-no', w ? '●' : '·');
        cell.setAttribute('aria-label', ['work', 'certification', 'public code', 'teaching'][i] + (w ? ': yes' : ': no'));
        r.append(cell);
      });
      mx.append(r);
    });
    gap();
    line('{{f:levels: 1 learning, 2 working, 3 solid, 4 advanced, 5 expert}}');
    line('{{f:● work = paid engagements, cert = certified, code = public repos, teach =}} <<mentoring|mentoring program>>');
    line('{{f:# tools behind it:}} <<stack>>');
  });

  def('projects', 'things i have built', () => {
    PROJECTS.forEach((p) => {
      const box = group('proj');
      const url = LINKS.github + '/' + p.repo;
      line('{{pname:' + p.name + '}}  {{m:' + p.meta + '}}' + (p.pinned ? '  {{k:pinned}}' : ''), '', box);
      const body = el('div', 'proj-body');
      box.append(body);
      plain(p.what, '', body);
      if (p.detail) plain(p.detail, 'm', body);
      line('[[' + url + '|github.com/Wh1teHatUn1c0rn/' + p.repo + ']]', '', body);
    });
    gap();
    line('{{f:# everything else lives on}} [[' + LINKS.github + '|github]]');
  });

  def('stack', 'tools i work with', () => {
    line('{{m:' + STACK_COUNT + ' packages installed}}');
    gap();
    const box = group('rows key-wide');
    STACK.forEach(([grp, tools]) => {
      row(grp, tools.map((t) => '{{tool:' + t + '}}').join('  '), box);
    });
  });

  def('playbook', 'how a pentest runs, start to finish', () => {
    line('{{m:Every engagement follows the same seven steps.}}');
    gap();
    const box = group('rows key-wide');
    PLAYBOOK.forEach(([step, text], i) => {
      row('{{f:' + String(i + 1).padStart(2, '0') + '}}  ' + step, text, box);
    });
    gap();
    line('{{f:# ready for step 01?}} <<scope>>');
  });

  def('findings', 'six findings that keep showing up', () => {
    line('{{m:Six findings that show up in pentest after pentest. Recognize one?}}');
    gap();
    const box = group('rows-loose key-narrow');
    FINDINGS.forEach(([sev, title, text]) => {
      row('{{sev-' + sev + ':' + sev + '}}', '{{b:' + title + '}}\n{{m:' + text + '}}', box);
    });
    gap();
    line('{{f:# if one of these is yours, that is where we start:}} <<scope>>');
  });

  def('contact', 'where to reach me', () => {
    const box = group('rows key-narrow');
    row('linkedin', '[[' + LINKS.linkedin + '|linkedin.com/in/vuk-markovic]]', box);
    const mail = row('email', '', box);
    const a = el('a', null, LINKS.email);
    a.href = 'mailto:' + LINKS.email;
    mail.lastChild.append(a);
    gap();
    line('{{f:# fastest route:}} <<scope>> {{f:asks what you need tested and drafts the email for you.}}');
  });

  def('scope', 'request a pentest: a few questions, then an email draft', () => {
    if (wizard) endScope('');
    startScope();
  });

  def('mentoring', 'learn security from scratch: the mentoring program', () => {
    line('{{b:Mentoring}}  {{m:since december 2022}}');
    line('For anyone who wants to get into hacking and cyber security, starting from scratch. No experience needed.');
    gap();
    line('{{k:how it works}}');
    const how = group('');
    MENTORING_HOW.forEach((t) => plain('- ' + t, 'hang', how));
    gap();
    line('{{k:what it covers}}');
    MENTORING.forEach((m, i) => line('{{f:' + String(i + 1).padStart(2, '0') + '}}  ' + m));
    gap();
    line('{{k:how to apply}}');
    line('Send a short email: who you are, what you already know, what you want to learn, and how many hours a week you can give.');
    gap();
    const draft = [
      'Hi Vuk,',
      '',
      'I would like to join your mentoring program.',
      '',
      'About me:',
      'What I already know:',
      'What I want to learn:',
      'Hours I can give each week:',
      '',
      'Sent from the mentoring command on offsecvukmarkovic.com',
    ].join('\r\n');
    const mail = el('a', 'wz-send', 'open application draft');
    mail.href = 'mailto:' + LINKS.email + '?subject=' + encodeURIComponent('Mentoring application') + '&body=' + encodeURIComponent(draft);
    const actions = el('div', 'wz-actions');
    actions.append(mail, el('span', 'm', LINKS.email));
    output.append(actions);
    gap();
    line('{{k:ouc academy}}  {{m:coming soon...}}');
    gap();
    line('{{f:# what two mentees wrote about it:}} <<recommendations>>');
    line('{{f:# how I got here, from help desk to red team:}} <<experience>>');
  });

  def('recommendations', 'what colleagues and mentees say', () => {
    line('{{m:Excerpts from reference letters, quoted word for word.}}');
    RECOMMENDATIONS.forEach((r) => {
      gap();
      const box = group('rec');
      line('{{b:' + r.who + '}}  {{m:' + r.role + '}}', '', box);
      box.append(el('div', 'rec-q', '“' + r.quote.join(' … ') + '”'));
      line('{{f:' + r.note + '}}', '', box);
    });
    gap();
    line('{{f:# learn with me:}} <<mentoring>>  {{f:work with me:}} <<scope>>');
  });

  def('news', 'live cyber attack headlines from around the world', (args) => {
    const filter = args.filter((a) => !a.startsWith('-')).join(' ').toLowerCase();
    const holder = group('');
    const anchor = holder.previousElementSibling;
    line('{{m:pulling the wire...}}', '', holder);
    loadNews(args.includes('--refresh'))
      .then((n) => {
        holder.replaceChildren();
        renderNewsList(n, filter, holder);
        renderWire(n);
        settle(anchor);
      })
      .catch(() => {
        holder.replaceChildren();
        line('{{err:news: no feed answered.}} {{m:Check the connection, then run}} <<news --refresh|news --refresh>>', '', holder);
      });
  });

  def('videos', 'latest videos from the youtube channel', () => {
    const holder = group('');
    const anchor = holder.previousElementSibling;
    line('{{m:asking youtube...}}', '', holder);
    loadVideos()
      .then((list) => {
        holder.replaceChildren();
        line('{{k:Offensive Unicorn Crew}}  {{m:' + list.length + ' latest videos}}', '', holder);
        gap(holder);
        list.forEach((v) => {
          const r = el('div', 'video-row');
          r.append(el('span', 'ago', videoDate(v.t)), newsLink(v));
          holder.append(r);
        });
        gap(holder);
        line('{{f:# subscribe for more:}} [[' + LINKS.youtube + '|youtube.com/@OffensiveUnicornCrew]]', '', holder);
        settle(anchor);
      })
      .catch(() => {
        holder.replaceChildren();
        line('{{err:videos: youtube did not answer.}} {{m:The channel is at}} [[' + LINKS.youtube + '|youtube.com/@OffensiveUnicornCrew]]', '', holder);
      });
  });

  def('security', '', () => {
    line('{{m:# /.well-known/security.txt}}');
    line('Contact: [[' + LINKS.linkedin + '|' + LINKS.linkedin + ']]');
    plain('Contact: mailto:' + LINKS.email);
    plain('Preferred-Languages: en, sr');
    gap();
    line('{{f:# found something on this site? Tell me first. I will fix it and credit you.}}');
  });

  def('sos', 'hacked right now? start here', () => {
    line('{{err:Hacked right now?}} Do these five things first, in this order.');
    gap();
    const box = group('rows-loose key-narrow');
    SOS_STEPS.forEach((s, i) => {
      const extra = i === SOS_STEPS.length - 1 ? ' <<contact>>' : '';
      row('{{f:' + (i + 1) + '}}', s + extra, box);
    });
    gap();
    line('{{f:# for companies that have been hacked, and the ones yet to be.}}');
  });

  def('ls', 'list files', (args, name) => {
    const showAll = name === 'la' || args.some((a) => /^-\w*a/.test(a));
    const target = args.find((a) => !a.startsWith('-'));
    if (target) {
      const p = normPath(target);
      if (p === '.vault') { line('{{err:encryption.txt}}  {{f:(locked, try}} <<decrypt>>{{f:)}}'); return; }
      if (p === 'projects') { COMMANDS.projects.fn([]); return; }
      if (p === '' || p === '.' || p === '~') { /* fall through to listing */ }
      else { plain('ls: cannot access \'' + target + '\': No such file or directory', 'err'); return; }
    }
    const names = FILES.map(([f, c]) => {
      const label = f.endsWith('.sh') ? f + '*' : f;
      return '<<' + (f.endsWith('/') ? 'ls ' + f : 'cat ' + f) + '|' + label + '>>';
    });
    if (showAll) names.unshift('{{f:.}}', '{{f:..}}', '<<ls .vault/|.vault/>>');
    line(names.join('   '));
  });

  def('cat', 'read a file', (args) => {
    if (!args.length) { line('cat: which file? Try <<ls>>.'); return; }
    const p = normPath(args[0]);
    const target = FILE_MAP[p];
    if (!target) { plain('cat: ' + args[0] + ': No such file or directory', 'err'); return; }
    if (target === 'projects') { plain('cat: projects: Is a directory', 'err'); line('{{m:try}} <<ls projects/>>'); return; }
    if (target === 'vault') { plain('cat: .vault: Is a directory', 'err'); return; }
    if (target === 'locked') {
      line('{{err:cat: .vault/encryption.txt: file is encrypted}}');
      line('{{m:try}} <<decrypt>>');
      return;
    }
    COMMANDS[target].fn([]);
  });

  def('theme', 'switch between violet and crimson', (args) => {
    const want = (args[0] || '').toLowerCase();
    if (want === 'violet' || want === 'crimson') {
      setTheme(want);
      line('{{ok:theme set to ' + want + '}}');
      return;
    }
    if (want) plain('theme: unknown theme "' + args[0] + '"', 'err');
    line('current theme: {{b:' + document.body.dataset.theme + '}}   options: <<theme violet|violet>>  <<theme crimson|crimson>>');
  });

  def('clear', 'clear the screen', () => {
    output.replaceChildren();
  });

  // -------- not listed in help --------

  def('history', '', () => {
    const box = group('rows key-narrow');
    history.forEach((h, i) => row('{{f:' + String(i + 1).padStart(3, ' ') + '}}', '', box).lastChild.append(h));
  });

  def('date', '', () => plain(new Date().toString()));
  def('pwd', '', () => plain('/home/vuk'));
  def('echo', '', (args) => plain(args.join(' ')));

  def('cd', '', (args) => {
    const p = normPath(args[0] || '');
    if (!p || p === '~' || p === '.') return;
    if (p === '..' || p === '/') { line('{{m:You are already home.}}'); return; }
    if (p === 'projects') { COMMANDS.projects.fn([]); return; }
    if (p === '.vault') { line('{{err:cd: .vault: permission denied}}  {{m:try}} <<decrypt>>'); return; }
    plain('cd: no such file or directory: ' + args[0], 'err');
  });

  def('man', '', (args) => {
    const n = (args[0] || '').toLowerCase();
    if (!n) { line('What manual page do you want? Try <<man about>>.'); return; }
    const c = COMMANDS[n] || COMMANDS[ALIASES[n]];
    if (c) { c.fn([], n); return; }
    plain('No manual entry for ' + args[0], 'err');
  });

  def('sudo', '', () => {
    line('{{err:vuk is not in the sudoers file. This incident will be reported.}}');
    line('{{f:(to me. I am also the blue team.)}}');
  });

  def('rm', '', (args) => {
    if (args.some((a) => /^-\w*r/.test(a))) {
      line('{{err:rm: permission denied}}');
      line('{{m:Fair play though. It is the first thing I would try too.}}');
    } else {
      line('{{m:Nothing here worth deleting.}}');
    }
  });

  def('exit', '', () => line('{{m:There is no way out, only further in. Try}} <<contact>>.'));

  def('hello', '', () => line('Hi. Type <<help>> to look around, or <<contact>> to say hi properly.'));

  def('vim', '', () => line('{{m:Opened read-only. This is a portfolio, not a server. Type}} <<clear>> {{m:to escape.}}'));

  def('nmap', '', () => {
    plain('Starting Nmap ( https://nmap.org )', 'm');
    plain('Nmap scan report for you');
    plain('PORT      STATE  SERVICE', 'f');
    line('443/tcp   {{ok:open}}   curiosity');
    line('1337/tcp  {{ok:open}}   unicorn');
    gap();
    line('{{m:1 host up. You are the only target here.}}');
  });

  def('hack', '', () => line('{{m:Authorized targets only. Bring a signed scope and}} <<contact>>.'));

  def('ssh', '', () => line('{{err:ssh: connection refused.}} {{m:Access is by invitation:}} <<contact>>'));

  def('ping', '', () => {
    for (let i = 1; i <= 3; i++) plain('64 bytes from unicorn: icmp_seq=' + i + ' ttl=64 time=0.' + (30 + i * 7) + ' ms', 'm');
    line('{{ok:pong. I am here.}}');
  });

  def('linkedin', '', () => { line('{{m:opening}} [[' + LINKS.linkedin + '|linkedin]]'); openLink(LINKS.linkedin); });
  def('youtube', '', () => { line('{{m:opening}} [[' + LINKS.youtube + '|youtube]]'); openLink(LINKS.youtube); });
  def('github', '', () => { line('{{m:opening}} [[' + LINKS.github + '|github]]'); openLink(LINKS.github); });

  def('blog', '', () => line('{{m:The old blog is retired. What I build now lives in}} <<projects>>.'));

  def('banner', '', () => banner());

  def('vault', '', () => COMMANDS.ls.fn(['.vault']));

  def('redpill', '', () => {
    setTheme('crimson');
    line('{{err:You take the red pill.}} Welcome to the real world.');
    line('{{m:Start with what attackers find first:}} <<findings>>');
  });

  def('bluepill', '', () => {
    setTheme('violet');
    line('{{k:You take the blue pill.}} The story ends. You wake up and believe whatever you want to believe.');
    if (!reduceMotion) {
      setTimeout(() => { output.replaceChildren(); banner(); settle(null); }, 2600);
    }
  });

  def('decrypt', '', () => {
    const target = 'stay offensive for better security';
    const hex = Array.from(target, (c) => c.charCodeAt(0).toString(16).padStart(2, '0')).join(' ');
    line('{{m:reading .vault/encryption.txt}}');
    plain(hex, 'f');
    const d = el('div', 'line');
    const s = el('span', 'hot');
    d.append(el('span', 'm', 'plaintext: '), s);
    output.append(d);

    const done = () => {
      line('{{m:The original lock lives here:}} [[' + LINKS.vault + '|encryption]]');
      scrollToEnd();
    };
    if (reduceMotion) { s.textContent = target; done(); return; }

    const glyphs = '0123456789abcdef#$%&*+=/<>';
    const total = 34;
    let frame = 0;
    const id = setInterval(() => {
      frame += 1;
      const reveal = Math.floor((target.length * frame) / total);
      let out = '';
      for (let i = 0; i < target.length; i++) {
        out += i < reveal || target[i] === ' ' ? target[i] : glyphs[(Math.random() * glyphs.length) | 0];
      }
      s.textContent = out;
      horizon.kick(0.15);
      if (frame >= total) { clearInterval(id); done(); }
    }, 35);
  });

  /* ================================================================
     scope: a short interview that drafts a pentest request email.
     Answers stay in the page; nothing is sent until the visitor
     sends the email from their own mail app.
  ================================================================ */

  const SCOPE_Q = [
    {
      key: 'tests', label: 'tests', type: 'multi', required: true,
      q: 'What should be tested? Pick one or more.',
      hint: 'numbers, e.g. 1 3, or click',
      options: ['web application', 'api', 'external infrastructure', 'internal network', 'cloud (aws, azure)', 'phishing & social engineering', 'something else'],
    },
    {
      key: 'targets', label: 'targets', type: 'text', required: true,
      q: 'What are the targets? Domains, URLs, IP ranges or app names.',
      hint: 'e.g. app.example.com, 203.0.113.0/24',
    },
    {
      key: 'knowledge', label: 'knowledge', type: 'single',
      q: 'How much should I know going in?',
      hint: 'a number, or enter to skip',
      options: ['black box: nothing, like an outside attacker', 'grey box: a user account and some docs', 'white box: source code and architecture', 'not sure, help me choose'],
    },
    {
      key: 'env', label: 'environment', type: 'single',
      q: 'Which environment?',
      hint: 'a number, or enter to skip',
      options: ['production', 'staging', 'both', 'not sure'],
    },
    {
      key: 'timing', label: 'timing', type: 'text',
      q: 'When should it start, and is there a deadline?',
      hint: 'e.g. mid-January, report by end of February. enter to skip',
    },
    {
      key: 'reason', label: 'reason', type: 'single',
      q: 'What is driving the test?',
      hint: 'a number, or enter to skip',
      options: ['ISO 27001', 'PCI DSS', 'SOC 2', 'NIS2', 'a customer asked for it', 'after an incident', 'we just want to know'],
    },
    {
      key: 'who', label: 'from', type: 'text',
      q: 'Who is asking? Company and your name.',
      hint: 'e.g. Acme d.o.o., Ana. enter to skip',
    },
    {
      key: 'notes', label: 'notes', type: 'text',
      q: 'Anything else I should know?',
      hint: 'out-of-scope systems, test windows, contacts. enter to skip',
    },
  ];
  const SCOPE_MAX = 500; // characters per free-text answer, keeps the mailto link short

  const promptLabel = form.querySelector('label.prompt');
  const promptDefault = Array.from(promptLabel.childNodes, (n) => n.cloneNode(true));
  let wizard = null; // { i, answers, picked, box, done }

  function wzButton(value, label, cls) {
    const b = el('button', cls || 'cmd', label);
    b.type = 'button';
    b.dataset.wz = value;
    return b;
  }

  function setWizardPrompt(text, hint) {
    promptLabel.replaceChildren(
      el('span', 'h', 'scope'), ' ', el('span', 'f', text), el('span', 'sym', ' ›'),
      el('span', 'visually-hidden', ' answer: ' + (hint || '')),
    );
    input.placeholder = hint || '';
  }

  function restorePrompt() {
    promptLabel.replaceChildren(...promptDefault.map((n) => n.cloneNode(true)));
    input.placeholder = '';
  }

  function answerLine(text) {
    const d = el('div', 'line wz-answer');
    d.append(el('span', 'u', '› '), text || el('span', 'f', 'skipped'));
    output.append(d);
  }

  function startScope() {
    wizard = { i: 0, answers: {}, picked: new Set(), box: null, done: false };
    line('{{k:request a pentest}}  {{m:' + SCOPE_Q.length + ' quick questions, about two minutes.}}');
    line('{{f:# Nothing leaves this page until you send the email yourself. Leave out passwords, keys and other secrets.}}');
    const help = el('div', 'line f');
    help.append('# ', wzButton('back', 'back'), ' changes the last answer, ', wzButton('cancel', 'cancel'), ' stops.');
    output.append(help);
    askScope();
  }

  function askScope() {
    const q = SCOPE_Q[wizard.i];
    gap();
    line('{{f:' + (wizard.i + 1) + '/' + SCOPE_Q.length + '}}  {{b:' + q.q + '}}');
    wizard.box = null;
    wizard.picked = new Set();
    if (q.options) {
      const box = group('wz-options');
      q.options.forEach((opt, n) => {
        const b = wzButton(q.type === 'multi' ? 'toggle:' + n : String(n + 1), null, 'wz-opt');
        if (q.type === 'multi') {
          b.setAttribute('aria-pressed', 'false');
          b.append(el('span', 'box', '[ ]'), ' ');
        }
        b.append(el('span', 'n', String(n + 1)), '  ', opt);
        box.append(b);
      });
      if (q.type === 'multi') box.append(wzButton('done', 'done, next question', 'cmd wz-done'));
      wizard.box = box;
    }
    setWizardPrompt((wizard.i + 1) + '/' + SCOPE_Q.length, q.hint || (q.required ? '' : 'enter to skip'));
    scrollToEnd();
  }

  function lockOptions(chosen) {
    if (!wizard.box) return;
    wizard.box.querySelectorAll('button').forEach((b) => {
      b.disabled = true;
      const n = /^toggle:(\d+)$|^(\d+)$/.exec(b.dataset.wz || '');
      const idx = n ? Number(n[1] !== undefined ? n[1] : Number(n[2]) - 1) : -1;
      if (chosen.includes(idx)) b.classList.add('chosen');
    });
  }

  function matchOption(token, options) {
    const t = token.toLowerCase();
    if (/^\d+$/.test(t)) {
      const n = Number(t) - 1;
      return n >= 0 && n < options.length ? n : -1;
    }
    if (t.length < 2) return -1;
    return options.findIndex((o) => o.toLowerCase().includes(t));
  }

  function toggleOption(n) {
    const q = SCOPE_Q[wizard.i];
    if (!wizard.box || q.type !== 'multi') return;
    if (wizard.picked.has(n)) wizard.picked.delete(n); else wizard.picked.add(n);
    const b = wizard.box.querySelector('[data-wz="toggle:' + n + '"]');
    if (b) {
      const on = wizard.picked.has(n);
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('.box').textContent = on ? '[x]' : '[ ]';
    }
  }

  function wizardError(msg) {
    plain(msg, 'err');
    scrollToEnd();
  }

  function wizardInput(raw) {
    const text = String(raw || '').trim();
    const low = text.toLowerCase();
    input.value = '';
    horizon.kick(0.3);

    if (low === 'cancel' || low === 'exit' || low === 'quit' || low === 'q') {
      endScope('{{m:Scope request cancelled. Run}} <<scope>> {{m:to start again.}}');
      return;
    }
    if (wizard.done) {
      if (low === 'copy') copyScope();
      else if (low === 'restart') { endScope(''); startScope(); }
      else if (low === 'done' || low === '') endScope('{{m:Scope request closed. Thanks.}}');
      else if (low === 'send' || low === 'email') { line('{{m:Use the}} {{b:open email draft}} {{m:link above.}}'); scrollToEnd(); }
      else wizardError('Type copy, restart or done.');
      return;
    }
    if (low === 'back') {
      if (wizard.i === 0) { wizardError('This is the first question.'); return; }
      wizard.i -= 1;
      delete wizard.answers[SCOPE_Q[wizard.i].key];
      askScope();
      return;
    }

    const q = SCOPE_Q[wizard.i];
    let value;
    let display;
    let chosen = [];

    if (q.type === 'text') {
      if (!text && q.required) { wizardError('This one is needed. Type the targets, then press enter.'); return; }
      value = text.slice(0, SCOPE_MAX);
      display = value;
    } else if (q.type === 'single') {
      if (!text) {
        value = '';
      } else {
        const n = matchOption(text, q.options);
        if (n < 0) { wizardError('Pick a number from 1 to ' + q.options.length + ', or press enter to skip.'); return; }
        value = q.options[n];
        chosen = [n];
      }
      display = value;
    } else {
      if (text && low !== 'done') {
        const idx = text.split(/[\s,]+/).filter(Boolean).map((t) => matchOption(t, q.options));
        if (idx.some((n) => n < 0)) { wizardError('Use numbers from 1 to ' + q.options.length + ', e.g. 1 3.'); return; }
        idx.forEach((n) => wizard.picked.add(n));
      }
      chosen = Array.from(wizard.picked).sort((a, b) => a - b);
      if (!chosen.length) { wizardError('Pick at least one: type numbers like 1 3, or click the options.'); return; }
      value = chosen.map((n) => q.options[n]);
      display = value.join(', ');
    }

    answerLine(display);
    lockOptions(chosen);
    wizard.answers[q.key] = value;
    wizard.i += 1;
    if (wizard.i < SCOPE_Q.length) askScope();
    else finishScope();
  }

  const scopeValue = (v) => (Array.isArray(v) ? v.join(', ') : v || '');

  function scopeDraft() {
    const a = wizard.answers;
    const subject = ('Pentest request: ' + scopeValue(a.tests) + (a.who ? ' (' + a.who + ')' : '')).slice(0, 140);
    const lines = ['Hi Vuk,', '', 'I would like to request a penetration test.', ''];
    SCOPE_Q.forEach((q) => {
      const v = scopeValue(a[q.key]);
      if (v) lines.push((q.label.charAt(0).toUpperCase() + q.label.slice(1) + ':').padEnd(14) + v);
    });
    lines.push('', 'Drafted with the scope command on offsecvukmarkovic.com');
    return { subject, body: lines.join('\r\n') };
  }

  function finishScope() {
    wizard.done = true;
    gap();
    const start = line('{{k:scope.txt}}  {{m:your request, ready to send}}');
    const box = group('rows key-wide');
    SCOPE_Q.forEach((q) => {
      const v = scopeValue(wizard.answers[q.key]);
      if (!v) return;
      const r = row(q.label, '', box);
      r.lastChild.textContent = v;
    });
    gap();

    const { subject, body } = scopeDraft();
    const mail = el('a', 'wz-send', 'open email draft');
    mail.href = 'mailto:' + LINKS.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    const actions = el('div', 'wz-actions');
    actions.append(mail, wzButton('copy', 'copy to clipboard'), wzButton('restart', 'start over'), wzButton('done', 'done'));
    output.append(actions);
    gap();
    line('{{f:# the draft opens in your mail app, addressed to ' + LINKS.email + '. Nothing is sent until you press send there.}}');
    setWizardPrompt('ready', 'copy, restart or done');
    settle(start);
  }

  function copyScope() {
    const { subject, body } = scopeDraft();
    const text = 'To: ' + LINKS.email + '\r\nSubject: ' + subject + '\r\n\r\n' + body;
    const ok = () => { line('{{ok:Copied.}} {{m:Paste it into an email to ' + LINKS.email + '.}}'); scrollToEnd(); };
    const fail = () => {
      if (legacyCopy(text)) { ok(); return; }
      plain('This browser blocked the clipboard. Select the request below and copy it.', 'err');
      const pre = el('pre', 'wz-raw', text);
      output.append(pre);
      const range = document.createRange();
      range.selectNodeContents(pre);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      scrollToEnd();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, fail);
    else fail();
  }

  // older copy path for browsers that refuse the async clipboard API
  function legacyCopy(text) {
    const ta = el('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0;';
    document.body.append(ta);
    ta.select();
    let done = false;
    try { done = document.execCommand('copy'); } catch (e) { done = false; }
    ta.remove();
    return done;
  }

  function endScope(message) {
    if (!wizard) return;
    if (wizard.box) wizard.box.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    output.querySelectorAll('[data-wz]').forEach((b) => { b.disabled = true; });
    wizard = null;
    restorePrompt();
    if (message) { line(message); scrollToEnd(); }
  }

  function notFound(name) {
    plain('zsh: command not found: ' + name, 'err');
    line('{{m:Type}} <<help>> {{m:to see what works.}}');
  }

  /* ================================================================
     running commands
  ================================================================ */

  const history = [];
  let histIdx = 0;

  function resolve(name) {
    const key = name.toLowerCase();
    if (COMMANDS[key]) return key;
    if (ALIASES[key]) return ALIASES[key];
    return null;
  }

  function run(raw) {
    if (booting) finishBoot();
    const cmdline = raw.trim();
    const start = echo(cmdline);
    input.value = '';

    if (cmdline) {
      if (history[history.length - 1] !== cmdline) history.push(cmdline);
    }
    histIdx = history.length;
    if (!cmdline) { scrollToEnd(); return; }

    const [name, ...args] = cmdline.split(/\s+/);
    const key = resolve(name);
    if (key) {
      COMMANDS[key].fn(args, name.toLowerCase());
    } else {
      notFound(name);
    }

    setActive(key);
    updateHash(key);
    horizon.kick(0.6);
    settle(start);
  }

  function setActive(key) {
    if (!key || !(WINDOWS.includes(key) || key === 'clear')) return;
    document.querySelectorAll('.tmux button').forEach((b) => {
      b.setAttribute('aria-current', String(b.dataset.cmd === key));
    });
  }

  function updateHash(key) {
    if (!window.history.replaceState) return;
    if (DEEP_LINKS.includes(key)) {
      window.history.replaceState(null, '', '#' + key);
    } else if (key === 'clear') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  function setTheme(t) {
    document.body.dataset.theme = t;
    try { localStorage.setItem('ouc-theme', t); } catch (e) { /* private mode */ }
    horizon.recolor();
  }

  /* ---------------- completion ---------------- */

  function commonPrefix(list) {
    if (!list.length) return '';
    let p = list[0];
    for (const s of list) while (!s.startsWith(p)) p = p.slice(0, -1);
    return p;
  }

  function complete() {
    const v = input.value;
    const parts = v.split(/\s+/);
    let pool;
    if (parts.length <= 1) {
      pool = Object.entries(COMMANDS).filter(([, c]) => c.desc).map(([n]) => n);
    } else if (parts[0] === 'theme') {
      pool = ['violet', 'crimson'];
    } else if (parts[0] === 'news') {
      pool = NEWS_TYPES.map(([t]) => t).concat('--refresh');
    } else if (parts[0] === 'man') {
      pool = Object.keys(COMMANDS);
    } else {
      pool = FILES.map(([f]) => f).concat(v.includes('.v') ? ['.vault/', '.vault/encryption.txt'] : []);
    }
    const last = parts[parts.length - 1].toLowerCase();
    const hits = pool.filter((n) => n.startsWith(last));
    if (!hits.length) return;
    const head = parts.slice(0, -1).join(' ');
    const join = (word) => (head ? head + ' ' : '') + word;
    if (hits.length === 1) {
      input.value = join(hits[0]) + (hits[0].endsWith('/') ? '' : ' ');
    } else {
      const start = echo(v);
      plain(hits.join('   '), 'm');
      input.value = join(commonPrefix(hits) || last);
      settle(start);
    }
  }

  /* ---------------- input events ---------------- */

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (wizard) wizardInput(input.value);
    else run(input.value);
  });

  input.addEventListener('keydown', (e) => {
    if (wizard) {
      if (e.key === 'Escape' || (e.ctrlKey && (e.key === 'c' || e.key === 'C') && input.selectionStart === input.selectionEnd)) {
        e.preventDefault();
        endScope('{{m:Scope request cancelled. Run}} <<scope>> {{m:to start again.}}');
      } else if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) {
        e.preventDefault();
        output.replaceChildren();
        if (wizard.done) finishScope(); else askScope();
      }
      return; // no history or completion while answering questions
    }
    if (e.key === 'Tab' && input.value) {
      e.preventDefault();
      complete();
    } else if (e.key === 'ArrowUp') {
      if (!history.length) return;
      e.preventDefault();
      histIdx = Math.max(0, histIdx - 1);
      input.value = history[histIdx];
      requestAnimationFrame(() => input.setSelectionRange(input.value.length, input.value.length));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx < history.length - 1) {
        histIdx += 1;
        input.value = history[histIdx];
      } else {
        histIdx = history.length;
        input.value = '';
      }
    } else if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) {
      e.preventDefault();
      output.replaceChildren();
    } else if (e.ctrlKey && (e.key === 'c' || e.key === 'C') && input.selectionStart === input.selectionEnd) {
      e.preventDefault();
      echo(input.value + '^C');
      input.value = '';
      scrollToEnd();
    }
  });

  input.addEventListener('input', () => horizon.kick(0.25));

  // one delegate for every [data-cmd] on the page
  document.addEventListener('click', (e) => {
    const w = e.target.closest('[data-wz]');
    if (w) {
      e.preventDefault();
      if (!wizard || w.disabled) return;
      const v = w.dataset.wz;
      if (v.startsWith('toggle:')) toggleOption(Number(v.slice(7)));
      else wizardInput(v);
      if (!coarse) input.focus({ preventScroll: true });
      return;
    }
    const b = e.target.closest('[data-cmd]');
    if (!b) return;
    e.preventDefault();
    if (wizard) endScope('{{m:Scope request closed. Run}} <<scope>> {{m:to pick it up again.}}');
    run(b.dataset.cmd);
    if (!coarse) input.focus({ preventScroll: true });
  });

  // clicking empty terminal space focuses the prompt (but keeps text selectable)
  screenEl.addEventListener('mouseup', (e) => {
    if (e.target.closest('a, button')) return;
    const sel = window.getSelection();
    if (sel && String(sel)) return;
    input.focus({ preventScroll: true });
  });

  // typing anywhere goes to the prompt
  document.addEventListener('keydown', (e) => {
    if (booting && !e.metaKey && !e.ctrlKey && !e.altKey) finishBoot();
    if (document.activeElement === input) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (e.key.length === 1 && tag !== 'BUTTON' && tag !== 'A') {
      input.focus({ preventScroll: true });
    }
  });

  /* ================================================================
     boot
  ================================================================ */

  const BOOT = [
    '{{f:ouc-bios 5.0, offensive unicorn crew}}',
    '{{ok:[ ok ]}} mounting /dev/unicorn',
    '{{ok:[ ok ]}} loading ' + STACK_COUNT + ' tools',
    '{{ok:[ ok ]}} tunnel up to offsecvukmarkovic.com',
    '{{warn:[warn]}} blue team detected, proceeding anyway',
    '{{ok:[ ok ]}} session ready',
  ];

  let booting = true;
  let bootIdx = 0;
  let bootTimer = 0;

  function banner() {
    const h = el('h1', 'banner');
    h.append('vuk', el('span', 'slash', '/'), 'markovic');
    output.append(h);
    line('Offensive Unicorn Crew. Application security engineer, penetration tester, mentor.', 'lead');
    line('{{m:' + YEARS + ' years finding the way into networks, systems and applications, so attackers do not get there first.}}');
    gap();
    line('Start with <<whoami>>, <<experience>>, <<news>> or <<help>>.  {{f:Tab completes, ↑ recalls.}}');
    line('{{m:Need something tested?}} <<scope>> {{m:drafts the request in two minutes.}}');
  }

  function bootStep() {
    if (!booting) return;
    if (bootIdx < BOOT.length) {
      line(BOOT[bootIdx++]);
      horizon.kick(0.35);
      scrollToEnd();
      bootTimer = setTimeout(bootStep, 110 + Math.random() * 110);
    } else {
      finishBoot();
    }
  }

  function finishBoot() {
    if (!booting) return;
    booting = false;
    clearTimeout(bootTimer);
    while (bootIdx < BOOT.length) line(BOOT[bootIdx++]);
    banner();

    const fromHash = decodeURIComponent(window.location.hash.slice(1)).toLowerCase();
    if (DEEP_LINKS.includes(fromHash)) {
      run(fromHash);
    } else {
      scrollToEnd();
    }
    if (!coarse) input.focus({ preventScroll: true });
  }

  /* ================================================================
     the wire: live cyber attack headlines
     Security newsrooms' RSS, read through rss2json (which answers
     browsers directly). Falls back to Hacker News search.
  ================================================================ */

  const NEWS_FEEDS = [
    ['the record', 'https://therecord.media/feed'],
    ['the hacker news', 'https://feeds.feedburner.com/TheHackersNews'],
    ['bleepingcomputer', 'https://www.bleepingcomputer.com/feed/'],
    ['securityweek', 'https://www.securityweek.com/feed/'],
    ['databreaches.net', 'https://www.databreaches.net/feed/'],
  ];
  const RSS2JSON = 'https://api.rss2json.com/v1/api.json?rss_url=';
  const NEWS_TTL = 10 * 60 * 1000;
  const NEWS_CACHE = 'ouc-news-v1';

  // first match wins, so the order runs from most to least specific
  const NEWS_TYPES = [
    ['ransomware', /ransomware|extortion|\bransom\b|lockbit|akira|qilin|blackcat|\bclop\b/i, 'red'],
    ['breach', /breach|\bleak|stolen|exposed|data theft|accessed .*data|hackers? (stole|accessed)/i, 'red'],
    ['espionage', /espionage|\bapt ?\d+|state[- ]sponsored|nation[- ]state|\bspy\b|spies|spying/i, 'red'],
    ['ddos', /ddos|denial[- ]of[- ]service|botnet/i, 'accent'],
    ['exploited', /exploit|zero[- ]day|0[- ]day|cve-\d{4}/i, 'amber'],
    ['malware', /malware|trojan|backdoor|stealer|\brat\b|\bworm\b|wiper|loader|spyware|rootkit/i, 'amber'],
    ['scam', /phishing|scam|fraud|smishing|vishing|impersonat/i, 'accent'],
    ['attack', /attack|hack|intrusion|disrupt|compromis|incident/i, 'accent'],
  ];

  const REGIONS = [
    ['north korea', /North Korea|Pyongyang|Lazarus/],
    ['south korea', /South Korea|Seoul/],
    ['usa', /\bU\.S\.|\bUS\b|United States|\bAmerican|\bFBI\b|\bCISA\b|Pentagon|California|Texas|New York/],
    ['uk', /\bU\.K\.|\bUK\b|Britain|British|England|London|Scotland|\bNHS\b|\bNCSC\b/],
    ['eu', /European Union|European Commission|Europol|\bEU\b/],
    ['canada', /Canad/],
    ['australia', /Australia/],
    ['new zealand', /New Zealand/],
    ['germany', /German/],
    ['france', /France|French/],
    ['italy', /Ital(y|ian)/],
    ['spain', /Spain|Spanish/],
    ['portugal', /Portug/],
    ['netherlands', /Netherlands|Dutch/],
    ['belgium', /Belgi/],
    ['switzerland', /Switzerland|Swiss/],
    ['austria', /Austria/],
    ['ireland', /Ireland|Irish/],
    ['sweden', /Swed/],
    ['norway', /Norw/],
    ['denmark', /Denmark|Danish/],
    ['finland', /Finland|Finnish/],
    ['poland', /Poland|Polish/],
    ['czechia', /Czech/],
    ['slovakia', /Slovak/],
    ['slovenia', /Sloven/],
    ['croatia', /Croatia/],
    ['serbia', /Serbia/],
    ['bosnia', /Bosnia/],
    ['montenegro', /Montenegr/],
    ['hungary', /Hungar/],
    ['romania', /Romania/],
    ['bulgaria', /Bulgaria/],
    ['greece', /Greece|Greek/],
    ['estonia', /Estonia/],
    ['latvia', /Latvia/],
    ['lithuania', /Lithuania/],
    ['ukraine', /Ukrain/],
    ['russia', /Russia|Kremlin/],
    ['belarus', /Belarus/],
    ['moldova', /Moldova/],
    ['turkey', /Turkey|Türkiye|Turkish/],
    ['israel', /Israel/],
    ['iran', /\bIran/],
    ['saudi arabia', /Saudi/],
    ['uae', /\bUAE\b|Emirates|Dubai/],
    ['qatar', /Qatar/],
    ['india', /\bIndia\b|\bIndian\b(?! Ocean)/],
    ['pakistan', /Pakistan/],
    ['bangladesh', /Bangladesh/],
    ['china', /China|Chinese|Beijing/],
    ['hong kong', /Hong Kong/],
    ['taiwan', /Taiwan/],
    ['japan', /Japan/],
    ['singapore', /Singapore/],
    ['malaysia', /Malaysia/],
    ['indonesia', /Indonesia/],
    ['philippines', /Philippin|Filipino/],
    ['vietnam', /Vietnam/],
    ['thailand', /Thailand|\bThai\b/],
    ['brazil', /Brazil/],
    ['mexico', /Mexic/],
    ['argentina', /Argentin/],
    ['chile', /\bChile/],
    ['colombia', /Colombia/],
    ['peru', /\bPeru/],
    ['south africa', /South Africa/],
    ['nigeria', /Nigeria/],
    ['ghana', /Ghana/],
    ['kenya', /Kenya/],
    ['egypt', /Egypt/],
    ['morocco', /Morocc/],
  ];
  // DataBreaches.net prefixes many titles with a country code, e.g. "AU: ..."
  const CODES = {
    US: 'usa', UK: 'uk', GB: 'uk', CA: 'canada', AU: 'australia', NZ: 'new zealand', IN: 'india',
    DE: 'germany', FR: 'france', IT: 'italy', ES: 'spain', NL: 'netherlands', IE: 'ireland', JP: 'japan',
    KR: 'south korea', BR: 'brazil', MX: 'mexico', ZA: 'south africa', SG: 'singapore', IL: 'israel',
    CN: 'china', TW: 'taiwan', PH: 'philippines', ID: 'indonesia', MY: 'malaysia', RS: 'serbia', EU: 'eu',
  };

  let news = null;
  let newsPromise = null;

  const decodeText = (s) => new DOMParser()
    .parseFromString(String(s || ''), 'text/html')
    .documentElement.textContent.replace(/\s+/g, ' ').trim();

  async function fetchJSON(url, ms = 9000) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally {
      clearTimeout(timer);
    }
  }

  function classify(title) {
    for (const [tag, re, tone] of NEWS_TYPES) if (re.test(title)) return { tag, tone };
    return null;
  }

  function locate(title) {
    const m = /^([A-Z]{2}):\s+/.exec(title);
    if (m && CODES[m[1]]) return { region: CODES[m[1]], title: title.slice(m[0].length) };
    for (const [label, re] of REGIONS) if (re.test(title)) return { region: label, title };
    return { region: 'global', title };
  }

  const ago = (t) => {
    if (!Number.isFinite(t)) return '';
    const m = Math.max(1, Math.round((Date.now() - t) / 60000));
    if (m < 60) return m + 'm';
    const h = Math.round(m / 60);
    return h < 48 ? h + 'h' : Math.round(h / 24) + 'd';
  };

  async function fromFeeds() {
    const settled = await Promise.allSettled(NEWS_FEEDS.map(([src, url]) =>
      fetchJSON(RSS2JSON + encodeURIComponent(url)).then((d) => {
        if (!d || d.status !== 'ok' || !Array.isArray(d.items)) throw new Error('feed error');
        return d.items.map((it) => ({
          src,
          title: decodeText(it.title),
          link: String(it.link || ''),
          t: Date.parse(String(it.pubDate || '').replace(' ', 'T') + 'Z'),
        }));
      })));
    const ok = settled.filter((r) => r.status === 'fulfilled');
    return { items: ok.flatMap((r) => r.value), sources: ok.length };
  }

  async function fromHackerNews() {
    const queries = ['ransomware', 'data breach', 'cyberattack', 'hackers'];
    const settled = await Promise.allSettled(queries.map((q) =>
      fetchJSON('https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=20&query=' + encodeURIComponent(q))));
    const hits = settled.filter((r) => r.status === 'fulfilled').flatMap((r) => r.value.hits || []);
    return {
      items: hits.filter((h) => h.url && h.title).map((h) => ({
        src: 'hacker news', title: decodeText(h.title), link: h.url, t: Date.parse(h.created_at),
      })),
      sources: hits.length ? 1 : 0,
    };
  }

  function shape(raw) {
    const seen = new Set();
    return raw
      .filter((it) => SAFE_URL.test(it.link) && it.title)
      .map((it) => {
        const kind = classify(it.title);
        if (!kind) return null;
        const where = locate(it.title);
        return { ...it, ...kind, region: where.region, title: where.title };
      })
      .filter((it) => {
        if (!it) return false;
        const key = it.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').slice(0, 60);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => (b.t || 0) - (a.t || 0))
      .slice(0, 40);
  }

  function loadNews(force) {
    if (!force && news && Date.now() - news.at < NEWS_TTL) return Promise.resolve(news);
    if (!force && !news) {
      try {
        const cached = JSON.parse(localStorage.getItem(NEWS_CACHE) || 'null');
        if (cached && Date.now() - cached.at < NEWS_TTL && Array.isArray(cached.items)) {
          news = cached;
          return Promise.resolve(news);
        }
      } catch (e) { /* ignore a bad cache */ }
    }
    if (newsPromise) return newsPromise;
    newsPromise = (async () => {
      let got = await fromFeeds();
      let items = shape(got.items);
      if (!items.length) {
        got = await fromHackerNews();
        items = shape(got.items);
      }
      if (!items.length) throw new Error('no feed answered');
      news = { items, sources: got.sources, at: Date.now() };
      try { localStorage.setItem(NEWS_CACHE, JSON.stringify(news)); } catch (e) { /* quota */ }
      return news;
    })().finally(() => { newsPromise = null; });
    return newsPromise;
  }

  function newsLink(it, cls) {
    const a = el('a', cls, it.title);
    a.href = it.link;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }

  function renderNewsList(n, filter, parent) {
    const at = new Date(n.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    line('{{k:live wire}}  {{m:' + n.items.length + ' headlines from ' + n.sources + (n.sources === 1 ? ' source' : ' sources') + ', pulled at ' + at + '}}', '', parent);
    const tags = NEWS_TYPES.map(([t]) => t).filter((t) => n.items.some((it) => it.tag === t));
    line('filter  ' + tags.map((t) => '<<news ' + t + '|' + t + '>>').join('  ') + '  <<news|all>>', '', parent);
    gap(parent);

    const list = filter ? n.items.filter((it) => it.tag === filter || it.region === filter) : n.items;
    if (!list.length) {
      plain('No ' + filter + ' headlines in the last pull.', 'm', parent);
    }
    list.slice(0, 25).forEach((it) => {
      const r = el('div', 'news-row');
      const title = el('span', 'nt');
      title.append(newsLink(it), ' ', el('span', 'f', it.src));
      r.append(el('span', 'tag t-' + it.tone, it.tag), el('span', 'ago', ago(it.t)), el('span', 'rg', it.region), title);
      parent.append(r);
    });
    gap(parent);
    line('{{f:# filter by country too, e.g.}} <<news usa|news usa>>  {{f:refreshes every 10 minutes, or}} <<news --refresh|news --refresh>>', '', parent);
  }

  function renderWire(n) {
    const reel = document.getElementById('wire-reel');
    if (!reel) return;
    reel.classList.remove('run');
    reel.replaceChildren();
    if (!n || !n.items.length) {
      reel.append(el('span', 'wire-msg', 'live feed is offline right now'));
      return;
    }
    const reelItems = withVideos(n.items.slice(0, 20));
    const set = (copy) => {
      const s = el('span', 'wire-set');
      reelItems.forEach((it) => {
        const a = newsLink(it, 'wire-item');
        a.replaceChildren(el('span', 'tag t-' + it.tone, it.tag), el('span', 'rg', it.region), el('span', 't', it.title), el('span', 'ago', ago(it.t)));
        if (copy) a.tabIndex = -1;
        s.append(a);
      });
      if (copy) s.setAttribute('aria-hidden', 'true');
      return s;
    };
    reel.append(set(false), set(true));
    requestAnimationFrame(() => {
      const half = reel.scrollWidth / 2;
      reel.style.setProperty('--dur', Math.max(45, half / 50).toFixed(1) + 's');
      if (!reduceMotion) reel.classList.add('run');
    });
  }

  /* ---------------- youtube ---------------- */

  const YT_FEED = 'https://www.youtube.com/feeds/videos.xml?channel_id=UC217iivva0QpPopSiWvVXpg';
  const YT_CACHE = 'ouc-videos-v1';
  const YT_TTL = 60 * 60 * 1000;
  const FRESH_VIDEO = 60 * 864e5; // only videos from the last 60 days ride the ticker
  let videos = null;

  function loadVideos() {
    if (videos && Date.now() - videos.at < YT_TTL) return Promise.resolve(videos.items);
    try {
      const cached = JSON.parse(localStorage.getItem(YT_CACHE) || 'null');
      if (cached && Date.now() - cached.at < YT_TTL && Array.isArray(cached.items)) {
        videos = cached;
        return Promise.resolve(videos.items);
      }
    } catch (e) { /* ignore a bad cache */ }
    return fetchJSON(RSS2JSON + encodeURIComponent(YT_FEED)).then((d) => {
      if (!d || d.status !== 'ok' || !Array.isArray(d.items)) throw new Error('feed error');
      const items = d.items
        .map((it) => ({
          title: decodeText(it.title),
          link: String(it.link || ''),
          t: Date.parse(String(it.pubDate || '').replace(' ', 'T') + 'Z'),
        }))
        .filter((v) => v.title && /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]+$/.test(v.link))
        .slice(0, 12);
      if (!items.length) throw new Error('no videos');
      videos = { items, at: Date.now() };
      try { localStorage.setItem(YT_CACHE, JSON.stringify(videos)); } catch (e) { /* quota */ }
      return items;
    });
  }

  const videoDate = (t) => (Number.isFinite(t)
    ? new Date(t).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toLowerCase()
    : '');

  // new uploads get a slot on the ticker: first, then again halfway through
  function withVideos(items) {
    if (!videos) return items;
    const fresh = videos.items
      .filter((v) => Number.isFinite(v.t) && Date.now() - v.t < FRESH_VIDEO)
      .slice(0, 2)
      .map((v) => ({ ...v, tag: 'new video', tone: 'accent', region: 'youtube' }));
    if (!fresh.length) return items;
    const out = items.slice(0, 20);
    out.unshift(fresh[0]);
    if (fresh[1]) out.splice(Math.ceil(out.length / 2), 0, fresh[1]);
    return out;
  }

  function startWire() {
    Promise.allSettled([loadNews(false), loadVideos()]).then(([n]) => {
      renderWire(n.status === 'fulfilled' ? n.value : null);
    });
    setInterval(() => {
      if (document.hidden) return;
      loadNews(true).then(renderWire).catch(() => { /* keep the last good reel */ });
    }, NEWS_TTL);
  }

  /* ================================================================
     status: clock + terminal size
  ================================================================ */

  function tickClock() {
    clockEl.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  }

  function updateSize() {
    const probe = el('span', null, 'MMMMMMMMMMMMMMMMMMMM');
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;';
    screenEl.append(probe);
    const cw = probe.getBoundingClientRect().width / 20;
    probe.remove();
    const cs = getComputedStyle(screenEl);
    const w = screenEl.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const lh = parseFloat(getComputedStyle(output).lineHeight) || 23;
    if (cw > 0) sizeEl.textContent = 'zsh  ' + Math.floor(w / cw) + '×' + Math.floor(screenEl.clientHeight / lh);
  }

  /* ================================================================
     the sigil: the Offensive Unicorn Crew logo drawn in monospace
     glyphs, with matrix rain running down through its facets.
     Shape and colour come from logo.png itself: grey facets turn
     into the theme colour, the eyes stay red, the horn stays pink.
  ================================================================ */

  const logoImage = new Image();
  logoImage.src = 'logo.png';
  const logoReady = (logoImage.decode
    ? logoImage.decode()
    : new Promise((ok, fail) => { logoImage.onload = ok; logoImage.onerror = fail; }))
    .then(() => logoImage);
  logoReady.catch(() => { /* no logo, no sigil: the page still works */ });

  const LOGO_EYE_LINE = 0.72; // bottom edge of the eyes, as a share of logo.png's height
  const PINK = '#f7a1a8';
  const RED = '#ee4130';

  const hashCell = (i, j) => {
    let h = (i * 374761393 + j * 668265263) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    return (h ^ (h >>> 16)) >>> 0;
  };

  // Average the logo over a cols x rows grid. Each cell gets its coverage
  // and a kind (face, eye, horn) with a brightness level from the facet.
  function sampleLogo(img, cols, rows) {
    const ss = 4;
    const c = document.createElement('canvas');
    c.width = cols * ss;
    c.height = rows * ss;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, 0, 0, c.width, c.height);
    const data = x.getImageData(0, 0, c.width, c.height).data;
    const cells = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        let a = 0, r = 0, g = 0, b = 0;
        for (let v = 0; v < ss; v++) {
          for (let u = 0; u < ss; u++) {
            const k = ((j * ss + v) * c.width + (i * ss + u)) * 4;
            const al = data[k + 3];
            a += al;
            r += data[k] * al;
            g += data[k + 1] * al;
            b += data[k + 2] * al;
          }
        }
        const cov = a / (ss * ss * 255);
        if (cov < 0.22) continue;
        r /= a; g /= a; b /= a;
        let kind;
        let level;
        if (r > 150 && g < 100 && b < 100) { kind = 'eye'; level = 1; }
        else if (r - g > 35 && r > 160) { kind = 'horn'; level = Math.min(1, Math.max(0, (r - 200) / 55)); }
        else { kind = 'face'; level = Math.min(1, Math.max(0, ((r + g + b) / 3 - 62) / 55)); }
        cells.push({ i, j, cov, kind, level });
      }
    }
    return cells;
  }

  /* ================================================================
     the board: Morphy's Opera Game (Paris, 1858) replayed in the
     sigil's glyph style, in the open space left of the logo. Light
     squares are hex texture, dark squares are dots, pieces are
     silhouettes sampled into glyph cells, and rain runs down the
     files. White pieces take the theme's hot colour, black pieces
     its core colour. Hidden when the screen has no room for it.
  ================================================================ */

  const chess = (() => {
    const HEX = '0123456789abcdef';
    const DOTS = '.:·';
    const FILES = 'abcdefgh';
    // 16 x 16 silhouettes, sampled down to however many cells a square holds
    const ART = {
      p: ['................', '................', '................', '......####......',
          '.....######.....', '.....######.....', '......####......', '......####......',
          '.....######.....', '......####......', '......####......', '.....######.....',
          '....########....', '...##########...', '...##########...', '................'],
      r: ['................', '...##.####.##...', '...##.####.##...', '...##########...',
          '....########....', '.....######.....', '.....######.....', '.....######.....',
          '.....######.....', '.....######.....', '.....######.....', '....########....',
          '...##########...', '..############..', '..############..', '................'],
      n: ['................', '......##.##.....', '.....########...', '....##########..',
          '...###.#######..', '..############..', '.#############..', '.####...######..',
          '..##....######..', '.......#######..', '......########..', '.....#########..',
          '....##########..', '...############.', '...############.', '................'],
      b: ['.......##.......', '.......##.......', '......####......', '.....######.....',
          '....###..###....', '....########....', '.....######.....', '......####......',
          '.....######.....', '......####......', '......####......', '.....######.....',
          '....########....', '...##########...', '...##########...', '................'],
      q: ['..#....##....#..', '..#....##....#..', '..##..####..##..', '..###.####.###..',
          '..############..', '...##########...', '....########....', '.....######.....',
          '......####......', '.....######.....', '.....######.....', '....########....',
          '...##########...', '..############..', '..############..', '................'],
      k: ['.......##.......', '.....######.....', '.......##.......', '.......##.......',
          '...##########...', '..############..', '..############..', '...##########...',
          '....########....', '.....######.....', '.....######.....', '....########....',
          '...##########...', '..############..', '..############..', '................'],
    };

    // Paul Morphy vs the Duke of Brunswick and Count Isouard, Paris 1858.
    // Moves as from-to squares; castling moves the king and the rook.
    const GAME = [
      ['e2e4', '1. e4'], ['e7e5', '1... e5'], ['g1f3', '2. Nf3'], ['d7d6', '2... d6'],
      ['d2d4', '3. d4'], ['c8g4', '3... Bg4'], ['d4e5', '4. dxe5'], ['g4f3', '4... Bxf3'],
      ['d1f3', '5. Qxf3'], ['d6e5', '5... dxe5'], ['f1c4', '6. Bc4'], ['g8f6', '6... Nf6'],
      ['f3b3', '7. Qb3'], ['d8e7', '7... Qe7'], ['b1c3', '8. Nc3'], ['c7c6', '8... c6'],
      ['c1g5', '9. Bg5'], ['b7b5', '9... b5'], ['c3b5', '10. Nxb5'], ['c6b5', '10... cxb5'],
      ['c4b5', '11. Bxb5+'], ['b8d7', '11... Nbd7'], ['e1c1 a1d1', '12. O-O-O'], ['a8d8', '12... Rd8'],
      ['d1d7', '13. Rxd7'], ['d8d7', '13... Rxd7'], ['h1d1', '14. Rd1'], ['e7e6', '14... Qe6'],
      ['b5d7', '15. Bxd7+'], ['f6d7', '15... Nxd7'], ['b3b8', '16. Qb8+'], ['d7b8', '16... Nxb8'],
      ['d1d8', '17. Rd8#'],
    ];

    const positions = [];
    const plies = [];
    (function replay() {
      let pos = new Map();
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'.split('/').forEach((row, ri) => {
        let f = 0;
        for (const ch of row) {
          if (ch >= '1' && ch <= '8') f += +ch;
          else pos.set(FILES[f++] + (8 - ri), ch);
        }
      });
      positions.push(pos);
      for (const [uci, san] of GAME) {
        const moves = uci.split(' ').map((m) => [m.slice(0, 2), m.slice(2, 4)]);
        const next = new Map(pos);
        const target = moves[0][1];
        for (const [from, to] of moves) { next.set(to, pos.get(from)); next.delete(from); }
        const white = pos.get(moves[0][0]) === pos.get(moves[0][0]).toUpperCase();
        plies.push({
          moves, san, white,
          capture: pos.has(target) ? target : null,
          check: /[+#]$/.test(san), mate: san.endsWith('#'),
        });
        positions.push(next);
        pos = next;
      }
    })();

    const GLIDE = 650, REST = 1050, OPEN = 2200, HOLD = 7000, FADE = 900;
    const CYCLE = OPEN + plies.length * (GLIDE + REST) + HOLD;

    // what is on the board at time t: shown position, the ply in motion, the ply to highlight
    function at(t) {
      t %= CYCLE;
      let alpha = 1;
      if (t < FADE) alpha = t / FADE;
      else if (t > CYCLE - FADE) alpha = Math.max(0, (CYCLE - t) / FADE);
      if (t < OPEN) return { pos: 0, ply: -1, p: 0, hl: -1, alpha };
      const step = GLIDE + REST;
      const k = Math.floor((t - OPEN) / step);
      if (k >= plies.length) return { pos: plies.length, ply: -1, p: 0, hl: plies.length - 1, alpha };
      const r = t - OPEN - k * step;
      if (r < GLIDE) return { pos: k, ply: k, p: r / GLIDE, hl: k, alpha };
      return { pos: k + 1, ply: -1, p: 0, hl: k, alpha };
    }
    const FINAL = OPEN + plies.length * (GLIDE + REST) + 1;

    let on = false;
    let x0 = 0, y0 = 0, cw = 0, lh = 0, sqC = 0, sqR = 0, cols = 0, rows = 0, bw = 0, bh = 0;
    let tFont = '', pFont = '', labelFont = '', capFont = '', capGap = [28, 45];
    let pieces = {};            // type -> cells [{i, j, cov}] inside a square's piece box
    let grids = {};             // type -> Float32Array(boxC * boxR) of coverage, for the rain
    let boxC = 0, boxR = 0;
    let rain = [];
    let layer = null, lctx = null, layerKey = '';
    let shown = new Map();      // pieces baked into the layer right now
    let col = { palette: [], core: [], faint: '#5f5a78', muted: '#8e89a6', accent: '#a98bff' };
    let colorVersion = 0;

    function sampleArt(art, c, r) {
      const n = art.length, out = [];
      for (let j = 0; j < r; j++) {
        for (let i = 0; i < c; i++) {
          let hit = 0;
          for (let v = 0; v < 6; v++) {
            for (let u = 0; u < 6; u++) {
              const x = Math.floor(((i + (u + 0.5) / 6) / c) * n);
              const y = Math.floor(((j + (v + 0.5) / 6) / r) * n);
              if (art[y][x] === '#') hit++;
            }
          }
          if (hit >= 7) out.push({ i, j, cov: hit / 36 });
        }
      }
      return out;
    }

    const sqIndex = (sq) => [FILES.indexOf(sq[0]), 8 - +sq[1]];
    const isWhite = (pc) => pc === pc.toUpperCase();
    const lightSquare = (f, r) => (f + r) % 2 === 0;
    // board texture: does cell (i, j) carry a glyph, and is its square light
    function texture(i, j, h) {
      const light = lightSquare(Math.floor(i / sqC), Math.floor(j / sqR));
      return { light, drawn: (h % 100) < (light ? 58 : 24) };
    }

    // Find room left of the logo (and beside the terminal if the board reaches down
    // that far). Returns false when nothing of a useful size fits.
    function layout(g, ctx) {
      on = false;
      layerKey = '';
      if (g.W < 900) return false;
      const m = 28, gap = 44, labelW = 14;
      const mono = 'px "JetBrains Mono", ui-monospace, monospace';
      // two glyph sizes: 6px for roomy screens, 5px so laptops still get a board.
      // A piece needs at least 7 x 5 cells to stay recognisable.
      const candidates = [];
      for (const fs of [6, 5]) {
        ctx.font = '400 ' + fs + mono;
        const tcw = ctx.measureText('0').width, tlh = fs - 1;
        for (let r = fs === 6 ? 10 : 7; r >= (fs === 6 ? 7 : 6); r--) {
          candidates.push({ fs, cw: tcw, lh: tlh, sqR: r, sqC: Math.max(9, Math.round((r * tlh) / tcw)) });
        }
      }
      candidates.sort((a, b) => b.sqR * b.lh - a.sqR * a.lh);
      for (const cand of candidates) {
        const compact = cand.fs === 5;
        cw = cand.cw;
        lh = cand.lh;
        sqC = cand.sqC;
        sqR = cand.sqR;
        cols = sqC * 8;
        rows = sqR * 8;
        bw = cols * cw;
        bh = rows * lh;
        const top = Math.round(g.top + (compact ? 16 : 22));
        const below = compact ? 44 : 54;
        if (top + bh + below > g.H - m) continue;
        const besideTerm = top + bh + below > g.term.top - 10;
        const right = (besideTerm ? Math.min(g.term.left, g.logoL) : g.logoL) - gap;
        if (right - m < bw + labelW) continue;
        x0 = Math.round(m + (right - m - (bw + labelW)) / 2 + labelW);
        y0 = top;
        tFont = '400 ' + cand.fs + mono;
        pFont = '700 ' + cand.fs + mono;
        labelFont = '400 ' + (compact ? 8 : 9) + mono;
        capFont = '500 ' + (compact ? 10 : 11) + mono;
        capGap = compact ? [23, 37] : [28, 45];

        boxC = sqC - 2;
        boxR = sqR - 1;
        pieces = {};
        grids = {};
        for (const t of Object.keys(ART)) {
          pieces[t] = sampleArt(ART[t], boxC, boxR);
          const grid = new Float32Array(boxC * boxR);
          for (const c of pieces[t]) grid[c.j * boxC + c.i] = c.cov;
          grids[t] = grid;
        }
        // rain on about 40% of the columns: enough to read as rain, half the cost
        rain = Array.from({ length: cols }, (_, i) => {
          const h = hashCell(i + 211, 57);
          return { on: (h >>> 8) % 5 < 2, speed: 7 + (h % 9), phase: (h % 1000) / 1000, trail: 4 + (h % 5) };
        });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        layer = layer || document.createElement('canvas');
        layer.width = Math.ceil(bw * dpr);
        layer.height = Math.ceil(bh * dpr);
        lctx = layer.getContext('2d');
        lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        lctx.textBaseline = 'middle';
        on = true;
        return true;
      }
      return false;
    }

    function recolor(c) {
      col = c;
      colorVersion++;
    }

    const glyphAt = (h, t) => HEX[(h + ((t / 1700 + (h % 97) / 97) | 0)) & 15];
    const pieceStyle = (white, cov, boost) => (white
      ? col.palette[Math.min(5, (cov > 0.6 ? 4 : 3) + Math.round(boost))]
      : col.core[Math.min(3, (cov > 0.6 ? 1 : 0) + Math.round(boost * 2))]);

    function kingSquare(pos, white) {
      for (const [sq, pc] of pos) if (pc === (white ? 'K' : 'k')) return sq;
      return null;
    }

    // Bake squares and resting pieces into the layer. Rebuilt when the position,
    // highlight, colours or the slow glyph cycle change: a few times a second at most.
    function bake(state, now) {
      const epoch = reduceMotion ? 0 : Math.floor(now / 700);
      const key = state.pos + '|' + state.ply + '|' + state.hl + '|' + epoch + '|' + colorVersion;
      if (key === layerKey) return;
      layerKey = key;
      const t = epoch * 700;
      shown = new Map(positions[state.pos]);
      if (state.ply >= 0) {
        const ply = plies[state.ply];
        for (const [from] of ply.moves) shown.delete(from);
        if (ply.capture) shown.delete(ply.capture);
      }
      const hlSquares = new Set();
      let checkSq = null;
      if (state.hl >= 0) {
        const ply = plies[state.hl];
        for (const [from, to] of ply.moves) { hlSquares.add(from); hlSquares.add(to); }
        if (ply.check && state.ply < 0) checkSq = kingSquare(positions[state.pos], !ply.white);
      }

      lctx.clearRect(0, 0, bw, bh);
      lctx.font = tFont;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const f = Math.floor(i / sqC), r = Math.floor(j / sqR);
          const sq = FILES[f] + (8 - r);
          const pc = shown.get(sq);
          if (pc) {
            const li = i - f * sqC - 1, lj = j - r * sqR - 1;
            if (li >= 0 && lj >= 0 && li < boxC && lj < boxR && grids[pc.toLowerCase()][lj * boxC + li] > 0) continue;
          }
          const h = hashCell(i, j + 400);
          const lit = hlSquares.has(sq);
          const check = sq === checkSq;
          const light = lightSquare(f, r);
          const density = (light ? 58 : 24) + (lit || check ? 22 : 0);
          if (h % 100 >= density) continue;
          if (check) { lctx.fillStyle = col.core[light ? 2 : 1]; lctx.globalAlpha = 0.85; }
          else if (lit) { lctx.fillStyle = col.palette[light ? 3 : 2]; lctx.globalAlpha = 0.75; }
          else { lctx.fillStyle = col.palette[light ? 2 : 1]; lctx.globalAlpha = light ? 0.6 : 0.55; }
          lctx.fillText(light || lit || check ? glyphAt(h, t) : DOTS[h % 3], i * cw, j * lh + lh / 2);
        }
      }
      lctx.font = pFont;
      for (const [sq, pc] of shown) {
        const [f, r] = sqIndex(sq);
        const white = isWhite(pc);
        for (const c of pieces[pc.toLowerCase()]) {
          const i = f * sqC + 1 + c.i, j = r * sqR + 1 + c.j;
          lctx.fillStyle = pieceStyle(white, c.cov, 0);
          lctx.globalAlpha = Math.min(1, 0.45 + c.cov * 0.6);
          lctx.fillText(glyphAt(hashCell(i, j), t), i * cw, j * lh + lh / 2);
        }
      }
      lctx.globalAlpha = 1;
    }

    // a piece drawn live (moving or being captured), clearing the texture under it
    function drawPiece(ctx, pc, px, py, now, alpha, dropout, seed) {
      const white = isWhite(pc);
      ctx.font = pFont;
      for (const c of pieces[pc.toLowerCase()]) {
        const h = hashCell(c.i + seed, c.j + 31);
        if (dropout > 0 && (h % 100) / 100 < dropout) continue;
        const x = px + (1 + c.i) * cw, y = py + (1 + c.j) * lh;
        ctx.clearRect(x - 0.5, y, cw + 1, lh);
        ctx.fillStyle = pieceStyle(white, c.cov, 0.5);
        ctx.globalAlpha = alpha * Math.min(1, 0.5 + c.cov * 0.6);
        ctx.fillText(glyphAt(h, now), x, y + lh / 2);
      }
    }

    const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

    function draw(ctx, now, clock) {
      if (!on || !col.palette.length) return;
      const state = at(reduceMotion ? FINAL : now);
      bake(state, now);
      const a = state.alpha;

      ctx.globalAlpha = a;
      ctx.drawImage(layer, x0, y0, bw, bh);

      // rain down the files, brightening whatever it passes over
      if (!reduceMotion) {
        ctx.font = pFont;
        for (let i = 0; i < cols; i++) {
          const rn = rain[i];
          if (!rn.on) continue;
          const period = rows + rn.trail * 2;
          const head = ((clock * rn.speed + rn.phase * period) % period) - rn.trail;
          for (let d = 0; d < rn.trail; d++) {
            const j = Math.floor(head) - d;
            if (j < 0 || j >= rows) continue;
            const f = Math.floor(i / sqC), r = Math.floor(j / sqR);
            const pc = shown.get(FILES[f] + (8 - r));
            const li = i - f * sqC - 1, lj = j - r * sqR - 1;
            const cov = pc && li >= 0 && lj >= 0 && li < boxC && lj < boxR ? grids[pc.toLowerCase()][lj * boxC + li] : 0;
            const boost = 1 - d / rn.trail;
            const h = hashCell(i, j + 400);
            let style;
            if (cov > 0) style = pieceStyle(isWhite(pc), cov, 1 + boost);
            else {
              const tx = texture(i, j, h);
              if (!tx.drawn && d > 0) continue;
              style = col.palette[Math.min(5, (tx.light ? 2 : 1) + Math.round(boost * 2))];
            }
            const x = x0 + i * cw, y = y0 + j * lh;
            ctx.clearRect(x - 0.5, y, cw + 1, lh);
            ctx.fillStyle = style;
            ctx.globalAlpha = a * (0.55 + boost * 0.45);
            ctx.fillText(boost > 0.8 ? HEX[(h + ((now / 70) | 0)) & 15] : glyphAt(h, now), x, y + lh / 2);
          }
        }
      }

      // the ply in motion: the captured piece dissolves as the attacker arrives
      if (state.ply >= 0) {
        const ply = plies[state.ply];
        const before = positions[state.ply];
        const e = ease(state.p);
        if (ply.capture) {
          const [f, r] = sqIndex(ply.capture);
          const fadeP = Math.max(0, (state.p - 0.45) / 0.55);
          drawPiece(ctx, before.get(ply.capture), x0 + f * sqC * cw, y0 + r * sqR * lh, now, a * (1 - fadeP), fadeP, 977);
        }
        ply.moves.forEach(([from, to], n) => {
          const [ff, fr] = sqIndex(from);
          const [tf, tr] = sqIndex(to);
          const px = x0 + (ff + (tf - ff) * e) * sqC * cw;
          const py = y0 + (fr + (tr - fr) * e) * sqR * lh;
          drawPiece(ctx, before.get(from), px, py, now, a, 0, 101 + n * 53);
        });
      }

      // coordinates and the move just played
      ctx.globalAlpha = a * 0.8;
      ctx.font = labelFont;
      ctx.fillStyle = col.faint;
      ctx.textAlign = 'center';
      for (let f = 0; f < 8; f++) ctx.fillText(FILES[f], x0 + (f + 0.5) * sqC * cw, y0 + bh + 9);
      for (let r = 0; r < 8; r++) ctx.fillText(String(8 - r), x0 - 9, y0 + (r + 0.5) * sqR * lh);
      ctx.textAlign = 'left';
      ctx.font = capFont;
      ctx.globalAlpha = a;
      ctx.fillStyle = col.faint;
      ctx.fillText('# the opera game: morphy, paris 1858', x0, y0 + bh + capGap[0]);
      const ply = state.hl >= 0 ? plies[state.hl] : null;
      ctx.fillStyle = ply ? col.accent : col.faint;
      ctx.fillText(ply ? ply.san + (ply.mate ? '  checkmate' : '') : 'white to move', x0, y0 + bh + capGap[1]);
      ctx.globalAlpha = 1;
    }

    return { layout, recolor, draw, isOn: () => on };
  })();

  const horizon = (() => {
    const canvas = document.getElementById('horizon');
    const ctx = canvas.getContext('2d');
    const HEX = '0123456789abcdef';
    const LOW = '.:·';
    let W = 0, H = 0;
    let stars = [], sigil = [], rain = [], rows = 0, glow = null;
    let sFont = '', lFont = '';
    let palette = [], pinks = [], reds = [], glowRGB = [169, 139, 255];
    let img = null;
    let pulse = 0, clock = 0, lastDraw = 0, lastFrame = 0, rafId = 0;

    const parse = (hex) => {
      const v = hex.replace('#', '');
      return [0, 2, 4].map((o) => parseInt(v.slice(o, o + 2), 16));
    };
    const mix = (a, b, t) => {
      const A = parse(a), B = parse(b);
      return 'rgb(' + A.map((x, k) => Math.round(x + (B[k] - x) * t)).join(',') + ')';
    };

    function recolor() {
      const cs = getComputedStyle(document.body);
      const v = (n, d) => cs.getPropertyValue(n).trim() || d;
      const voidC = v('--void', '#07060d');
      const dim = v('--disk-dim', '#2e2356');
      const disk = v('--disk', '#a98bff');
      const hot = v('--disk-hot', '#f4efff');
      palette = [mix(voidC, dim, 0.75), dim, mix(dim, disk, 0.5), disk, mix(disk, hot, 0.5), hot];
      pinks = [mix(voidC, PINK, 0.5), mix(voidC, PINK, 0.8), PINK, mix(PINK, '#ffffff', 0.65)];
      reds = [mix(voidC, RED, 0.6), RED, mix(RED, '#ffffff', 0.25), mix(RED, '#ffffff', 0.7)];
      glowRGB = parse(disk);
      const core = v('--core', RED);
      chess.recolor({
        palette,
        core: [mix(voidC, core, 0.6), core, mix(core, '#ffffff', 0.3), mix(core, '#ffffff', 0.65)],
        faint: v('--faint', '#5f5a78'),
        muted: v('--muted', '#8e89a6'),
        accent: v('--accent', '#a98bff'),
      });
      if (reduceMotion) draw(performance.now());
    }

    function layout() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.textBaseline = 'middle';
      const small = W < 640;

      // sparse starfield over the whole page
      const sfs = small ? 10 : 12;
      sFont = sfs + 'px "JetBrains Mono", ui-monospace, monospace';
      ctx.font = sFont;
      const scw = Math.ceil(ctx.measureText('0').width);
      const sch = Math.round(sfs * 1.3);
      stars = [];
      for (let j = 0; j * sch < H; j++) {
        for (let i = 0; i * scw < W; i++) {
          const h = hashCell(i, j);
          if (h % 89 === 0) stars.push({ x: i * scw, y: j * sch + sch / 2, h });
        }
      }

      sigil = [];
      glow = null;
      const term = document.querySelector('.term').getBoundingClientRect();
      const above = (document.querySelector('.wire') || document.querySelector('.topbar')).getBoundingClientRect().bottom;
      let logoL = W / 2 - 100, logoR = W / 2 + 100;
      if (img) {
        // size the logo so its eyes sit just above the terminal, horn in the open
        const lfs = small ? 7 : 8;
        lFont = '600 ' + lfs + 'px "JetBrains Mono", ui-monospace, monospace';
        ctx.font = lFont;
        const lcw = ctx.measureText('0').width;
        const lch = Math.round(lfs * 1.15);
        const eyeY = term.top - 4;
        let lh = (eyeY - above - 6) / LOGO_EYE_LINE;
        lh = Math.max(110, Math.min(lh, H * 0.9));
        const lw = lh * img.naturalWidth / img.naturalHeight;
        const cols = Math.max(8, Math.round(lw / lcw));
        rows = Math.max(12, Math.round(lh / lch));
        const x0 = Math.round(W / 2 - (cols * lcw) / 2);
        const y0 = eyeY - LOGO_EYE_LINE * rows * lch;
        sigil = sampleLogo(img, cols, rows).map((c) => ({
          ...c,
          x: x0 + c.i * lcw,
          y: y0 + c.j * lch + lch / 2,
          h: hashCell(c.i + 7, c.j + 13),
        }));
        rain = Array.from({ length: cols }, (_, i) => {
          const h = hashCell(i, 99);
          return { speed: 6 + (h % 9), phase: (h % 1000) / 1000, trail: 4 + (h % 6) };
        });
        glow = { x: W / 2, y: y0 + rows * lch * 0.42, r: rows * lch * 0.62 };
        logoL = x0;
        logoR = x0 + cols * lcw;
      }
      // the open space either side of the logo: the board on the left, quotes on the right
      const geom = { W, H, top: above, term, logoL, logoR };
      chess.layout(geom, ctx);
      ctx.textBaseline = 'middle';
      quotes.place(geom);
      draw(performance.now());
    }

    function draw(now) {
      const dt = Math.min(0.1, Math.max(0, (now - lastDraw) / 1000));
      lastDraw = now;
      clock += dt * (1 + pulse * 2);
      ctx.clearRect(0, 0, W, H);

      ctx.font = sFont;
      ctx.fillStyle = palette[2];
      for (const s of stars) {
        ctx.globalAlpha = 0.35 + 0.3 * Math.sin(now * 0.0013 + s.h);
        ctx.fillText(LOW[(s.h + ((now / 1400) | 0)) % 3], s.x, s.y);
      }
      ctx.globalAlpha = 1;
      if (sigil.length) drawSigil(now);
      chess.draw(ctx, now, clock);
    }

    function drawSigil(now) {
      if (glow) {
        const g = ctx.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, glow.r);
        g.addColorStop(0, 'rgba(' + glowRGB.join(',') + ',' + (0.13 + pulse * 0.08).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + glowRGB.join(',') + ',0)');
        ctx.fillStyle = g;
        ctx.fillRect(glow.x - glow.r, glow.y - glow.r, glow.r * 2, glow.r * 2);
      }

      ctx.font = lFont;
      for (const c of sigil) {
        const r = rain[c.i];
        const period = rows + r.trail * 2;
        const head = ((clock * r.speed + r.phase * period) % period) - r.trail;
        const d = head - c.j;
        const boost = reduceMotion ? 0 : (d >= 0 && d < r.trail ? 1 - d / r.trail : 0);
        let style;
        if (c.kind === 'eye') style = reds[Math.min(3, 1 + Math.round(boost * 2))];
        else if (c.kind === 'horn') style = pinks[Math.min(3, 1 + Math.round(c.level) + Math.round(boost * 1.5))];
        else style = palette[Math.min(5, 2 + Math.round(c.level * 2) + Math.round(boost * 2))];
        ctx.fillStyle = style;
        ctx.globalAlpha = Math.min(1, 0.4 + c.cov * 0.7) * (0.88 + pulse * 0.12);
        const glyph = boost > 0.8
          ? HEX[(c.h + ((now / 70) | 0)) & 15]
          : HEX[(c.h + ((now / 1700 + (c.h % 97) / 97) | 0)) & 15];
        ctx.fillText(glyph, c.x, c.y);
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      rafId = requestAnimationFrame(loop);
      if (now - lastFrame < 50) return; // ~20fps is plenty for glyphs
      lastFrame = now;
      pulse *= 0.9;
      draw(now);
    }

    function kick(amount) {
      pulse = Math.min(1, pulse + amount);
    }

    let resizeTimer = 0;
    function onResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { layout(); updateSize(); }, 120);
    }

    function start() {
      recolor();
      layout();
      logoReady.then((loaded) => { img = loaded; layout(); }).catch(() => {});
      window.addEventListener('resize', onResize);
      if (!reduceMotion) rafId = requestAnimationFrame(loop);
    }

    return { start, layout, recolor, kick, stop: () => cancelAnimationFrame(rafId) };
  })();

  /* ================================================================
     quotes: fortune(6) in the open space right of the logo. The
     quotes are word for word; the hacking angle is only the comment.
  ================================================================ */

  const QUOTES = [
    { q: 'All warfare is based on deception.',
      by: 'Sun Tzu, The Art of War', note: 'phishing has worked for 2,500 years.' },
    { q: 'Speak, friend, and enter.',
      by: 'J.R.R. Tolkien, The Fellowship of the Ring', note: 'the password was in the hint.' },
    { q: 'I admit that twice two makes four is an excellent thing, but if we are to give everything its due, twice two makes five is sometimes a very charming thing too.',
      by: 'Fyodor Dostoevsky, Notes from Underground', note: 'fuzzing: send the parser what it never expected.' },
    { q: 'Experience never errs; it is only your judgments that err.',
      by: 'Leonardo da Vinci, Notebooks', note: 'scanners guess. an exploit proves.' },
    { q: 'To secure ourselves against defeat lies in our own hands, but the opportunity of defeating the enemy is provided by the enemy himself.',
      by: 'Sun Tzu, The Art of War', note: 'attackers rarely make the hole. they find yours.' },
    { q: 'Even the very wise cannot see all ends.',
      by: 'J.R.R. Tolkien, The Fellowship of the Ring', note: 'there is always a zero-day nobody planned for.' },
    { q: 'Above all, don\'t lie to yourself.',
      by: 'Fyodor Dostoevsky, The Brothers Karamazov', note: 'a clean scan is not a secure system.' },
    { q: 'Iron rusts from disuse; stagnant water loses its purity and in cold weather becomes frozen; even so does inaction sap the vigour of the mind.',
      by: 'Leonardo da Vinci, Notebooks', note: 'so does an unpatched server.' },
    { q: 'If you know the enemy and know yourself, you need not fear the result of a hundred battles.',
      by: 'Sun Tzu, The Art of War', note: 'map your attack surface before someone else does.' },
    { q: 'One Ring to rule them all.',
      by: 'J.R.R. Tolkien, The Fellowship of the Ring', note: 'every network has one. it is called domain admin.' },
    { q: 'To go wrong in one\'s own way is better than to go right in someone else\'s.',
      by: 'Fyodor Dostoevsky, Crime and Punishment', note: 'checklists find the known bugs. curiosity finds the rest.' },
    { q: 'Wisdom is the daughter of experience.',
      by: 'Leonardo da Vinci, Notebooks', note: 'every finding starts as a failed attempt.' },
    { q: 'Not all those who wander are lost.',
      by: 'J.R.R. Tolkien, The Fellowship of the Ring', note: 'recon looks like wandering until it finds the way in.' },
  ];

  const quotes = (() => {
    const box = document.getElementById('quotes');
    const full = document.getElementById('q-full');
    const typed = document.getElementById('q-typed');
    const by = document.getElementById('q-who');
    const note = document.getElementById('q-note');
    let idx = Math.floor(Math.random() * QUOTES.length);
    let timer = 0, paused = false, running = false;

    // waits that stand still while the reader hovers it or the tab is hidden
    function later(fn, ms) {
      clearTimeout(timer);
      timer = setTimeout(() => (paused || document.hidden ? later(fn, 250) : fn()), ms);
    }

    function render(q, chars) {
      full.textContent = q.q;
      typed.textContent = q.q.slice(0, chars);
      by.textContent = '-- ' + q.by;
      note.textContent = '# ' + q.note;
    }

    function show() {
      const q = QUOTES[idx];
      if (reduceMotion) {
        render(q, q.q.length);
        box.classList.add('done');
        return;
      }
      box.classList.remove('done', 'leaving');
      render(q, 0);
      let n = 0;
      const type = () => {
        n = Math.min(q.q.length, n + 1 + (Math.random() < 0.3 ? 1 : 0));
        typed.textContent = q.q.slice(0, n);
        if (n < q.q.length) later(type, 22 + Math.random() * 30);
        else later(() => {
          box.classList.add('done');
          later(() => {
            box.classList.add('leaving');
            later(() => { idx = (idx + 1) % QUOTES.length; show(); }, 450);
          }, 6500 + q.q.length * 30);
        }, 250);
      };
      later(type, 400);
    }

    // The mirror of the board: the right gutter beside the terminal, level with the
    // board, or on narrower screens the band right of the logo above the terminal.
    // Each spot takes the largest size where the longest quote fits; hidden if none.
    function place(g) {
      if (!box) return;
      const m = 28, gap = 44;
      const top = Math.round(g.top + 22);
      const spots = [
        { left: Math.max(g.term.right, g.logoR) + gap, maxW: 460, room: g.H - m - top },
        { left: g.logoR + gap, maxW: 540, room: g.term.top - 16 - top },
      ];
      let fits = false;
      if (g.W >= 900) {
        box.hidden = false;
        const keep = [typed.textContent, by.textContent, note.textContent, box.className];
        const longest = QUOTES.reduce((a, b) => (b.q.length > a.q.length ? b : a));
        render(longest, longest.q.length);
        box.classList.add('done');
        for (const spot of spots) {
          const region = Math.floor(g.W - m - spot.left);
          const width = Math.min(spot.maxW, region);
          if (width < 280 || spot.room < 110) continue;
          box.style.width = width + 'px';
          for (const size of [17, 15.5, 14, 13]) {
            box.style.setProperty('--q-size', size + 'px');
            if (box.scrollHeight <= spot.room) { fits = true; break; }
          }
          if (fits) {
            const left = Math.round(spot.left + (region - width) / 2);
            Object.assign(box.style, { left: left + 'px', top: top + 'px' });
            break;
          }
        }
        [typed.textContent, by.textContent, note.textContent, box.className] = keep;
        full.textContent = QUOTES[idx].q;
      }
      box.hidden = !fits;
      if (fits && !running) { running = true; show(); }
    }

    if (box) {
      box.addEventListener('pointerenter', () => { paused = true; });
      box.addEventListener('pointerleave', () => { paused = false; });
    }
    return { place };
  })();

  /* ================================================================
     start
  ================================================================ */

  try {
    const saved = localStorage.getItem('ouc-theme');
    if (saved === 'violet' || saved === 'crimson') document.body.dataset.theme = saved;
  } catch (e) { /* storage unavailable */ }

  horizon.start();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { horizon.layout(); updateSize(); });
  }
  tickClock();
  setInterval(tickClock, 15000);
  updateSize();
  const uptimeEl = document.querySelector('.tmux .uptime');
  if (uptimeEl) uptimeEl.textContent = 'up ' + YEARS + 'y';
  startWire();

  if (reduceMotion) {
    bootIdx = BOOT.length;
    BOOT.forEach((b) => line(b));
    finishBoot();
  } else {
    bootTimer = setTimeout(bootStep, 250);
  }
})();
