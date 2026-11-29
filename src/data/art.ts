export interface ArtImage {
  src: string;
  video?: string;
  w: number;
  h: number;
  en: string;
  es: string;
}

export interface ArtProject {
  slug: string;
  title: string;
  year?: string;
  cover: string;
  subtitle: { en: string; es: string };
  description: { en: string; es: string };
  tags: string[];
  link?: { url: string; en: string; es: string };
  credit?: { name: string; url?: string; en: string; es: string };
  images: ArtImage[];
}

const base = '/img/art/submarine-corridor/';
const mk = (dir: string) => (n: string, w: number, h: number, en: string, es: string): ArtImage => ({
  src: `/img/art/${dir}/${n}.webp`, w, h, en, es,
});
const img = mk('submarine-corridor');
const sos = mk('system-of-souls');
const wy = mk('wyvern');
const gh = mk('ghost-of-tsushima');
const gu = mk('gunner');
const cr = mk('creature');
const guVideo = (n: string, en: string, es: string): ArtImage => ({
  src: `/img/art/gunner/${n}.webp`, video: `/img/art/gunner/${n}.mp4`, w: 1920, h: 1080, en, es,
});

export const ART_PROJECTS: ArtProject[] = [
  {
    slug: 'creature',
    title: 'Creature',
    year: '2024',
    cover: '/img/art/creature/cover.webp',
    subtitle: {
      en: 'Stylized creature, from a sketch',
      es: 'Criatura estilizada, a partir de un boceto',
    },
    description: {
      en: 'A stylized creature built from a sketch by Leoni Fezz. It goes from the sculpt to a mesh of 31,201 triangles with a 2K texture, and ends with the final renders and a turntable.',
      es: 'Una criatura estilizada creada a partir de un boceto de Leoni Fezz. Va de la escultura a una malla de 31.201 triángulos con una textura de 2K, y termina con los renders finales y un turntable.',
    },
    tags: ['Creature Art', 'Stylized', 'Sculpting', '2K Texture'],
    credit: { name: 'Leoni Fezz', url: 'https://www.artstation.com/artwork/R34K3v', en: 'Based on a sketch by', es: 'A partir del boceto de' },
    images: [
      cr('01', 1920, 1106, 'Final render', 'Render final'),
      cr('02', 1920, 1106, 'Upper body close-up', 'Primer plano del torso'),
      cr('03', 1920, 1106, 'Back view', 'Vista trasera'),
      cr('04', 1920, 739, 'Four views', 'Cuatro vistas'),
      cr('05', 1920, 1201, 'Wireframe', 'Malla (wireframe)'),
      cr('06', 1781, 1238, '31,201 triangles, 2K texture', '31.201 triángulos, textura de 2K'),
      { src: '/img/art/creature/07.webp', video: '/img/art/creature/turntable.mp4', w: 1920, h: 1080, en: 'Turntable', es: 'Turntable' },
      cr('08', 1920, 1089, 'Sculpt, four views', 'Escultura, cuatro vistas'),
      cr('09', 672, 1251, 'Original sketch by Leoni Fezz', 'Boceto original de Leoni Fezz'),
    ],
  },
  {
    slug: 'gunner',
    title: 'Gunner',
    year: '2024',
    cover: '/img/art/gunner/cover.webp',
    subtitle: {
      en: 'Stylized character, from concept art',
      es: 'Personaje estilizado, a partir de un concept art',
    },
    description: {
      en: 'A stylized character built from concept art by Nadezhda Tikhomirova. The project goes from the sculpt and color blockout to a clean mesh with a single 4K texture, and ends with the final render and turntables.',
      es: 'Un personaje estilizado creado a partir de un concept art de Nadezhda Tikhomirova. El proyecto va desde la escultura y el bloqueo de color hasta una malla limpia con una sola textura de 4K, y termina con el render final y turntables.',
    },
    tags: ['Character Art', 'Stylized', 'Sculpting', '4K Texture'],
    credit: { name: 'Nadezhda Tikhomirova', url: 'https://www.artstation.com/artwork/gYY3P', en: 'Based on concept art by', es: 'A partir del concept art de' },
    images: [
      gu('01', 1920, 1920, 'Final render', 'Render final'),
      guVideo('turntable-1', 'Turntable', 'Turntable'),
      gu('02', 1920, 1080, 'Belt and revolver detail', 'Detalle de cinturón y revólveres'),
      gu('03', 1920, 1076, 'UVs, 1 x 4K texture', 'UVs, una textura de 4K'),
      gu('04', 1920, 1080, 'Wireframe in T-pose', 'Malla en T-pose'),
      gu('05', 1920, 1080, 'Clay render', 'Render clay'),
      guVideo('turntable-2', 'Clay turntable', 'Turntable en clay'),
      gu('06', 1920, 1156, 'Sculpt detail', 'Detalle de la escultura'),
      gu('07', 1466, 1206, 'Sculpt, front and side', 'Escultura, frente y perfil'),
      gu('08', 1686, 1080, 'Color blockout', 'Bloqueo de color'),
      gu('09', 1167, 1751, 'Final render II', 'Render final II'),
      gu('10', 1579, 2324, 'Original concept art by Nadezhda Tikhomirova', 'Concept art original de Nadezhda Tikhomirova'),
    ],
  },
  {
    slug: 'wyvern',
    title: 'Wyvern',
    year: '2023',
    cover: '/img/art/wyvern/cover.webp',
    subtitle: {
      en: 'Personal work: creature sculpt',
      es: 'Trabajo personal: escultura de criatura',
    },
    description: {
      en: 'A personal creature project. The wyvern goes from a base sculpt to a detailed sculpt with scales and wings, then polypaint, and it is rendered in Marmoset Toolbag.',
      es: 'Un proyecto personal de criatura. La wyvern pasa de una escultura base a una escultura detallada con escamas y alas, después a polypaint, y se renderiza en Marmoset Toolbag.',
    },
    tags: ['ZBrush', 'Marmoset Toolbag', 'Creature Art', 'Sculpting', 'Personal Work'],
    images: [
      wy('01', 1920, 721, 'Close-up render', 'Render de cerca'),
      wy('02', 1920, 1043, 'Marmoset Toolbag scene', 'Escena en Marmoset Toolbag'),
      wy('03', 1920, 753, 'Base sculpt', 'Escultura base'),
      wy('04', 1920, 836, 'Detailed sculpt', 'Escultura detallada'),
      wy('05', 1610, 1337, 'Head blockout', 'Cabeza, primer bloqueo'),
      wy('06', 1467, 860, 'Polypaint, color study', 'Polypaint, estudio de color'),
      wy('07', 1920, 718, 'Polypaint, full body', 'Polypaint, cuerpo completo'),
      wy('08', 1920, 1080, 'Final render', 'Render final'),
    ],
  },
  {
    slug: 'submarine-corridor',
    title: 'Submarine Corridor',
    year: '2021',
    cover: `${base}cover.webp`,
    subtitle: {
      en: 'Environment art inspired by Wolfenstein II: The New Colossus',
      es: 'Arte de entorno inspirado en Wolfenstein II: The New Colossus',
    },
    description: {
      en: 'A submarine corridor inspired by Wolfenstein II: The New Colossus. The project covers a modular kit, props from clay model to textured asset, a master material, and the final scene assembled and lit in Unreal Engine 5 with a calm and an alarm lighting setup.',
      es: 'Un pasillo de submarino inspirado en Wolfenstein II: The New Colossus. El proyecto incluye un kit modular, props desde el modelo en clay hasta el asset texturizado, un material maestro y la escena final montada e iluminada en Unreal Engine 5, con una iluminación en calma y otra de alarma.',
    },
    tags: ['Unreal Engine 5', 'Environment Art', 'Modular Kit', 'Props', 'PBR', 'Fan Art'],
    images: [
      img('01', 1920, 929, 'Final render', 'Render final'),
      img('21', 1920, 1092, 'Final render II', 'Render final II'),
      img('22', 1920, 740, 'Final render III', 'Render final III'),
      img('23', 1920, 740, 'Final render IV', 'Render final IV'),
      img('24', 1920, 929, 'Final render V', 'Render final V'),
      img('05', 1920, 613, 'Corridor view', 'Vista del pasillo'),
      img('18', 1920, 929, 'Alarm lighting', 'Iluminación de alarma'),
      img('19', 1920, 929, 'Alarm lighting II', 'Iluminación de alarma II'),
      img('20', 1920, 740, 'Wall detail', 'Detalle de pared'),
      img('15', 1920, 1080, 'Hatch door, textured', 'Escotilla, texturizada'),
      img('07', 1920, 1080, 'Hatch door, clay render', 'Escotilla, render clay'),
      img('14', 1920, 1080, 'Fire extinguisher, textured and wireframe', 'Extintor, texturizado y malla'),
      img('10', 1920, 1080, 'Fire extinguisher, clay render', 'Extintor, render clay'),
      img('17', 1920, 1080, 'Pipes, textured', 'Tuberías, texturizadas'),
      img('16', 1920, 1080, 'Pipes, wireframe', 'Tuberías, malla'),
      img('11', 1920, 1080, 'Pipes, clay render', 'Tuberías, render clay'),
      img('12', 1920, 1080, 'Valve, clay render', 'Válvula, render clay'),
      img('13', 1920, 1080, 'Materials', 'Materiales'),
      img('09', 1920, 1042, 'Master material', 'Material maestro'),
      img('08', 1920, 1080, 'Modular kit', 'Kit modular'),
      img('06', 1920, 1036, 'Unreal Engine 5 scene', 'Escena en Unreal Engine 5'),
      img('04', 1920, 613, 'Lighting study', 'Estudio de iluminación'),
      img('02', 1920, 613, 'Wireframe', 'Malla (wireframe)'),
      img('03', 1920, 613, 'Texel density', 'Densidad de texel'),
    ],
  },
  {
    slug: 'ghost-of-tsushima',
    title: 'Ghost of Tsushima',
    year: '2023',
    cover: '/img/art/ghost-of-tsushima/cover.webp',
    subtitle: {
      en: 'Fan art: game-ready samurai outfit',
      es: 'Fan art: atuendo de samurái listo para juego',
    },
    description: {
      en: 'Fan art of a samurai outfit inspired by Ghost of Tsushima, made as a game-ready asset: 55,914 triangles and three texture sets at 4K, 2K and 1K, with diffuse, normal, roughness and metallic maps.',
      es: 'Fan art de un atuendo de samurái inspirado en Ghost of Tsushima, hecho como asset listo para juego: 55.914 triángulos y tres sets de texturas a 4K, 2K y 1K, con mapas de diffuse, normal, roughness y metallic.',
    },
    tags: ['Fan Art', 'Character Art', 'Game-Ready', 'PBR', 'UVs'],
    images: [
      gh('01', 1920, 1152, 'Final render', 'Render final'),
      gh('02', 1920, 927, 'Fabric and prop detail', 'Detalle de tela y accesorios'),
      gh('03', 1920, 1152, 'Textured, with wireframe', 'Texturizado, con malla'),
      gh('04', 1920, 1152, 'Clay render', 'Render clay'),
      gh('05', 1920, 1152, 'Topology, texture sets and UVs', 'Topología, texturas y UVs'),
    ],
  },
  {
    slug: 'system-of-souls',
    title: 'System of Souls',
    year: '2022',
    cover: '/img/art/system-of-souls/cover.webp',
    subtitle: {
      en: 'Released game at Chaotic Lab, on PS4, PS5 and PC',
      es: 'Juego publicado en Chaotic Lab, en PS4, PS5 y PC',
    },
    description: {
      en: 'Screenshots from System of Souls, a first-person puzzle game I worked on at Chaotic Lab. It is out on PS4, PS5 and PC.',
      es: 'Capturas de System of Souls, un juego de puzles en primera persona en el que trabajé en Chaotic Lab. Está disponible en PS4, PS5 y PC.',
    },
    tags: ['Released game', 'Chaotic Lab', 'PS4', 'PS5', 'PC'],
    link: { url: 'https://youtu.be/0Gi3kYuxGVY', en: 'Watch the trailer on YouTube', es: 'Ver el tráiler en YouTube' },
    images: [
      sos('01', 1920, 1010, 'Sector C3', 'Sector C3'),
      sos('02', 1920, 1010, 'Ceiling lights and drone', 'Luces del techo y dron'),
      sos('03', 1920, 1010, 'Sector D5', 'Sector D5'),
      sos('04', 1920, 1010, 'Administration', 'Administración'),
      sos('05', 1920, 1010, 'Sector B1', 'Sector B1'),
      sos('06', 1920, 1010, 'Glass corridor', 'Pasillo de cristal'),
    ],
  },
];
