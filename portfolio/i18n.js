/* Tradução PT/EN da página de portfólio.
   O HTML fica em português. Este arquivo troca cada trecho de texto pelo equivalente em inglês
   e guarda o original para voltar. Para mudar um texto, edite o HTML e a chave correspondente aqui
   (a chave é o texto em português, com espaços e quebras de linha reduzidos a um espaço). */
(function () {
    'use strict';

    var EN = {
        'Início': 'Home',
        'Tecnologias': 'Tech',
        'Conteúdos': 'Knowledge',
        'Publicações': 'Projects',
        'Contatos': 'Contact',
        'Disponível para Projetos': 'Open to Opportunities',
        'Atuo como Desenvolvedor': 'I work as a',
        'com foco sólido em Backend (': 'Developer with a strong focus on Backend (',
        ') e Web. Desenvolvo apps mobile com': ') and Web. I build mobile apps with',
        'e aprofundo conhecimentos em': 'and keep deepening my knowledge of',
        'IA aplicada': 'applied AI',
        '— LLMs, RAGs e Agentes — com foco crescente em arquitetura e infraestrutura de sistemas.':
            '— LLMs, RAG and agents — with a growing focus on systems architecture and infrastructure.',
        'Ver Projetos': 'See Projects',
        'Entrar em Contato': 'Get in Touch',
        '// para novos projetos': '// for new projects',

        'Tecnologias com que': 'Technologies I',
        'mais trabalho': 'work with most',
        'Backend Sólido': 'Solid Backend',
        'Alto Desempenho': 'High Performance',
        'Desenvolvimento Web': 'Web Development',
        'Scripts e Automação': 'Scripts & Automation',
        'Mobile Multiplataforma': 'Cross-platform Mobile',
        'Agentes & Arquitetura': 'Agents & Architecture',

        'Conhecimento': 'Detailed',
        'Detalhado': 'Knowledge',
        'IA': 'AI',
        'IA / LLMs': 'AI / LLMs',
        'O Poder Transacional': 'Transactional Power',
        'Minha experiência com Java se concentra em arquiteturas de microsserviços e sistemas legados de alta disponibilidade.':
            'My Java experience centers on microservice architectures and high-availability legacy systems.',
        'Experiência com Java voltada principalmente ao desenvolvimento backend e automação de processos.':
            'Java experience focused mainly on backend development and process automation.',
        'Atuei com Spring Boot, Camunda BPM e integrações REST, focando em construção de fluxos de negócio e APIs escaláveis.':
            'Worked with Spring Boot, Camunda BPM and REST integrations, building business workflows and scalable APIs.',
        'Um dos principais desafios foi montar fluxogramas complexos no Camunda e integrar tarefas automatizadas com código Java.':
            'One of the main challenges was modeling complex Camunda workflows and wiring automated tasks to Java code.',
        '// Exemplo simples de API REST com Spring Boot': '// Simple REST API example with Spring Boot',

        'Da Estabilidade ao Game Dev': 'From Stability to Game Dev',
        'C# é a espinha dorsal da minha carreira CLT e a linguagem central para meus projetos de Game Development.':
            'C# is the backbone of my corporate career and the core language of my game development projects.',
        'Atuo com C# e .NET Core em desenvolvimento web e desktop, utilizando arquiteturas em camadas e MVC.':
            'I work with C# and .NET Core on web and desktop development, using layered and MVC architectures.',
        'Tenho experiência com Entity Framework para consultas otimizadas e migrações de banco, além de IoC e DTOs para manter o código limpo e organizado.':
            'Experienced with Entity Framework for optimized queries and database migrations, plus IoC and DTOs to keep code clean and organized.',
        'Um dos projetos mais relevantes foi o desenvolvimento de uma plataforma para geração de documentos, focando em desempenho e estabilidade.':
            'One of the most relevant projects was a document generation platform built for performance and stability.',
        '// Exemplo de endpoint simples em ASP.NET Core': '// Simple endpoint example in ASP.NET Core',

        'Gestão de Dados': 'Data Management',
        'Modelagem de dados, otimização de consultas e manutenção de bancos relacionais e NoSQL.':
            'Data modeling, query optimization and maintenance of relational and NoSQL databases.',
        'Experiência com bancos SQL Server, Vertica e Elastic Search, aplicando modelagem de dados, procedures e otimização de queries.':
            'Experience with SQL Server, Vertica and Elasticsearch, applying data modeling, stored procedures and query optimization.',
        'Já atuei em projetos com múltiplos contextos de banco e estratégias de versionamento via migrations.':
            'Worked on projects with multiple database contexts and schema versioning through migrations.',
        'Em aplicações reais, desenvolvi queries para relatórios e controle de fluxos automatizados com grande volume de dados.':
            'In production applications, wrote queries for reports and for controlling automated workflows over large data volumes.',
        '-- Consulta com JOIN e otimização': '-- Query with JOIN and optimization',
        '-- Índice: CREATE INDEX IX_Produtos_CategoriaId ON Produtos(CategoriaId);':
            '-- Index: CREATE INDEX IX_Produtos_CategoriaId ON Produtos(CategoriaId);',

        'Scripts e Ferramentas': 'Scripts & Tools',
        'Uso Python para tarefas de automação, scripts de rotina de banco e data analysis simples.':
            'I use Python for automation, routine database scripts and simple data analysis.',
        'Utilizo Python para automação de tarefas, scripts de produtividade e criação de ferramentas com PyAutoGUI, Tkinter e Pandas.':
            'I use Python for task automation, productivity scripts and tools built with PyAutoGUI, Tkinter and Pandas.',
        'Também já trabalhei com Power BI e análise de dados em Python para criação de relatórios visuais.':
            'I have also worked with Power BI and Python data analysis to build visual reports.',
        'Um script que automatizava processos repetitivos no trabalho reduziu o tempo de execução em mais de 70%.':
            'A script that automated repetitive work processes cut execution time by more than 70%.',
        'Desenvolvi o FocusGuard, publicado no Itch.io: um sistema Pomodoro para auxiliar usuários a focarem em suas tarefas.':
            'I built FocusGuard, published on Itch.io: a Pomodoro system that helps users stay focused on their tasks.',
        '# Exemplo de automação simples em Python': '# Simple automation example in Python',

        'Sempre pensei em virar desenvolvedor para facilitar a vida de pessoas. Quero voltar a focar nisso e empreender.':
            'I became a developer to make people’s lives easier, and I want to focus on that again through my own products.',
        'Atuo no desenvolvimento mobile com Flutter, criando aplicativos nativos para Android com foco em usabilidade.':
            'I build mobile apps with Flutter, creating native Android apps focused on usability.',
        'Trabalho com SharedPreferences, notificações locais e persistência de dados leve.':
            'I work with SharedPreferences, local notifications and lightweight data persistence.',
        'Meu primeiro app publicado na Google Play é um lembrete para beber água, desenvolvido para aprimorar hábitos diários de saúde.':
            'My first app on Google Play is a water-drinking reminder built to improve daily health habits.',
        '// Exemplo simples de contador em Flutter': '// Simple counter example in Flutter',

        'Games é uma paixão minha, então desenvolver os meus próprios é quase um hobbie.':
            'Games are a passion of mine, so building my own is almost a hobby.',
        'Uso Unity e C# no desenvolvimento de jogos 2D e protótipos indie, aplicando conceitos de prefabs, física, colisões e controle de player.':
            'I use Unity and C# to build 2D games and indie prototypes, working with prefabs, physics, collisions and player control.',
        'Já atuei em GameJam em um projeto roguelike e de tiro 2D, com foco em gameplay fluido e progressão de personagem.':
            'I took part in a game jam with a 2D roguelike shooter, focused on smooth gameplay and character progression.',
        'Um dos projetos atuais é um roguelite 2D desenvolvido em parceria com um amigo, que será lançado no Itch.io.':
            'One current project is a 2D roguelite built with a friend, to be released on Itch.io.',
        '// Script básico de movimento horizontal no Unity': '// Basic horizontal movement script in Unity',

        'A Interface do Usuário': 'The User Interface',
        'Embora meu foco seja Backend, tenho experiência em estruturação Web e frameworks modernos para prototipagem e interfaces.':
            'Although my focus is backend, I have experience structuring web pages and using modern frameworks for prototypes and interfaces.',
        'Domínio em HTML5, CSS3 e JavaScript, criando interfaces responsivas e interativas.':
            'Proficient in HTML5, CSS3 and JavaScript, building responsive and interactive interfaces.',
        'Costumo utilizar React em conjunto com APIs REST para construção de SPAs dinâmicas.':
            'I use React with REST APIs to build dynamic single-page apps.',
        'Um exemplo prático foi a criação desta própria página.': 'This very page is a practical example.',
        'Olá, mundo!': 'Hello, world!',
        'Clique Aqui': 'Click Here',
        '"Você clicou!"': '"You clicked!"',

        'IA:': 'AI:',
        'Engenharia Aplicada': 'Applied Engineering',
        'Cursando Pós-graduação em Engenharia de Software Aplicada à IA (UNIPDS + Anhanguera), com foco em sistemas inteligentes e arquitetura.':
            'Pursuing a postgraduate degree in Software Engineering with Applied AI (UNIPDS + Anhanguera), focused on intelligent systems and architecture.',
        'Aprofundamento em LLMs, RAGs, engenharia de prompt e construção de agentes autônomos.':
            'Deepening my knowledge of LLMs, RAG, prompt engineering and autonomous agents.',
        'Nos projetos recentes, passo mais tempo pensando em arquitetura e infraestrutura do que codando — orquestração de modelos, pipelines de dados e integração com APIs de IA.':
            'In recent projects I spend more time on architecture and infrastructure than on coding — model orchestration, data pipelines and AI API integration.',
        'Experiência prática com integração da API do': 'Hands-on experience integrating the',
        'Gemini (Google)': 'Gemini API (Google)',
        'para geração e avaliação de conteúdo em produção.': 'to generate and evaluate content in production.',
        'é o principal caso real: plataforma educacional para ENEM e UERJ com simulados gerados por IA, correção automática de redações, flashcards adaptativos, cronograma personalizado e laboratório de redação — tudo alimentado pelo Gemini.':
            'is the main real-world case: an education platform for Brazil’s ENEM and UERJ entrance exams with AI-generated mock exams, automated essay grading, adaptive flashcards, personalized study schedules and an essay lab — all powered by Gemini.',
        '# Integração com Gemini — padrão usado no Qual Gabarito': '# Gemini integration — pattern used in Qual Gabarito',

        'Sistemas & Apps': 'Published Systems',
        'Publicados': '& Apps',
        'Cardápio online para deliverys de bairro, com painel do lojista e pedido pelo WhatsApp — React, TypeScript, Cloudflare Workers, Supabase e Mercado Pago':
            'Online menus for neighborhood delivery shops, with an owner dashboard and WhatsApp ordering — React, TypeScript, Cloudflare Workers, Supabase and Mercado Pago',
        'SaaS próprio': 'Own SaaS',
        'Web App / IA · Edu': 'Web App / AI · Edu',
        'Plataforma de estudos com IA para ENEM e UERJ — simulados gerados por IA, correção de redação, flashcards, cronograma personalizado e ranking':
            'AI study platform for Brazil’s ENEM and UERJ entrance exams — AI-generated mock exams, essay grading, flashcards, personalized schedules and rankings',
        'Site institucional de mobilidade elétrica em Niterói/RJ — Next.js 15, React, TypeScript e Supabase, com foco em conversão via WhatsApp':
            'Website for an electric mobility store in Niterói, Brazil — Next.js 15, React, TypeScript and Supabase, built to convert via WhatsApp',
        'Freela · Web': 'Freelance · Web',
        'App Android em Flutter para lembrar de beber água — meta diária, lembretes configuráveis e histórico de 7 dias':
            'Flutter Android app that reminds you to drink water — daily goal, configurable reminders and 7-day history',
        'Timer Pomodoro para desktop com verificação ativa de foco e penalidade adaptativa':
            'Desktop Pomodoro timer with active focus checks and adaptive penalties',
        'Jogo de bingo casual no navegador — cartelas configuráveis, sorteador embutido e temas visuais':
            'Casual browser bingo game — configurable cards, built-in number caller and visual themes',
        'App utilitário para RPG de mesa — fichas, mapas, dados e grimório do mestre':
            'Utility app for tabletop RPGs — character sheets, maps, dice and a game master’s grimoire',
        'Plataforma de Comunidade para Streamers': 'Streamer Community Platform',
        'Produto entregue 3× para comunidades diferentes — app desktop Electron, Postgres com RLS, algoritmo de distribuição determinístico e camada anti-fraude':
            'Product delivered 3× to different communities — Electron desktop app, Postgres with row-level security, deterministic distribution algorithm and an anti-fraud layer',
        'Freela · Desktop + Web · 3 entregas': 'Freelance · Desktop + Web · 3×',
        'Site institucional para empresa de assessoria em engenharia e gestão patrimonial — perícias, avaliações e gerenciamento de obras':
            'Website for an engineering and property management consultancy — technical inspections, appraisals and construction management',
        'Landing de conversão para locação de chopeiras em eventos — formulário em 5 etapas que monta o pedido e envia pelo WhatsApp':
            'Conversion landing page for draft beer rental at events — a 5-step form that builds the order and sends it via WhatsApp',

        'Vamos': 'Let’s',
        'Conectar?': 'Connect?',
        'Estou sempre aberto a discutir projetos de Backend, Mobile, Sites ou a próxima ideia de Game!':
            'Always open to talk about backend, mobile and web projects, or the next game idea!',
        'Perfil Profissional': 'Professional Profile',
        'Desenvolvido com paixão e criatividade · GitHub Pages': 'Built with passion and creativity · GitHub Pages',
        'Também faço sites para negócios locais': 'I also build websites for local businesses'
    };

    var ATTR_EN = {
        'Menu': 'Menu',
        'Fechar menu': 'Close menu'
    };

    var META = {
        pt: {
            title: 'Patrick Ribeiro | Full Stack & Backend Developer',
            desc: 'Desenvolvedor Full Stack especializado em Backend (C#/.NET, Java), Web, Mobile (Flutter) e IA aplicada — LLMs, RAGs e Agentes.',
            toggle: 'Switch to English'
        },
        en: {
            title: 'Patrick Ribeiro | Full Stack & Backend Developer',
            desc: 'Full Stack Developer focused on Backend (C#/.NET, Java), Web, Mobile (Flutter) and applied AI — LLMs, RAG and agents.',
            toggle: 'Mudar para português'
        }
    };

    var STORAGE_KEY = 'portfolio-lang';
    var original = [];      // [{ node, text }]
    var originalAttrs = []; // [{ el, name, value }]

    function norm(s) { return s.replace(/\s+/g, ' ').trim(); }

    function collect() {
        var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode: function (n) {
                var p = n.parentNode && n.parentNode.nodeName;
                if (p === 'SCRIPT' || p === 'STYLE') return NodeFilter.FILTER_REJECT;
                return Object.prototype.hasOwnProperty.call(EN, norm(n.nodeValue))
                    ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
            }
        });
        var n;
        while ((n = walker.nextNode())) original.push({ node: n, text: n.nodeValue });

        document.querySelectorAll('[aria-label]').forEach(function (el) {
            var v = el.getAttribute('aria-label');
            if (Object.prototype.hasOwnProperty.call(ATTR_EN, v)) {
                originalAttrs.push({ el: el, name: 'aria-label', value: v });
            }
        });
    }

    function apply(lang) {
        original.forEach(function (item) {
            if (lang === 'en') {
                var raw = item.text;
                var lead = raw.match(/^\s*/)[0];
                var trail = raw.match(/\s*$/)[0];
                item.node.nodeValue = lead + EN[norm(raw)] + trail;
            } else {
                item.node.nodeValue = item.text;
            }
        });
        originalAttrs.forEach(function (a) {
            a.el.setAttribute(a.name, lang === 'en' ? ATTR_EN[a.value] : a.value);
        });

        document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
        document.title = META[lang].title;
        var desc = document.querySelector('meta[name="description"]');
        if (desc) desc.setAttribute('content', META[lang].desc);

        var btn = document.getElementById('lang-toggle');
        if (btn) {
            btn.setAttribute('aria-label', META[lang].toggle);
            btn.setAttribute('title', META[lang].toggle);
            btn.dataset.current = lang;
        }
    }

    function initialLang() {
        var param = new URLSearchParams(window.location.search).get('lang');
        if (param === 'en' || param === 'pt') return param;
        try {
            var saved = window.localStorage.getItem(STORAGE_KEY);
            if (saved === 'en' || saved === 'pt') return saved;
        } catch (e) { /* armazenamento indisponível */ }
        var nav = (navigator.language || 'pt').toLowerCase();
        return nav.indexOf('pt') === 0 ? 'pt' : 'en';
    }

    collect();
    var current = initialLang();
    apply(current);

    var btn = document.getElementById('lang-toggle');
    if (btn) {
        btn.addEventListener('click', function () {
            current = current === 'en' ? 'pt' : 'en';
            apply(current);
            try { window.localStorage.setItem(STORAGE_KEY, current); } catch (e) { /* ignora */ }
        });
    }
})();
