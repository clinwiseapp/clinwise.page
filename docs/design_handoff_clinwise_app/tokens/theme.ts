// ClinWise — tema do app (React Native)
// Paleta da marca 1c: ink (tinta), paper (papel) e signal (ciano clínico).
// Valores em hex/rgba porque o React Native não aceita oklch.

const colors = {
  white: '#FFFFFF',
  'white/40': 'rgba(255, 255, 255, .4)',

  // Ciano clínico — substitui a antiga escala "lime".
  // Use 600 para texto e links sobre fundo claro (contraste AA);
  // 500 para preenchimentos, barras e anéis; 400 sobre fundo escuro (ink).
  signal: {
    100: '#EDFAFA', // fundo de diagrama / destaque muito leve
    200: '#D8F5F5', // fundo de ícone, dica do checklist
    400: '#16BBBC', // sinal sobre ink (botão Gravar, CTA no escuro)
    500: '#009B9E', // sinal principal (anel do Med-Score, barras, itens atendidos)
    '600/10': 'rgba(0, 124, 125, 0.1)',
    '600/50': 'rgba(0, 124, 125, 0.5)',
    600: '#007C7D', // texto e links em ciano sobre papel
    '700/5': 'rgba(0, 94, 95, 0.05)',
    '700/10': 'rgba(0, 94, 95, 0.1)',
    700: '#005E5F', // hover/pressed de texto em ciano
    800: '#0A3A3C',
    900: '#062426',
  },

  support: {
    ambar: '#EBA941', // atenção
    green: '#21763C', // acerto, variação positiva (“+6”)
    'green/10': 'rgba(33, 118, 60, 0.1)',
    orange: '#9A3C00', // selo “excluir” nos diferenciais
    'orange/10': '#FFE7D9', // fundo do selo “excluir”
    red: '#D24D42', // gravando
    'red/10': 'rgba(210, 77, 66, 0.1)',
    teal: '#009B9E', // = signal.500, mantido para gráficos
    tomato: '#A43C2F', // ação destrutiva (“Sair da conta”)
    yellow: '#E8C468', // gráficos
  },

  // Neutros levemente esverdeados da marca.
  gray: {
    100: '#F7F8F7', // paper — fundo das telas
    200: '#F3F5F4', // blocos de código, faixas
    300: '#EDF0EE', // divisórias internas de lista, trilho de barras
    400: '#E4E8E6', // paper-2 — controles segmentados, cards secundários
    450: '#C8CFCB', // borda de input, área de upload tracejada
    500: '#DCE0DE', // line — bordas de card, itens não atendidos
    550: '#B4BFC4', // texto secundário sobre ink
    600: '#8A9599', // texto apagado, rótulos mono
    650: '#6B7A80', // legendas
    '700/10': 'rgba(70, 84, 90, 0.1)',
    '700/50': 'rgba(70, 84, 90, 0.5)',
    700: '#46545A', // texto de apoio
    800: '#2B373C', // texto corrido longo
  },

  // Tinta da marca.
  black: {
    600: '#3A464C', // ink-3 — bordas sobre fundo escuro
    700: '#222E34', // ink-2 — superfícies sobre ink
    800: '#10171C', // ink — texto principal, botões primários, fundo escuro
    900: '#0A0F12',
  },

  // Atalhos semânticos (prefira estes nos componentes).
  brand: {
    ink: '#10171C',
    paper: '#F7F8F7',
    surface: '#FFFFFF',
    line: '#DCE0DE',
    textMuted: '#46545A',
    signal: '#009B9E',
    signalOnDark: '#16BBBC',
    signalText: '#007C7D',
  },
} as const;

const fontFamily = {
  sans: {
    regular: 'HostGrotesk_400Regular',
    medium: 'HostGrotesk_500Medium',
    semiBold: 'HostGrotesk_600SemiBold',
  },
} as const;

const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 28,
  '3xl': 32,
} as const;

export const theme = {
  colors,
  fontFamily,
  fontSize,
} as const;
