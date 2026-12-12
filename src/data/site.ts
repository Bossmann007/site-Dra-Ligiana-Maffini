export const site = {
  name: 'Clínica Dra. Ligiana Maffini',
  shortName: 'Dra. Ligiana Maffini',
  doctor: 'Dra. Ligiana Maffini',
  doctorTitle: 'Doutora',
  fullName: 'Ligiana Maffini Romanus',
  specialty: 'Médica de Família e Comunidade, com formação em Medicina do Estilo de Vida',
  specialtyShort: 'Medicina de Família · abordagem em estilo de vida',
  url: 'https://www.draligianamaffini.com.br',
  phone: '(41) 99510-4424',
  phoneTel: '+5541995104424',
  email: 'draligianamaffini@gmail.com',
  /** Canal do titular de dados (LGPD) divulgado em /privacidade/. */
  privacyEmail: 'draligiana@draligianamaffini.com',
  crm: 'CRM/PR 17731',
  rqe: 'RQE 37637',
  address: {
    street: 'Rua Zeila Moura dos Santos, 101, sala 503',
    neighborhood: 'Cristo Rei',
    city: 'Curitiba',
    state: 'PR',
    zip: '80050-605',
    country: 'BR',
    full: 'Rua Zeila Moura dos Santos, 101, sala 503, Cristo Rei, Curitiba - PR, 80050-605',
  },
  instagram: {
    personal: 'https://www.instagram.com/draligianamaffini',
    clinic: 'https://www.instagram.com/clinicadraligianamaffini',
    personalHandle: '@draligianamaffini',
    clinicHandle: '@clinicadraligianamaffini',
  },
  linkedin: 'https://www.linkedin.com/in/ligiana-maffini',
  doctoralia: 'https://www.doctoralia.com.br/ligiana-maffini/medico-clinico-geral/curitiba',
  mapQuery:
    'Rua+Zeila+Moura+dos+Santos,+101,+sala+503,+Cristo+Rei,+Curitiba+-+PR,+80050-605',
  serviceArea: {
    administrativeArea: 'Região Metropolitana de Curitiba',
    cities: [
      'Curitiba',
      'São José dos Pinhais',
      'Colombo',
      'Pinhais',
      'Araucária',
      'Campo Largo',
      'Almirante Tamandaré',
      'Fazenda Rio Grande',
      'Piraquara',
    ],
  },
  logo: {
    horizontal: '/logo/logo-horizontal.png',
    icon: '/logo/logo-icon.png',
    mark: '/logo/logo-mark.png',
    wordmark: '/logo/logo-wordmark.png',
  },
  sameAs: [
    'https://www.instagram.com/draligianamaffini',
    'https://www.instagram.com/clinicadraligianamaffini',
    'https://www.linkedin.com/in/ligiana-maffini',
    'https://www.doctoralia.com.br/ligiana-maffini/medico-clinico-geral/curitiba',
  ],
} as const;

/** D3: every WhatsApp link opens with this fixed text; never a health topic or a visitor choice. */
const bookingMessage = 'Olá! Vim pelo site e gostaria de agendar uma consulta.';
export const booking = {
  kind: 'whatsapp',
  message: bookingMessage,
  url: `https://wa.me/5541995104424?text=${encodeURIComponent(bookingMessage)}`,
} as const;

/** CFM 2.336 art. 4: "Médica" next to name, CRM and RQE. */
export const credentialLine = `${site.fullName} · Médica · ${site.crm} · ${site.rqe}`;

export const languagesNote =
  'Consultas e teleconsultas em português. Teleconsulta também pode ser conduzida em inglês, italiano ou alemão, conforme disponibilidade e indicação clínica.';

export const serviceAreaNote =
  'O consultório presencial fica no Cristo Rei, em Curitiba. Quem mora em São José dos Pinhais, Colombo, Pinhais, Araucária ou em outro município da região metropolitana se consulta nesse endereço. Teleconsulta entra na continuidade do cuidado quando indicada clinicamente. Não há clínicas da Dra. Ligiana em outras cidades.';

export const availableLanguages = ['pt-BR', 'en', 'it', 'de'] as const;

export const bio =
  'Médica com mais de 25 anos de experiência na Atenção Primária à Saúde, especialista em Medicina de Família e Comunidade, com formação em Medicina do Estilo de Vida. Atua na prevenção, promoção da saúde, saúde da mulher, menopausa, emagrecimento e longevidade, integrando ciência, humanização e mudança de estilo de vida.';

export const bioNote =
  'Emagrecimento: acompanhamento clínico baseado em evidências — sem promessas de resultado milagroso.';

export const formation = [
  {
    title: 'Graduação em Medicina',
    institution: 'Faculdade Evangélica de Medicina do Paraná',
    context: 'Formação médica de base para a prática clínica e comunitária.',
  },
  {
    title: 'Especialização em Saúde Coletiva',
    institution: 'Ênfase em Saúde da Família',
    context: 'Aprofundamento em atenção primária e cuidado centrado na família.',
  },
  {
    title: 'Especialização em Auditoria em Saúde',
    institution: 'Gestão de Saúde do Trabalhador',
    context: 'Competências em qualidade, auditoria e saúde ocupacional.',
  },
  {
    title: 'Especialização em Gestão em Saúde',
    institution: 'Ênfase em Perícia Médica',
    context: 'Gestão e perícia aplicadas ao sistema de saúde.',
  },
  {
    title: 'Medicina de Estilo de Vida',
    institution: 'MevClinic e MevChange (MEV Brasil)',
    context: 'Abordagem integrada de hábitos, prevenção e longevidade.',
  },
  {
    title: 'Título de Especialista',
    institution: 'Medicina de Família e Comunidade, SBMFC (2024)',
    context: 'Reconhecimento formal da Sociedade Brasileira de Medicina de Família e Comunidade.',
  },
] as const;

export const faq = [
  {
    question: 'Quem é a Dra. Ligiana Maffini?',
    answer:
      'Ligiana Maffini Romanus é médica de família em Curitiba, com abordagem em medicina do estilo de vida e mais de 25 anos de experiência na Atenção Primária à Saúde. Atende na clínica particular no bairro Cristo Rei.',
  },
  {
    question: 'Qual a especialidade e o CRM?',
    answer:
      'Medicina de Família e Comunidade. Registro: CRM/PR 17731 · RQE 37637. Título de Especialista em Medicina de Família e Comunidade, SBMFC (2024). Abordagem em medicina do estilo de vida (formação MevClinic / MevChange, MEV Brasil).',
  },
  {
    question: 'Quem é a médica com abordagem em medicina do estilo de vida em Curitiba?',
    answer:
      'A Dra. Ligiana Maffini Romanus, médica de família e comunidade (CRM/PR 17731 · RQE 37637), atende no Cristo Rei. Medicina do estilo de vida (MEV) entra como formação e abordagem na consulta de família, não como segunda especialidade no CRM.',
  },
  {
    question: 'Medicina do estilo de vida é especialidade no CRM?',
    answer:
      'Não. A especialidade anunciada é Medicina de Família e Comunidade (título SBMFC 2024). MEV é abordagem e formação (MevClinic / MevChange, MEV Brasil) integrada a essa consulta.',
  },
  {
    question: 'Quais temas a Dra. Ligiana atende em Curitiba?',
    answer:
      'Medicina de Família e Comunidade (especialidade no CRM). Prevenção, saúde da mulher 40+, menopausa, emagrecimento clínico e longevidade entram como áreas de cuidado nessa consulta. Medicina do estilo de vida é formação e abordagem, não segunda especialidade. Cristo Rei. CRM/PR 17731.',
  },
  {
    question: 'Onde fica o consultório?',
    answer:
      'Rua Zeila Moura dos Santos, 101, sala 503, Cristo Rei, Curitiba - PR, 80050-605. Atendimento presencial neste endereço.',
  },
  {
    question: 'Atende por teleconsulta?',
    answer:
      `Sim, teleconsulta para continuidade do cuidado quando indicado clinicamente, além de consultas presenciais em Curitiba. ${languagesNote}`,
  },
  {
    question: 'Quem mora na região metropolitana de Curitiba pode se consultar?',
    answer: serviceAreaNote,
  },
  {
    question: 'A teleconsulta serve para quem está em Curitiba?',
    answer:
      `Sim, quando indicada clinicamente, para continuidade do acompanhamento. A consulta presencial continua no Cristo Rei, em Curitiba. Pacientes da região metropolitana também podem usar teleconsulta nesse mesmo critério. ${languagesNote}`,
  },
  {
    question: 'Como agendar?',
    answer:
      'Pelo WhatsApp (41) 99510-4424 — https://wa.me/5541995104424 — ou e-mail draligianamaffini@gmail.com.',
  },
] as const;

export const nav = [
  { href: '/', label: 'Início' },
  { href: '/sobre/', label: 'Sobre' },
  { href: '/especialidades/', label: 'Áreas de cuidado' },
  { href: '/abordagem/', label: 'Abordagem' },
  { href: '/contato/', label: 'Contato' },
  { href: '/primeira-consulta/', label: 'Primeira consulta' },
] as const;

export const services = [
  {
    title: 'Consulta integral',
    description:
      'Atendimento presencial em Curitiba com tempo dedicado para ouvir, examinar e construir um plano de cuidado personalizado.',
  },
  {
    title: 'Teleconsulta',
    description:
      `Acompanhamento à distância com a mesma atenção clínica, para continuidade do cuidado, inclusive para quem mora na região metropolitana de Curitiba. ${languagesNote}`,
  },
  {
    title: 'Longevidade e estilo de vida',
    description:
      'Estratégias baseadas em evidências para envelhecimento saudável, prevenção e qualidade de vida após os 40 anos.',
  },
  {
    title: 'Saúde da mulher',
    description:
      'Atenção às transições hormonais, rotina, sono, nutrição e bem-estar emocional com abordagem acolhedora.',
  },
] as const;
