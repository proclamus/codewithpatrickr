// Conteúdo comum dos 2 protótipos do reel (com erros / sem erros).
// Tudo aqui é FICTÍCIO: nome inventado, sem advogado, sem OAB, sem endereço, sem telefone.
//
// O que é igual nas duas versões fica em `comum`. Cada ponto (1, 2, 3) tem a versão
// `comErros` (o que a OAB costuma restringir) e `semErros` (a correção).
// Depois de editar: `npm run build` (ou deixe o `npm run dev` rodando, ele remonta sozinho).

export const comum = {
  nome: 'Ficta Advocacia',
  complemento: 'Advocacia',
  aviso: 'Escritório fictício · não sou advogado',

  nav: [
    { href: '#ponto-1', texto: 'Atuação' },
    { href: '#ponto-2', texto: 'Contato' },
    { href: '#ponto-3', texto: 'O escritório' },
    { href: '#localizacao', texto: 'Localização' },
  ],
  botaoTopo: { href: '#ponto-2', texto: 'Fale conosco' },

  capa: {
    titulo: 'Advocacia para as questões do seu dia a dia.',
    sub: 'Direito do Consumidor, do Trabalho e de Família. Atendimento online ou presencial, com hora marcada.',
    botao: { href: '#ponto-2', texto: 'Fale conosco' },
    link: { href: '#ponto-1', texto: 'Áreas de atuação' },
    legenda: 'Imagem ilustrativa',
  },

  faixa: [
    'Direito do Consumidor',
    'Direito do Trabalho',
    'Direito de Família',
    'Contratos',
    'Juizados Especiais',
    'Atendimento online',
  ],

  // Seção depois dos 3 pontos, igual nas duas versões. Endereço e mapa são fictícios.
  localizacao: {
    rotulo: 'Localização',
    titulo: 'Onde fica o escritório',
    intro: 'O atendimento presencial é feito no escritório, com hora marcada. Também atendemos online.',
    dados: [
      { termo: 'Endereço', valor: 'Rua Exemplo, 000 · Centro', marca: 'fictício' },
      { termo: 'Como chegar', valor: 'A 5 minutos a pé da estação de metrô' },
      { termo: 'Presencial', valor: 'Com hora marcada' },
    ],
    botao: 'Abrir no mapa',
    aviso: 'Protótipo: o endereço é fictício.',
    legenda: 'Mapa ilustrativo · endereço fictício',
    rotulos: { estacao: 'Metrô', escritorio: 'Escritório', praca: 'Praça' },
  },

  rodape: {
    linha: 'Atendimento online ou presencial, com hora marcada.',
    nota: 'Conteúdo de demonstração, criado para um vídeo sobre sites de advocacia.',
  },
};

// Imagens: as mesmas nas duas versões. Ficam em reel-advocacia/assets/img/.
// Para trocar, salve a sua imagem com o MESMO nome por cima do placeholder.
// largura/altura só reservam o espaço (o CSS recorta com object-fit: cover).
export const imagens = {
  advogado: { arquivo: 'advogado.jpg', largura: 800, altura: 1000, sugestao: 'retrato do advogado, vertical 4:5, rosto borrado' },
  capa: { arquivo: 'capa.jpg', largura: 2000, altura: 1333, sugestao: 'biblioteca com sofá, martelo e estátua da Justiça' },
  ponto1: { arquivo: 'atuacao.jpg', largura: 801, altura: 1200, sugestao: 'advogado escrevendo à mesa, documentos (vertical)' },
  ponto2: { arquivo: 'contato.jpg', largura: 1600, altura: 900, sugestao: 'reunião com três pessoas à mesa' },
  ponto3: { arquivo: 'escritorio.jpg', largura: 1400, altura: 933, sugestao: 'estante de livros com escada' },
  // Seção depois dos 3 pontos, igual nas duas versões. Endereço e mapa são fictícios.
  localizacao: {
    rotulo: 'Localização',
    titulo: 'Onde fica o escritório',
    intro: 'O atendimento presencial é feito no escritório, com hora marcada. Também atendemos online.',
    dados: [
      { termo: 'Endereço', valor: 'Rua Exemplo, 000 · Centro', marca: 'fictício' },
      { termo: 'Como chegar', valor: 'A 5 minutos a pé da estação de metrô' },
      { termo: 'Presencial', valor: 'Com hora marcada' },
    ],
    botao: 'Abrir no mapa',
    aviso: 'Protótipo: o endereço é fictício.',
    legenda: 'Mapa ilustrativo · endereço fictício',
    rotulos: { estacao: 'Metrô', escritorio: 'Escritório', praca: 'Praça' },
  },

  rodape: { arquivo: 'rodape.jpg', largura: 1600, altura: 1066, sugestao: 'martelo sobre fundo escuro' },
};

export const pontos = [
  {
    id: 'ponto-1',
    imagem: 'ponto1',
    // PONTO 1 · promessa de resultado / casos ganhos
    comErros: {
      rotulo: 'Resultados',
      titulo: 'Garantia de vitória na sua causa.',
      intro: 'Com a gente você não perde. Os números falam por si:',
      contadores: [
        { valor: 1247, sufixo: '', rotulo: 'casos ganhos' },
        { valor: 98, sufixo: '%', rotulo: 'de taxa de sucesso' },
      ],
      selo: 'Vitória garantida',
    },
    semErros: {
      rotulo: 'Atuação',
      titulo: 'Áreas de atuação e como funciona o atendimento',
      intro: 'O escritório atende questões de Direito do Consumidor, do Trabalho e de Família.',
      areas: [
        { nome: 'Direito do Consumidor', icone: 'consumidor', texto: 'Cobrança indevida, produto com defeito e serviço não prestado.' },
        { nome: 'Direito do Trabalho', icone: 'trabalho', texto: 'Rescisão, verbas não pagas, horas extras e FGTS.' },
        { nome: 'Direito de Família', icone: 'familia', texto: 'Divórcio, pensão alimentícia e guarda.' },
      ],
      passos: [
        'Você entra em contato e descreve a situação.',
        'Agendamos um horário, online ou presencial.',
        'Analisamos os documentos e explicamos os caminhos possíveis.',
      ],
    },
  },
  {
    id: 'ponto-2',
    imagem: 'ponto2',
    // PONTO 2 · consulta grátis e desconto, com urgência
    comErros: {
      rotulo: 'Promoção',
      titulo: '1ª consulta grátis',
      desconto: '20% de desconto só esta semana',
      selo: '20% OFF',
      urgencia: 'A oferta acaba em',
      vagas: 'Últimas vagas desta semana!',
      botao: 'Quero minha consulta grátis',
    },
    semErros: {
      rotulo: 'Contato',
      titulo: 'Fale com o escritório',
      intro: 'Se quiser conversar sobre a sua situação, envie uma mensagem. Respondemos em horário comercial e combinamos um horário para o atendimento.',
      dados: [
        { termo: 'Atendimento', valor: 'Online ou presencial, com hora marcada' },
        { termo: 'Horário', valor: 'Segunda a sexta, das 9h às 18h' },
        { termo: 'Canais', valor: 'WhatsApp e e-mail' },
      ],
      botao: 'Entrar em contato',
    },
  },
  {
    id: 'ponto-3',
    imagem: 'ponto3',
    // PONTO 3 · "o melhor advogado" e comparação com outros escritórios
    comErros: {
      rotulo: 'Por que nós',
      titulo: 'O melhor advogado da região.',
      intro: 'Compare e veja por que os outros escritórios ficam para trás.',
      selo: 'Nº 1 da região',
      colunas: ['Ficta', 'Outros escritórios'],
      linhas: [
        'Responde no mesmo dia',
        'Atendimento online',
        'Explica sem juridiquês',
        'Acompanha cada etapa do processo',
      ],
    },
    semErros: {
      rotulo: 'O escritório',
      titulo: 'Sobre o escritório',
      intro: 'A Ficta Advocacia atua em Direito do Consumidor, do Trabalho e de Família, com atendimento individual e comunicação clara em cada etapa.',
      fatos: [
        { termo: 'Formação', valor: 'Advogados graduados em Direito, com pós-graduação nas áreas em que o escritório atua.' },
        { termo: 'Áreas', valor: 'Direito do Consumidor, Direito do Trabalho e Direito de Família.' },
        { termo: 'Forma de atuação', valor: 'Atendimento com hora marcada, online ou presencial. Cada etapa do processo é explicada por escrito ao cliente.' },
      ],
    },
  },
];

// O que muda por versão fora dos pontos: título da aba, fontes, cor do navegador e scripts.
export const versoes = {
  'com-erros': {
    chave: 'comErros',
    titulo: 'Ficta Advocacia · protótipo com erros',
    corTema: '#0B0620',
    fontes: 'https://fonts.googleapis.com/css2?family=Anton&family=Manrope:wght@400;600;800&display=swap',
    scripts: [
      '/vendor/gsap.min.js?v=3.15.0',
      '/vendor/ScrollTrigger.min.js?v=3.15.0',
      '/vendor/SplitText.min.js?v=3.15.0',
      '/vendor/lenis.min.js?v=1.3.26',
      'efeitos.js',
    ],
  },
  'sem-erros': {
    chave: 'semErros',
    titulo: 'Ficta Advocacia · protótipo sem erros',
    corTema: '#121110',
    fontes: 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&family=Instrument+Serif&display=swap',
    scripts: ['efeitos.js'],
  },
};
