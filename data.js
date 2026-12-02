/* Site content, shared by the terminal (main.js) and the CV page (cv.html).
   cv.html is generated from this file: after editing, run  node tools/build-cv.mjs  */
window.OUC = {
  LINKS: {
    linkedin: 'https://www.linkedin.com/in/vuk-markovic-3103a9420/',
    youtube: 'https://www.youtube.com/@OffensiveUnicornCrew',
    github: 'https://github.com/Wh1teHatUn1c0rn',
    email: 'offensiveunicorncrew@pm.me',
    vault: 'https://drive.google.com/file/d/1RcRCpwubwTGDb-FC4cBvHUrWiIF47Rpv/view?usp=sharing',
    site: 'https://www.offsecvukmarkovic.com/',
  },

  PROFILE: {
    name: 'Vuk Marković',
    crew: 'Offensive Unicorn Crew',
    title: 'Application Security Engineer and Penetration Tester',
    role: 'application security engineer, penetration tester, redops, content creator',
    now: 'IT Security Engineer at cadooz GmbH',
    focus: 'web, network and api pentesting, appsec, social engineering, cloud security',
    city: 'Belgrade',
    country: 'Serbia',
    countryCode: 'RS',
    motto: 'hack to secure',
    // the CV's summary
    summary: 'I break into web applications, networks and infrastructure for a living, so attackers don’t get there first. At cadooz GmbH I run penetration tests and look after the defenses they are aimed at; outside work I mentor people learning security from scratch and build open source security tools.',
  },

  // [year, month], month 0-based: IT since Jan 2016, security since Jan 2018, offensive since Dec 2020
  SINCE: { it: [2016, 0], security: [2018, 0], offensive: [2020, 11] },

  // the about page, one paragraph each
  ABOUT: [
    'I break into web applications, networks and infrastructure for a living, so attackers don\'t get there first. Right now I\'m an IT security engineer at cadooz GmbH. I run web application and infrastructure penetration tests there, and I look after the defenses those tests are aimed at: the WAF and servers, vulnerability and code scanning with Qualys and SonarQube, detection with QRadar, Graylog and Darktrace, and endpoint and web security with Trend Micro, Zscaler and ThreatAware.',
    'I came up through the infrastructure. I started on a help desk in 2016, moved into system and network administration, and spent 2018 to 2020 as a cyber security analyst. Knowing how networks are built and run is still the foundation of how I attack them.',
    'Since 2020 my work has been offensive. As an ethical hacker on the red team at Zoneman, I handled recon, user enumeration, network scanning, sniffing and phishing campaigns, and wrote client reports. As a penetration tester at ExamRoom.AI, I tested web applications, network infrastructure and AWS, ran monthly phishing and social engineering exercises, wrote security architecture and policy, and mentored junior testers.',
    'Outside work I mentor people learning security from scratch, build open source tooling like the ColdLight assessment framework, and publish as Offensive Unicorn Crew. The aim stays the same: hack to secure.',
  ],

  // what the red and blue sides of the work cover
  SIDES: {
    red: 'web application, api and infrastructure pentesting, social engineering, osint',
    blue: 'waf, siem and edr, vulnerability management, security policy, awareness training',
  },

  EDUCATION: [{ school: 'Singidunum University', field: 'Software and Data Engineering' }],

  TRAINING: 'TryHackMe, TCM Security, Burp Suite Academy, Splunk, GNS3, the Intigriti bug bounty program, and home labs every day.',

  STACK: [
    ['offense', ['kali-linux', 'metasploit', 'nmap', 'burp-suite', 'owasp-zap', 'nessus', 'wireshark', 'postman', 'swagger', 'putty']],
    ['defense', ['waf', 'qradar', 'graylog', 'darktrace', 'trend-micro', 'zscaler', 'threataware', 'crowdstrike-falcon', 'splunk', 'misp', 'snort', 'qualys', 'tenable', 'solarwinds', 'sonarqube']],
    ['cloud', ['aws', 'azure', 'cloudflare', 'docker', 'terraform', 'ansible']],
    ['systems', ['active-directory', 'windows', 'ubuntu', 'debian', 'centos', 'red-hat', 'raspberry-pi', 'cisco', 'apache', 'vpn']],
    ['code', ['python', 'bash', 'powershell', 'javascript', 'jquery', 'django', 'graphql']],
    ['data', ['mysql', 'mssql', 'mongodb', 'oracle', 'elasticsearch']],
    ['workflow', ['git', 'github', 'gitlab', 'jira', 'confluence', 'sanity']],
  ],

  // Skill matrix. level: 1 learning, 2 working, 3 solid, 4 advanced, 5 expert.
  // work / cert / code / teach: where the skill has been put to use.
  SKILL_MATRIX: [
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
  ],

  EXPERIENCE: [
    {
      when: 'dec 2023 – now',
      role: 'IT Security Engineer',
      org: 'cadooz GmbH, remote',
      highlight: true,   // on the CV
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
      highlight: true,   // on the CV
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
      highlight: true,   // on the CV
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
      highlight: true,   // on the CV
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
  ],

  INTERVIEWS: [
    ['Pentest-Tools.com: Offensive security pros share how ChatGPT impacts their work',
      'https://pentest-tools.com/blog/offensive-security-pros-chatgpt-impact-work'],
  ],

  CERTS: [
    'Linux Foundation: Developing Secure Software (LFD121)',
    'CompTIA PenTest+ (TryHackMe)',
    'EC-Council CodeRed: EHE, DFE, NDE, OSINT T2',
    'API University: API Penetration Testing',
    'HackerRank: Problem Solving (Advanced)',
  ],

  ASSESSMENTS: 'web application, network, database, physical and APT assessments; ISO 27001, PCI DSS, HIPAA, SOC 1 and SOC 2 audits; blockchain; code analysis; security architecture and policies',

  PROJECTS: [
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
      what: 'Subdomain takeover hunter: certificate transparency discovery, DNS-over-HTTPS resolution, wildcard filtering, 76 service fingerprints and dangling NS delegation checks.',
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
  ],

  // how mentoring runs, as two mentees described it in their letters
  MENTORING_HOW: [
    'I start with where you are: what you already know, and how you think through real-life scenarios.',
    'Basics first. Hardware and software come before hacking.',
    'Then I build a curriculum around your goals, interests, learning style and pace, split into milestones.',
    'We meet regularly, often for a few hours: a recap of the last session, then new material, mixing theory with practical exercises and quizzes.',
    'You rarely get a straight answer. You work it out yourself, and that is the point.',
  ],

  // Excerpts from reference letters, word for word. Contact details stay off the site.
  RECOMMENDATIONS: [
    {
      who: 'Marko Jankovic',
      role: 'HR Manager, ExamRoom.AI',
      note: 'reference letter',
      quote: [
        'Vuk is an extraordinary expert able to give you a solution you never thought of!',
        'He can communicate the smallest technical details to engineers and the big picture to business leads.',
        'He definitely leads by example.',
      ],
      // the whole letter, word for word (greeting, sign-off and contact details left out)
      letter: [
        'Vuk is an extraordinary expert able to give you a solution you never thought of!',
        'He is a great pentest engineer in security that has a wide range of skills, deep knowledge in many technical fields as well as a managerial and entrepreneurial mind. Man of engineers/security/developers/managers/ business vision. He has a congenial approach when communicating with people and understands the business’s aesthetic side. He can communicate the smallest technical details to engineers and the big picture to business leads. He is the only pentest engineer I know who is the first in the office and the last to leave. He definitely leads by example. I highly recommend Vuk to any company or initiative that wants to go to the next level. Most of all, It is a pleasure to work with him.',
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
      // the whole letter, word for word (greeting, sign-off and contact details left out)
      letter: [
        'I’m quite pleased to have the opportunity to write this letter, as there is no one more deserving of it than Vuk. I met him in November 2022, when he took me under his wing and selflessly started teaching me everything he knows.',
        'When we met and I expressed my interest in getting into the Cyber Security space, he first assessed my level of general knowledge within the IT industry. As he always says, one must always cover the basics first. He also examined the way I think through examples of real-life scenarios. Finally, he created a curriculum tailored to my interests, career goals, learning style, and pace. This kind of individual approach is probably something that I appreciate the most about our classes.',
        'Once we divided my learning path into actionable milestones, we started meeting on a regular basis, and he makes an effort to have our sessions last for several hours if needed. And not one second of it is boring! There is a lot of theory to cover when you’re just a beginner, but it is also mixed with practical exercises, quizzes, presentations, and fun facts. He also allows me to modify the pace and the content of our sessions as needed, depending on where I got stuck or what peaked my interest the most. But what I find most helpful are moments where he makes me think and get creative. It’s OK not to know some things, but in most cases you won’t just get a straight answer. He will make you get to it yourself, and without fail, you will.',
        'I already started applying for junior-level positions across the industry. I even got several different assignments at my current job related to Data Protection and Compliance. We surpassed a couple of my milestones already, in a seemingly very short amount of time.',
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
      // the whole letter, word for word (greeting, sign-off and contact details left out)
      letter: [
        'I first met Vuk about 10 years ago. We had a common interest in computer science and programming languages. Vuk had exceptional commitment and willingness to learn about new things and technologies and that is still ongoing.',
        'Recently I expressed interest in cybersecurity and Vuk agreed on becoming my mentor. As someone who enrolled in a computer science program at university, I can say that I know a lot about modern technology, however Vuk’s approach as mentor is phenomenal. He explained how every detail is important and how crucial it is to know both hardware and software before getting seriously into this topic. We have several hours long session every week, where we make a recap of everything that I learnt so far after which we build up new knowledge and exposure to technologies used in cybersecurity. What I think is the most efficient method of teaching that Vuk is practicing is that he is letting me make my own conclusion and to figure out the logic behind something by myself.',
        'I find Vuk’s teaching very beneficial to me as I am confident that with each new week my skills are exponentially increasing, and confidence and interest are growing bigger. Methodology and materials used, combined with carefully picked topics that are to be covered is what outshines other learning courses I have tried so far. Not only that he is able to transfer his knowledge adequately, but he is also able to inspire me to think as a cybersecurity professional which I believe is imperative in professions like this.',
        'With a lot of patience and devotion, Vuk’s approach to teaching matters that he knows very well is exceptional. There is no doubt that Vuk’s level of professionalism and knowledge in this industry would be very useful to whoever is following his tracks as he is always willing to help and provide support to those who need advice or assistance.',
      ],
    },
  ],

  // the mentoring program, in the order the CV lists it
  MENTORING: [
    'networking',
    'linux and windows administration',
    'devops fundamentals',
    'python programming',
    'hands-on hacking and cyber security',
    'data protection and compliance',
  ],
};
