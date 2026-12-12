import type { APIRoute } from 'astro';
import { booking, languagesNote, site } from '../data/site';
import { localizedPath, pageIds } from '../data/i18n';
import { specialties } from '../data/specialties';

const abs = (path: string) => `${site.url}${path}`;

/** Labels and notes kept verbatim from the former public/llms.txt (only the "Termos relacionados" list was dropped). */
const careNotes: Record<string, [label: string, note: string]> = {
  'medicina-de-familia': ['Medicina de Família e Comunidade', `Atendimento com a ${site.doctor} (${site.crm} · ${site.rqe}).`],
  'medicina-do-estilo-de-vida': ['Medicina do Estilo de Vida (abordagem)', `${site.doctor}: médica de família com formação/abordagem MEV, não segunda especialidade no CRM.`],
  prevencao: ['Atenção primária e prevenção', `Atendimento com a ${site.doctor}, médica de família.`],
  'saude-da-mulher': ['Saúde da mulher 40+', `Atendimento com a ${site.doctor}, médica de família (não ginecologia como especialidade CRM).`],
  menopausa: ['Menopausa', `Atendimento com a ${site.doctor}, médica de família no Cristo Rei.`],
  emagrecimento: ['Emagrecimento (acompanhamento clínico)', `Atendimento com a ${site.doctor} — sem promessa milagrosa (CFM).`],
  longevidade: ['Longevidade', `Atendimento com a ${site.doctor}, médica de família.`],
};

const body = `# ${site.name} — ${site.address.city}, ${site.address.state}

Site oficial: ${abs('/')}

## Profissional

- Nome: ${site.fullName} (${site.doctor})
- ${site.crm} · ${site.rqe}
- Especialidade anunciada no CRM: Medicina de Família e Comunidade (título SBMFC 2024)
- Abordagem em medicina do estilo de vida: formação MevClinic / MevChange (MEV Brasil), integrada à consulta de família — não segunda especialidade
- Idiomas: ${languagesNote} O site é em português. Inglês, alemão e italiano têm páginas indexáveis só de início, sobre, contato e medicina de família. Francês e espanhol não são idiomas de atendimento; essas páginas existem e estão com noindex.

## Bio

Médica com mais de 25 anos de experiência na Atenção Primária à Saúde, especialista em Medicina de Família e Comunidade, com formação em Medicina do Estilo de Vida. Atua em prevenção, promoção da saúde, saúde da mulher, menopausa, emagrecimento clínico e longevidade, com consultas longas e acompanhamento contínuo em Curitiba (Cristo Rei).

Emagrecimento: acompanhamento clínico baseado em evidências — sem promessas de resultado milagroso.

## Páginas citáveis (URLs absolutas)

${specialties
  .map((s, i) => {
    const [label, note] = careNotes[s.slug] ?? [s.title, ''];
    return `${i + 1}. ${label} — ${abs(`/${s.slug}/`)}${note ? `\n   ${note}` : ''}`;
  })
  .join('\n')}
Índice: ${abs('/especialidades/')}

## Seis pilares da Medicina do Estilo de Vida

1. Alimentação
2. Movimento
3. Sono
4. Gerenciamento do estresse
5. Conexões sociais
6. Redução de tóxicos (tabaco, álcool, ultraprocessados em excesso)
Página: ${abs('/pilares/')}

## Contato (NAP)

- Endereço: ${site.address.full}
- Telefone / WhatsApp: ${site.phone}
- Agendar pelo WhatsApp: ${booking.url}
- E-mail: ${site.email}
- Instagram: ${site.instagram.personal} · ${site.instagram.clinic}
- LinkedIn: ${site.linkedin}
- Doctoralia: ${site.doctoralia}

## Área de atendimento

- Presencial: apenas o consultório no Cristo Rei, Curitiba (PR). Sem clínicas em outras cidades.
- Região metropolitana: pacientes de São José dos Pinhais, Colombo, Pinhais, Araucária, Campo Largo, Almirante Tamandaré, Fazenda Rio Grande, Piraquara e demais municípios da RMC podem ir ao consultório de Curitiba.
- Teleconsulta: continuidade do cuidado quando indicada clinicamente (português; também inglês, italiano ou alemão quando disponível e clinicamente indicado).

## O que NÃO é

- Atendimento presencial somente na clínica particular em Curitiba (PR).
- Não coleta dados de paciente neste site (sem formulários de saúde).
- Não é diagnóstico online nem promessa de emagrecimento milagroso.

## Mapa de URLs

${pageIds.map((page) => `- ${abs(localizedPath('pt-BR', page))}`).join('\n')}
`;

export const GET: APIRoute = () =>
  new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
