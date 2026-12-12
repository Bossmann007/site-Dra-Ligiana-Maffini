import hero from '../assets/images/dra-ligiana-maffini-retrato-profissional.jpg';
import lifestyle from '../assets/images/dra-ligiana-maffini-sobretudo-caramelo.jpg';
import seated from '../assets/images/dra-ligiana-maffini-sentada-terno-branco.jpg';
import goldPortrait from '../assets/images/dra-ligiana-maffini-retrato-dourado.jpg';
import portraitSmile from '../assets/images/dra-ligiana-maffini-sorrindo-terno-branco.jpg';
import clinicMoment from '../assets/images/dra-ligiana-maffini-blazer-marinho-bracos-cruzados.jpg';
import consultation from '../assets/images/dra-ligiana-maffini-caminhando-blusa-dourada.jpg';
import clinicPhoto1 from '../assets/images/clinica-dra-ligiana-maffini-sala-de-espera.webp';
import clinicPhoto2 from '../assets/images/consultorio-dra-ligiana-maffini-sala-de-atendimento.webp';
import clinicPhoto3 from '../assets/images/consultorio-dra-ligiana-maffini-poltronas.webp';

export const photos = {
  hero,
  lifestyle,
  seated,
  goldPortrait,
  portraitSmile,
  clinicMoment,
  consultation,
  clinicPhoto1,
  clinicPhoto2,
  clinicPhoto3,
} as const;

/** Home strip: Dra / consultório / Dra / consultório / Dra / consultório */
export const homeGallery = [
  {
    src: seated,
    alt: 'Dra. Ligiana Maffini em retrato profissional sentada',
    caption: 'Presença',
  },
  {
    src: clinicPhoto1,
    alt: 'Sala de espera da clínica da Dra. Ligiana Maffini, com poltronas e TV',
    caption: 'Ambiente',
  },
  {
    src: goldPortrait,
    alt: 'Dra. Ligiana Maffini em retrato editorial dourado',
    caption: 'Cuidado',
  },
  {
    src: clinicPhoto2,
    alt: 'Consultório da Dra. Ligiana Maffini em Curitiba, com mesa de atendimento e poltronas',
    caption: 'Consultório',
  },
  {
    src: lifestyle,
    alt: 'Dra. Ligiana Maffini em retrato descontraído',
    caption: 'Escuta',
  },
  {
    src: clinicPhoto3,
    alt: 'Interior do consultório da Dra. Ligiana Maffini, com poltronas e área de atendimento',
    caption: 'Acolhimento',
  },
] as const;

export const aboutGallery = [
  { src: portraitSmile, alt: 'Retrato sorridente da Dra. Ligiana Maffini' },
  { src: consultation, alt: 'Dra. Ligiana Maffini em ambiente de consulta' },
  { src: clinicMoment, alt: 'Momento de reflexão no consultório' },
] as const;
