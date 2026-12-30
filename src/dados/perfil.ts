/** Dados pessoais e textos do perfil. Fonte única: mude aqui e o site todo acompanha. */
export const perfil = {
  nome: 'Victor Gabriel Santos de Moura',
  nomeCurto: 'Victor Moura',
  linha: 'Estudante de Matemática na UFAL, em Maceió.',

  email: 'victor.moura@ctec.ufal.br',
  github: 'https://github.com/VictorMoura22',
  lattes: 'http://lattes.cnpq.br/2376361460859138',

  resumo: [
    'Sou bacharelando em Matemática no Instituto de Matemática da Universidade Federal de Alagoas, em Maceió.',
    'Este site reúne o que produzo: projetos e notas de estudo.',
  ],

  /** Um item por seção em Sobre mim. `pose` é a forma da folha: ver src/folha/poses.ts. */
  trajetoria: [
    {
      quando: 'Antes da UFAL',
      titulo: 'Ensino técnico',
      texto: 'Ensino Médio Técnico no Instituto Federal de Alagoas.',
      pose: 'plano',
    },
    {
      quando: '2024.1',
      titulo: 'Álgebra Linear',
      texto: 'Monitor da disciplina no Instituto de Matemática da UFAL.',
      pose: 'sela',
    },
    {
      quando: '2025',
      titulo: 'Análise na Reta',
      texto: 'Curso de verão na Universidade Federal de Santa Maria, concluído com conceito A.',
      pose: 'onda',
    },
    {
      quando: '2026',
      titulo: 'Iniciação científica',
      texto: 'Com orientação do professor Hilário Alencar.',
      pose: 'catenoide',
    },
  ],
};
