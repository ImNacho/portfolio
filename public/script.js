// Terminal typing effect
  const terminalLines = {
    es: [
      { p: '$ ', t: 'whoami', out: false },
      { p: '', t: 'hernan-mendoza — Desarrollador Junior', out: true },
      { p: '$ ', t: 'echo $STACK', out: false },
      { p: '', t: 'JavaScript · TypeScript · React · Node.js · Python', out: true },
      { p: '$ ', t: 'cat status.txt', out: false },
      { p: '', t: 'Disponible para nuevos proyectos ✓', out: true },
    ],
    en: [
      { p: '$ ', t: 'whoami', out: false },
      { p: '', t: 'hernan-mendoza — Junior Developer', out: true },
      { p: '$ ', t: 'echo $STACK', out: false },
      { p: '', t: 'JavaScript · TypeScript · React · Node.js · Python', out: true },
      { p: '$ ', t: 'cat status.txt', out: false },
      { p: '', t: 'Available for new projects ✓', out: true },
    ]
  };
  const body = document.getElementById('terminalBody');
  let li = 0, ci = 0, terminalTimer = null;

  function typeLine(lines){
    if(li >= lines.length){
      const cur = document.createElement('span');
      cur.className = 'cursor';
      body.appendChild(cur);
      return;
    }
    const { p, t, out } = lines[li];
    const div = document.createElement('div');
    div.className = 'line';
    const promptSpan = document.createElement('span');
    promptSpan.className = out ? 'out' : 'prompt';
    div.appendChild(promptSpan);
    body.appendChild(div);

    if(out){
      promptSpan.textContent = t;
      li++; ci = 0;
      terminalTimer = setTimeout(() => typeLine(lines), 260);
      return;
    }
    promptSpan.textContent = p;
    const textNode = document.createTextNode('');
    div.appendChild(textNode);

    function typeChar(){
      if(ci < t.length){
        textNode.textContent += t[ci];
        ci++;
        terminalTimer = setTimeout(typeChar, 32);
      } else {
        li++; ci = 0;
        terminalTimer = setTimeout(() => typeLine(lines), 200);
      }
    }
    typeChar();
  }
  function restartTerminal(lang){
    clearTimeout(terminalTimer);
    body.innerHTML = '';
    li = 0; ci = 0;
    terminalTimer = setTimeout(() => typeLine(terminalLines[lang] || terminalLines.es), 400);
  }
  restartTerminal('es');

  // Scroll reveal
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  function observeReveal(root = document){
    root.querySelectorAll('.reveal').forEach(el => io.observe(el));
  }
  observeReveal();

  // Project card mouse glow / tilt
  function bindProjectTilt(root = document){
    root.querySelectorAll('.project-card').forEach(card => {
      if(card.dataset.tiltBound) return;
      card.dataset.tiltBound = 'true';
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--x', x + 'px');
        card.style.setProperty('--y', y + 'px');
        const rx = ((y / rect.height) - .5) * -8;
        const ry = ((x / rect.width) - .5) * 8;
        card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(700px) rotateX(0) rotateY(0) translateY(0)';
      });
    });
  }
  bindProjectTilt();

  // ---------- GitHub projects (auto-loaded) ----------
  const GITHUB_USERNAME = 'ImNacho';
  const projectGrid = document.getElementById('projectGrid');
  function initialsFrom(name){
    const parts = name.replace(/[-_]/g, ' ').split(' ').filter(Boolean);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase();
  }
  function formatRepoName(name){
    return name.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }
  async function loadGithubProjects(){
    if(!projectGrid || !GITHUB_USERNAME) return;
    try{
      const res = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`);
      if(!res.ok) return; // keep static fallback cards
      const repos = await res.json();
      if(!Array.isArray(repos) || repos.length === 0) return;

      const filtered = repos
        .filter(r => !r.fork && !r.private)
        .sort((a, b) => (b.stargazers_count - a.stargazers_count) || (new Date(b.updated_at) - new Date(a.updated_at)))
        .slice(0, 6);

      if(filtered.length === 0) return;

      const noDescText = currentLang === 'en' ? 'No description provided yet.' : 'Todavía sin descripción.';
      projectGrid.innerHTML = filtered.map((repo, i) => {
        const tags = (repo.topics && repo.topics.length ? repo.topics.slice(0, 3) : [repo.language].filter(Boolean));
        const tagsHtml = tags.map(t => `<span class="tag">${t}</span>`).join('');
        const num = String(i + 1).padStart(2, '0');
        return `
        <div class="project-card reveal">
          <div class="project-icon">${initialsFrom(repo.name)}</div>
          <span class="project-num">${num}</span>
          <h3>${formatRepoName(repo.name)}</h3>
          <p>${repo.description ? repo.description : noDescText}</p>
          <div class="tag-row">${tagsHtml}</div>
          <a href="${repo.html_url}" target="_blank" class="project-link">github.com/${GITHUB_USERNAME}/${repo.name} →</a>
        </div>`;
      }).join('');

      observeReveal(projectGrid);
      bindProjectTilt(projectGrid);
    } catch(err){
      // network blocked or API unreachable: silently keep the static fallback cards
    }
  }
  loadGithubProjects();

  // Scroll progress bar
  const progressBar = document.getElementById('scrollProgress');
  function updateProgress(){
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    progressBar.style.width = scrolled + '%';
  }
  document.addEventListener('scroll', updateProgress);
  updateProgress();

  // Nav active link on scroll
  const navLinks = document.querySelectorAll('.nav-links a');
  const sections = [...navLinks].map(a => document.querySelector(a.getAttribute('href')));
  function updateActiveNav(){
    let current = sections[0];
    sections.forEach(sec => {
      if(sec && window.scrollY >= sec.offsetTop - 140) current = sec;
    });
    navLinks.forEach(a => a.classList.toggle('active', current && a.getAttribute('href') === '#' + current.id));
  }
  document.addEventListener('scroll', updateActiveNav);
  updateActiveNav();

  // Animated counters
  const counters = document.querySelectorAll('.stat b');
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.target);
      const suffix = el.dataset.suffix || '';
      const duration = 1200;
      const start = performance.now();
      function step(now){
        const progress = Math.min((now - start) / duration, 1);
        const value = Math.floor(progress * target);
        el.textContent = value + suffix;
        if(progress < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      }
      requestAnimationFrame(step);
      counterIO.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(el => counterIO.observe(el));

  // Timeline fill line
  const timelineEl = document.getElementById('timeline');
  if(timelineEl){
    const timelineIO = new IntersectionObserver((entries) => {
      entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); timelineIO.unobserve(e.target); } });
    }, { threshold: 0.2 });
    timelineIO.observe(timelineEl);
  }

  // Back to top button
  const backToTop = document.getElementById('backToTop');
  document.addEventListener('scroll', () => {
    backToTop.classList.toggle('show', window.scrollY > 600);
  });
  backToTop.addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top:0, behavior:'smooth' }); });

  // Contact chat
  const chatBody = document.getElementById('chatBody');
  const chatScripts = {
    es: [
      "¡Hola! 👋 Soy Hernan.",
      "Gracias por llegar hasta acá. Contame en qué proyecto estás pensando y te respondo apenas lo lea.",
    ],
    en: [
      "Hey! 👋 I'm Hernan.",
      "Thanks for scrolling this far. Tell me about your project and I'll get back to you as soon as I read it.",
    ]
  };
  let chatIndex = 0;
  function showTyping(cb){
    const t = document.createElement('div');
    t.className = 'typing-indicator';
    t.innerHTML = '<span></span><span></span><span></span>';
    chatBody.appendChild(t);
    chatBody.scrollTop = chatBody.scrollHeight;
    setTimeout(() => { t.remove(); cb(); }, 700 + Math.random()*400);
  }
  function addBubble(text, who){
    const b = document.createElement('div');
    b.className = 'bubble ' + who;
    b.textContent = text;
    chatBody.appendChild(b);
    chatBody.scrollTop = chatBody.scrollHeight;
  }
  function playChatScript(){
    const script = chatScripts[currentLang] || chatScripts.es;
    if(chatIndex >= script.length) return;
    showTyping(() => {
      addBubble(script[chatIndex], 'bot');
      chatIndex++;
      setTimeout(playChatScript, 500);
    });
  }
  const chatIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if(e.isIntersecting){ setTimeout(playChatScript, 300); chatIO.unobserve(e.target); }
    });
  }, { threshold: 0.4 });
  if(chatBody) chatIO.observe(chatBody);

  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');

  // ---------- FAQ auto-answers ----------
  const faqRules = [
    {
      keywords: ['twitter', 'x.com', ' x ', 'tu x'],
      es: 'Mi X (Twitter) es @hernanmendoza_dev → https://x.com/hernanmendoza_dev',
      en: "My X (Twitter) is @hernanmendoza_dev → https://x.com/hernanmendoza_dev"
    },
    {
      keywords: ['instagram', 'insta'],
      es: 'Mi Instagram es @hernanmendoza.dev → https://instagram.com/hernanmendoza.dev',
      en: 'My Instagram is @hernanmendoza.dev → https://instagram.com/hernanmendoza.dev'
    },
    {
      keywords: ['linkedin'],
      es: 'Acá está mi LinkedIn → https://linkedin.com/in/hernanmendoza-dev',
      en: 'Here’s my LinkedIn → https://linkedin.com/in/hernanmendoza-dev'
    },
    {
      keywords: ['github', 'repos', 'repositorio'],
      es: 'Mi GitHub es @ImNacho → https://github.com/ImNacho, ahí están mis proyectos.',
      en: "My GitHub is @ImNacho → https://github.com/ImNacho, that's where my projects live."
    },
    {
      keywords: ['whatsapp', 'teléfono', 'telefono', 'número', 'numero', 'celular', 'phone', 'number', 'cell'],
      es: 'No comparto mi número directamente acá, pero escribime por WhatsApp y te respondo rápido → https://wa.me/5491100000000',
      en: "I don't share my number directly here, but message me on WhatsApp and I'll reply fast → https://wa.me/5491100000000"
    },
    {
      keywords: ['email', 'correo', 'mail'],
      es: 'Mi email es hernan.mendoza.dev@email.com ✉️',
      en: 'My email is hernan.mendoza.dev@email.com ✉️'
    },
    {
      keywords: ['cv', 'currículum', 'curriculum', 'resume', 'resumé'],
      es: 'Tenés el botón "Descargar CV" arriba en el inicio, o en la sección de Experiencia 📄',
      en: 'You can find the "Download CV" button up in the hero section, or in the Experience section 📄'
    },
    {
      keywords: ['experiencia', 'trabajaste', 'trabajado', 'experience', 'worked'],
      es: 'Tengo cerca de un año de experiencia como desarrollador junior, con un paso previo como practicante — todo el detalle está en la sección de Experiencia 👇',
      en: "I've got about a year of experience as a junior developer, plus an internship before that — full details are in the Experience section 👇"
    },
    {
      keywords: ['skills', 'tecnologías', 'tecnologias', 'stack', 'lenguajes', 'technologies', 'tech stack'],
      es: 'Trabajo sobre todo con JavaScript/TypeScript, React y Node.js, con nociones de Python. Podés ver todo el stack en la sección "Con qué trabajo" 🛠️',
      en: 'I mainly work with JavaScript/TypeScript, React and Node.js, with some Python. Check the "What I work with" section for the full stack 🛠️'
    },
    {
      keywords: ['idiomas', 'inglés', 'ingles', 'languages', 'english', 'speak'],
      es: 'Hablo español nativo e inglés nivel B2 — más detalle en la sección de Idiomas 🌐',
      en: 'I speak native Spanish and English at a B2 level — more detail in the Languages section 🌐'
    },
    {
      keywords: ['dónde vives', 'donde vives', 'ubicación', 'ubicacion', 'de dónde', 'de donde', 'location', 'where are you', 'where do you live'],
      es: 'Soy de Montería, Córdoba, Colombia 🇨🇴',
      en: "I'm from Montería, Córdoba, Colombia 🇨🇴"
    },
    {
      keywords: ['disponible', 'disponibilidad', 'available', 'availability', 'freelance'],
      es: 'Sí, estoy disponible para nuevos proyectos y oportunidades — contame más sobre el tuyo 🙌',
      en: "Yes, I'm available for new projects and opportunities — tell me more about yours 🙌"
    },
  ];
  function findFaqAnswer(message){
    const text = message.toLowerCase();
    for(const rule of faqRules){
      if(rule.keywords.some(k => text.includes(k))){
        return currentLang === 'en' ? rule.en : rule.es;
      }
    }
    return null;
  }

  if(chatForm){
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = chatInput.value.trim();
      if(!msg) return;
      addBubble(msg, 'me');
      chatInput.value = '';
      const sendBtn = chatForm.querySelector('.chat-send');
      if(sendBtn) burstConfetti(sendBtn);

      const faqAnswer = findFaqAnswer(msg);
      if(faqAnswer){
        showTyping(() => addBubble(faqAnswer, 'bot'));
        return;
      }

      showTyping(() => {
        const replyText = currentLang === 'en'
          ? "Got it! I'll reply by email soon, or open your mail client right now 👇"
          : "¡Recibido! Te contesto por mail en breve, o abrí tu cliente de correo ahora mismo 👇";
        addBubble(replyText, 'bot');
        const mailBubble = document.createElement('a');
        const subject = currentLang === 'en' ? 'Contact from the portfolio' : 'Contacto desde el portfolio';
        mailBubble.href = `mailto:hernan.mendoza.dev@email.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(msg)}`;
        mailBubble.className = 'bubble bot';
        mailBubble.style.color = 'var(--accent)';
        mailBubble.style.cursor = 'pointer';
        mailBubble.textContent = currentLang === 'en' ? '✉ Open my email with this message' : '✉ Abrir mi correo con este mensaje';
        chatBody.appendChild(mailBubble);
        chatBody.scrollTop = chatBody.scrollHeight;
      });
    });
  }

  // Copy buttons (email + WhatsApp)
  const checkSVG = '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
  function setupCopyButton(id, value){
    const btn = document.getElementById(id);
    if(!btn) return;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      navigator.clipboard.writeText(value).then(() => {
        const original = btn.innerHTML;
        btn.innerHTML = checkSVG;
        btn.classList.add('copied');
        burstConfetti(btn);
        setTimeout(() => { btn.innerHTML = original; btn.classList.remove('copied'); }, 1500);
      });
    });
  }
  setupCopyButton('copyEmailBtn', 'hernan.mendoza.dev@email.com');
  setupCopyButton('copyWhatsappBtn', '+54 9 11 0000-0000');

  // ---------- i18n ----------
  let currentLang = 'es';
  const translations = {
    es: {
      'nav.about':'Sobre mí', 'nav.why':'Por qué yo', 'nav.skills':'Skills', 'nav.projects':'Proyectos',
      'nav.process':'Cómo trabajo', 'nav.experience':'Experiencia', 'nav.languages':'Idiomas',
      'nav.socials':'Redes', 'nav.contact':'Contactar', 'nav.menu':'Menú',
      'hero.eyebrow':'DISPONIBLE PARA NUEVOS PROYECTOS',
      'hero.role':'Desarrollador <span class="accent-text">Junior</span> · Frontend con React',
      'hero.lead':'Construyo interfaces web rápidas y bien cuidadas, y sigo aprendiendo cada día para convertirme en un mejor desarrollador full stack.',
      'hero.btnProjects':'Ver proyectos', 'hero.btnCV':'Descargar CV',
      'about.tag':'01 · Sobre mí', 'about.title':'Quién soy',
      'about.p1':'Soy desarrollador junior y llevo cerca de un año trabajando de forma profesional, construyendo interfaces con React y apoyando en el desarrollo de productos web reales. Me apasiona aprender rápido, escribir código claro y entender bien el problema antes de resolverlo.',
      'about.p2':'Trabajo principalmente con JavaScript/TypeScript y React en frontend, con nociones de Node.js y Python en backend. Fuera del trabajo, sigo practicando con proyectos personales y aprendiendo buenas prácticas de arquitectura y testing.',
      'about.stat1':'Año de experiencia', 'about.stat2':'Proyectos personales', 'about.stat3':'Tecnologías principales que domino',
      'why.tag':'02 · Valor', 'why.title':'Por qué trabajar conmigo',
      'why.c1.title':'Aprendo rápido', 'why.c1.desc':'Me adapto rápido a nuevos stacks y contextos de equipo, y no dejo un problema sin entender antes de resolverlo.',
      'why.c2.title':'Código cuidado', 'why.c2.desc':'Escribo componentes claros y mantenibles, pensando en quien va a leer ese código después que yo.',
      'why.c3.title':'Buena comunicación', 'why.c3.desc':'Pregunto cuando algo no está claro, documento mis avances y me gusta trabajar cerca del equipo de diseño y producto.',
      'skills.tag':'03 · Stack', 'skills.title':'Con qué trabajo',
      'projects.tag':'04 · Trabajo', 'projects.title':'Proyectos destacados',
      'projects.p1.desc':'Gestor de tareas colaborativo en tiempo real para equipos pequeños, con tableros tipo Kanban y notificaciones en vivo.',
      'projects.p2.desc':'Dashboard que analiza la actividad de repositorios de GitHub y genera métricas de productividad para equipos de desarrollo.',
      'projects.p3.desc':'Tienda e-commerce headless con checkout integrado, pensada para cargar rápido incluso con catálogos grandes.',
      'process.tag':'05 · Método', 'process.title':'Cómo trabajo',
      'process.s1.title':'Entender', 'process.s1.desc':'Antes de escribir una línea, me aseguro de entender bien el problema, a quién le sirve y qué se espera del resultado.',
      'process.s2.title':'Planear', 'process.s2.desc':'Divido el trabajo en tareas chicas y claras, y reviso con el equipo si el enfoque tiene sentido antes de avanzar.',
      'process.s3.title':'Construir', 'process.s3.desc':'Desarrollo por partes, probando seguido y cuidando que el código quede legible para quien lo revise después.',
      'process.s4.title':'Iterar', 'process.s4.desc':'Pido feedback temprano, ajusto lo que haga falta y documento lo aprendido para la próxima tarea.',
      'exp.tag':'06 · Trayectoria', 'exp.title':'Experiencia y educación',
      'exp.t1.date':'2024 — Presente', 'exp.t1.title':'Desarrollador Junior',
      'exp.t1.desc':'Desarrollo y mantengo componentes en React para el panel interno de la empresa, colaborando con el equipo en la corrección de bugs y la implementación de nuevas funcionalidades.',
      'exp.t2.title':'Practicante de Desarrollo Web',
      'exp.t2.desc':'Primera experiencia profesional: apoyo en el desarrollo frontend de un producto SaaS, maquetado de interfaces y pruebas manuales de nuevas features.',
      'exp.t3.title':'Ingeniería en Sistemas',
      'exp.t3.desc':'Formación en desarrollo de software, bases de datos y estructuras de datos. Proyecto final enfocado en una aplicación web con React y Node.js.',
      'exp.cvBtn':'↓ Descargar CV en PDF',
      'langs.tag':'07 · Idiomas', 'langs.title':'Idiomas que hablo',
      'langs.es.name':'Español', 'langs.es.level':'Nativo',
      'langs.en.name':'Inglés', 'langs.en.level':'B2 — Avanzado',
      'socials.tag':'08 · Redes', 'socials.title':'Encuéntrame también aquí',
      'contact.tag':'09 · Contacto', 'contact.title':'¿Charlamos?',
      'chat.online':'En línea', 'chat.placeholder':'Escribe tu mensaje…',
      'chat.email':'Email', 'chat.copied':'¡Copiado!', 'chat.waDesc':'Respondo rápido',
      'chat.cv':'Ver CV', 'chat.cvDesc':'Experiencia y educación', 'chat.liDesc':'Conectemos',
      'chat.send':'Enviar', 'chat.open':'Abrir', 'chat.copy':'Copiar',
      'footer.copy':'© 2026 Hernan Mendoza. Hecho con código y café.',
    },
    en: {
      'nav.about':'About', 'nav.why':'Why me', 'nav.skills':'Skills', 'nav.projects':'Projects',
      'nav.process':'How I work', 'nav.experience':'Experience', 'nav.languages':'Languages',
      'nav.socials':'Social', 'nav.contact':'Contact', 'nav.menu':'Menu',
      'hero.eyebrow':'AVAILABLE FOR NEW PROJECTS',
      'hero.role':'Junior <span class="accent-text">Developer</span> · Frontend with React',
      'hero.lead':"I build fast, well-crafted web interfaces, and keep learning every day to become a better full stack developer.",
      'hero.btnProjects':'View projects', 'hero.btnCV':'Download CV',
      'about.tag':'01 · About me', 'about.title':'Who I am',
      'about.p1':"I'm a junior developer with about a year of professional experience, building interfaces with React and helping ship real web products. I love learning fast, writing clear code, and understanding the problem well before solving it.",
      'about.p2':'I mainly work with JavaScript/TypeScript and React on the frontend, with some Node.js and Python on the backend. Outside of work, I keep practicing with personal projects and learning good architecture and testing practices.',
      'about.stat1':'Year of experience', 'about.stat2':'Personal projects', 'about.stat3':'Core technologies I know',
      'why.tag':'02 · Value', 'why.title':'Why work with me',
      'why.c1.title':'I learn fast', 'why.c1.desc':"I adapt quickly to new stacks and team contexts, and I won't leave a problem unsolved until I understand it.",
      'why.c2.title':'Clean code', 'why.c2.desc':'I write clear, maintainable components, thinking about whoever reads that code after me.',
      'why.c3.title':'Good communication', 'why.c3.desc':"I ask when something isn't clear, document my progress, and like working closely with design and product.",
      'skills.tag':'03 · Stack', 'skills.title':'What I work with',
      'projects.tag':'04 · Work', 'projects.title':'Featured projects',
      'projects.p1.desc':'Real-time collaborative task manager for small teams, with Kanban-style boards and live notifications.',
      'projects.p2.desc':'Dashboard that analyzes GitHub repository activity and generates productivity metrics for dev teams.',
      'projects.p3.desc':'Headless e-commerce store with integrated checkout, built to load fast even with large catalogs.',
      'process.tag':'05 · Method', 'process.title':'How I work',
      'process.s1.title':'Understand', 'process.s1.desc':'Before writing a single line, I make sure I understand the problem well, who it serves, and what result is expected.',
      'process.s2.title':'Plan', 'process.s2.desc':'I break the work into small, clear tasks, and check with the team that the approach makes sense before moving forward.',
      'process.s3.title':'Build', 'process.s3.desc':'I develop in pieces, testing often and keeping the code readable for whoever reviews it later.',
      'process.s4.title':'Iterate', 'process.s4.desc':'I ask for feedback early, adjust what is needed, and document what I learned for the next task.',
      'exp.tag':'06 · Journey', 'exp.title':'Experience & education',
      'exp.t1.date':'2024 — Present', 'exp.t1.title':'Junior Developer',
      'exp.t1.desc':"I build and maintain React components for the company's internal dashboard, working with the team on bug fixes and new features.",
      'exp.t2.title':'Web Development Intern',
      'exp.t2.desc':'First professional experience: helped with frontend development of a SaaS product, UI implementation, and manual testing of new features.',
      'exp.t3.title':'Systems Engineering',
      'exp.t3.desc':'Studied software development, databases, and data structures. Final project focused on a web app built with React and Node.js.',
      'exp.cvBtn':'↓ Download CV (PDF)',
      'langs.tag':'07 · Languages', 'langs.title':'Languages I speak',
      'langs.es.name':'Spanish', 'langs.es.level':'Native',
      'langs.en.name':'English', 'langs.en.level':'B2 — Upper Intermediate',
      'socials.tag':'08 · Social', 'socials.title':'Find me here too',
      'contact.tag':'09 · Contact', 'contact.title':"Let's talk?",
      'chat.online':'Online', 'chat.placeholder':'Write your message…',
      'chat.email':'Email', 'chat.copied':'Copied!', 'chat.waDesc':"I reply fast",
      'chat.cv':'See CV', 'chat.cvDesc':'Experience & education', 'chat.liDesc':"Let's connect",
      'chat.send':'Send', 'chat.open':'Open', 'chat.copy':'Copy',
      'footer.copy':'© 2026 Hernan Mendoza. Made with code and coffee.',
    }
  };

  function applyTranslations(lang){
    const dict = translations[lang] || translations.es;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if(dict[key] !== undefined) el.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      if(dict[key] !== undefined) el.innerHTML = dict[key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if(dict[key] !== undefined) el.setAttribute('placeholder', dict[key]);
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      if(dict[key] !== undefined) el.setAttribute('title', dict[key]);
    });
    document.documentElement.setAttribute('lang', lang);
  }

  function setLanguage(lang){
    currentLang = lang;
    applyTranslations(lang);
    restartTerminal(lang);

    // reset + replay chat in the new language
    chatIndex = 0;
    if(chatBody){
      chatBody.innerHTML = '';
      playChatScript();
    }

    const langCode = document.getElementById('langCode');
    if(langCode) langCode.textContent = lang.toUpperCase();
    document.querySelectorAll('.lang-option').forEach(opt => {
      opt.classList.toggle('active', opt.getAttribute('data-lang') === lang);
    });
  }

  document.querySelectorAll('.lang-option').forEach(opt => {
    opt.addEventListener('click', () => {
      setLanguage(opt.getAttribute('data-lang'));
      closeAllDropdowns();
    });
  });

  // ---------- smooth scroll with header offset ----------
  function scrollToSection(hash){
    const target = document.querySelector(hash);
    if(!target) return;
    const headerEl = document.querySelector('header');
    const headerHeight = headerEl ? headerEl.offsetHeight : 68;
    const y = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 12;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
  document.querySelectorAll('.nav-links a, .menu-panel a, .nav-cta').forEach(a => {
    a.addEventListener('click', (e) => {
      const hash = a.getAttribute('href');
      if(hash && hash.startsWith('#')){
        e.preventDefault();
        closeAllDropdowns();
        setTimeout(() => scrollToSection(hash), 10);
      }
    });
  });

  // ---------- dropdowns (menu + language) ----------
  const allDropdowns = document.querySelectorAll('.dropdown');
  function closeAllDropdowns(except){
    allDropdowns.forEach(d => { if(d !== except) d.classList.remove('open'); });
  }
  allDropdowns.forEach(dropdown => {
    const btn = dropdown.querySelector('.dropdown-btn');
    if(!btn) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !dropdown.classList.contains('open');
      closeAllDropdowns();
      dropdown.classList.toggle('open', willOpen);
    });
  });
  document.addEventListener('click', (e) => {
    if(!e.target.closest('.dropdown')) closeAllDropdowns();
  });

  // ---------- language proficiency bars ----------
  const langBars = document.querySelectorAll('.lang-bar-fill');
  const langBarIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(!entry.isIntersecting) return;
      const el = entry.target;
      el.style.width = (el.dataset.percent || 0) + '%';
      langBarIO.unobserve(el);
    });
  }, { threshold: 0.4 });
  langBars.forEach(el => langBarIO.observe(el));

  // ---------- theme toggle (dark default) ----------
  const themeVars = {
    dark: {
      '--bg':'#060607', '--bg-alt':'#0c0d0f',
      '--surface':'rgba(255,255,255,.04)', '--surface-2':'rgba(255,255,255,.07)',
      '--border':'rgba(255,255,255,.09)', '--text':'#f2f1f2', '--muted':'#9a9a9e',
      '--header-bg':'rgba(6,6,7,.55)', '--panel-bg':'rgba(10,10,11,.9)', '--grid-line':'rgba(255,255,255,.025)'
    },
    light: {
      '--bg':'#f5f5f6', '--bg-alt':'#ffffff',
      '--surface':'rgba(10,10,10,.035)', '--surface-2':'rgba(10,10,10,.055)',
      '--border':'rgba(10,10,10,.1)', '--text':'#17181b', '--muted':'#63646b',
      '--header-bg':'rgba(255,255,255,.6)', '--panel-bg':'rgba(255,255,255,.92)', '--grid-line':'rgba(0,0,0,.035)'
    }
  };
  function applyTheme(theme){
    const vars = themeVars[theme] || themeVars.dark;
    const root = document.documentElement;
    Object.keys(vars).forEach(k => root.style.setProperty(k, vars[k]));
    root.setAttribute('data-theme', theme);
    root.classList.toggle('light-theme', theme === 'light');
    document.body.classList.toggle('light-theme', theme === 'light');
  }
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const moonSVG = '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const sunSVG = '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  let currentTheme = 'dark';
  if(themeToggle){
    themeToggle.addEventListener('click', () => {
      currentTheme = currentTheme === 'light' ? 'dark' : 'light';
      applyTheme(currentTheme);
      themeIcon.innerHTML = currentTheme === 'light' ? sunSVG : moonSVG;
    });
  }

  // ---------- side dot nav ----------
  const dotLinks = document.querySelectorAll('.dot-nav a');
  dotLinks.forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToSection(a.getAttribute('href'));
    });
  });
  function updateDotNav(){
    const dotSections = [...dotLinks].map(a => document.querySelector(a.getAttribute('href')));
    let current = dotSections[0];
    dotSections.forEach(sec => { if(sec && window.scrollY >= sec.offsetTop - 200) current = sec; });
    dotLinks.forEach(a => a.classList.toggle('active', current && a.getAttribute('href') === '#' + current.id));
  }
  document.addEventListener('scroll', updateDotNav);
  updateDotNav();

  // ---------- confetti burst ----------
  function burstConfetti(originEl){
    const rect = originEl.getBoundingClientRect();
    const cx = rect.left + rect.width/2;
    const cy = rect.top + rect.height/2;
    const colors = ['#ff2d3b', '#ff6a3d', '#ffffff'];
    for(let i = 0; i < 18; i++){
      const p = document.createElement('span');
      p.className = 'confetti-piece';
      const size = 4 + Math.random()*4;
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.left = cx + 'px';
      p.style.top = cy + 'px';
      p.style.background = colors[Math.floor(Math.random()*colors.length)];
      const angle = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random()*70;
      p.style.setProperty('--dx', Math.cos(angle)*dist + 'px');
      p.style.setProperty('--dy', Math.sin(angle)*dist + 'px');
      p.style.setProperty('--rot', (Math.random()*360) + 'deg');
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 1000);
    }
  }
