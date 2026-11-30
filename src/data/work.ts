/* Case studies for the Android projects: what each one solves, how it's built and why. */

type T = { en: string; es: string };

export type WorkMedia = {
  /** Screen recordings, each shown looping in its own phone frame (portrait, muted). */
  videos?: { src: string; webm?: string; poster?: string }[];
  /** Portrait app screenshots, shown in phone frames when there's no video. */
  shots?: string[];
  /** The screenshots or recordings already include a device frame, so don't draw another. */
  framed?: boolean;
  /** A wide extra image, e.g. the web dashboard. */
  wide?: { src: string; caption: T };
  /** Skip the cover when it would only repeat the architecture diagram further down. */
  noCover?: boolean;
};

export type Diagram = {
  /** Items may span two lines with '\n'. */
  layers: { name: string; items: T }[];
  /** Optional labels on the two arrows: presentation→domain, domain→data. */
  edges?: [T, T];
  /** Which layer the external services hang off (default: the bottom one). */
  wireFrom?: number;
  services: { name: string; note: T }[];
};

export type WorkProject = {
  slug: string;
  title: string;
  kind: string;
  year: string;
  cover: string;
  lede: T;
  context: T;
  platform: string;
  stack: string[];
  repo: string;
  facts: { value: string; label: T }[];
  problem: T;
  solution: T;
  features: T[];
  diagram: Diagram;
  decisions: { title: T; body: T }[];
  learned: T;
  media: WorkMedia;
};

export const WORK: WorkProject[] = [
  {
    slug: 'schedy',
    title: 'Schedy',
    kind: 'Android',
    year: '2025',
    cover: '/img/projects/s&r-cover.webp',
    lede: {
      en: 'Finds the evening a whole tabletop group can actually play, without the endless group chat. Everyone marks their days, the app ranks the dates and the game master picks one.',
      es: 'Encuentra la tarde en la que todo un grupo de rol puede jugar de verdad, sin el chat interminable. Cada uno marca sus días, la app ordena las fechas y el máster elige.',
    },
    context: { en: 'Personal project', es: 'Proyecto personal' },
    platform: 'Android 10+',
    stack: ['Kotlin', 'Jetpack Compose', 'Hilt', 'Coroutines · Flow', 'Firestore', 'FCM', 'WorkManager', 'Cloud Functions'],
    repo: 'https://github.com/pach24/Schedy',
    facts: [
      { value: 'Live', label: { en: 'availability grid, no polling', es: 'cuadrícula de disponibilidad, sin sondeo' } },
      { value: '0', label: { en: 'sign-ups to join a session', es: 'registros para unirse a una sesión' } },
      { value: '4', label: { en: 'attendance tiers for every date', es: 'niveles de asistencia por fecha' } },
    ],
    problem: {
      en: 'Someone asks who can play on Friday, four people answer at different times, two change their mind, and a week later the group still has no date.',
      es: 'Alguien pregunta quién puede el viernes, cuatro responden a horas distintas, dos cambian de idea y una semana después el grupo sigue sin fecha.',
    },
    solution: {
      en: 'Create a session and share a six-character code or a link. Everyone marks the days they can make it on a grid that updates live. Dates come sorted by how much of the group shows up, the game master sets one and everybody gets a push, plus a reminder the evening before.',
      es: 'Creas una sesión y compartes un código de seis caracteres o un enlace. Cada uno marca los días que puede en una cuadrícula que se actualiza en directo. Las fechas salen ordenadas por cuánta gente puede, el máster fija una y todos reciben un aviso, más un recordatorio la tarde anterior.',
    },
    features: [
      { en: 'Shared notes for plot, loot and characters, with tags and templates', es: 'Notas compartidas de trama, botín y personajes, con etiquetas y plantillas' },
      { en: 'A countdown to the next session, down to the second', es: 'Cuenta atrás hasta la próxima sesión, al segundo' },
      { en: 'Spanish and English, light and dark, and a custom glass design system', es: 'Español e inglés, modo claro y oscuro, y un sistema de diseño propio con cristal' },
      { en: 'One-tap “add to calendar”', es: '«Añadir al calendario» con un toque' },
    ],
    diagram: {
      layers: [
        { name: 'Presentation', items: { en: 'Compose · MVVM · one StateFlow per screen', es: 'Compose · MVVM · un StateFlow por pantalla' } },
        { name: 'Domain', items: { en: 'Plain Kotlin · one use case per operation', es: 'Kotlin puro · un caso de uso por operación' } },
        { name: 'Data', items: { en: 'Firestore · FCM · WorkManager', es: 'Firestore · FCM · WorkManager' } },
      ],
      services: [
        { name: 'Firestore', note: { en: 'Sessions, live', es: 'Sesiones en directo' } },
        { name: 'Cloud Function', note: { en: 'Publishes pushes', es: 'Publica los avisos' } },
        { name: 'Hosting', note: { en: 'App Links + fallback', es: 'App Links + respaldo' } },
      ],
    },
    decisions: [
      {
        title: { en: 'Real-time for real', es: 'Tiempo real de verdad' },
        body: {
          en: 'Firestore listeners wrapped in callbackFlow feed each screen’s StateFlow. When another player taps a day, your grid moves.',
          es: 'Los listeners de Firestore, envueltos en callbackFlow, alimentan el StateFlow de cada pantalla. Cuando otro jugador marca un día, tu cuadrícula se mueve.',
        },
      },
      {
        title: { en: 'Join without signing up', es: 'Entrar sin registrarse' },
        body: {
          en: 'Players come in through anonymous auth. The shared link is a verified Android App Link that opens the join screen with the code already filled in, with a web fallback for people without the app.',
          es: 'Los jugadores entran con autenticación anónima. El enlace compartido es un App Link verificado que abre la pantalla de unirse con el código ya puesto, y hay una página de respaldo para quien no tiene la app.',
        },
      },
      {
        title: { en: 'Notifications without echo', es: 'Avisos sin eco' },
        body: {
          en: 'A Cloud Function publishes data-only messages to the session’s topic, so the phone that caused a change can drop its own notification. Reminders are scheduled locally with WorkManager and rescheduled when the date moves.',
          es: 'Una Cloud Function publica mensajes solo de datos en el topic de la sesión, así el móvil que provocó el cambio descarta su propio aviso. Los recordatorios se programan en local con WorkManager y se reprograman si cambia la fecha.',
        },
      },
      {
        title: { en: 'Firebase stays in one layer', es: 'Firebase se queda en una capa' },
        body: {
          en: 'No ViewModel knows a repository, and Firebase only exists in the data layer. One Hilt module binds each domain interface to its implementation: the single seam to swap the backend.',
          es: 'Ningún ViewModel conoce un repositorio y Firebase solo existe en la capa de datos. Un módulo de Hilt une cada interfaz del dominio con su implementación: la única costura para cambiar de backend.',
        },
      },
    ],
    learned: {
      en: 'Getting App Links verified taught me how much of mobile work happens outside the app: signing certificates, hosting and the rules that tie them together.',
      es: 'Verificar los App Links me enseñó cuánto del trabajo móvil ocurre fuera de la app: certificados de firma, hosting y las reglas que los unen.',
    },
    media: {
      // Recordings with their own device frame and a transparent background (WebM), MP4 for Safari.
      videos: [
        { src: '/img/work/schedy/claro.mp4', webm: '/img/work/schedy/claro.webm', poster: '/img/work/schedy/claro-poster.webp' },
        { src: '/img/work/schedy/oscuro.mp4', webm: '/img/work/schedy/oscuro.webm', poster: '/img/work/schedy/oscuro-poster.webp' },
      ],
      framed: true,
    },
  },
  {
    slug: 'minerva',
    title: 'Minerva',
    kind: 'ML · Android',
    year: '2025',
    cover: '/img/projects/minerva-cover.webp',
    lede: {
      en: 'Predicts which students are at risk of failing, so teachers can step in while there is still time. One machine-learning backend, a web dashboard and a native Android app.',
      es: 'Predice qué alumnos están en riesgo de suspender, para que el profesor pueda actuar cuando aún hay margen. Un backend con machine learning, un panel web y una app Android nativa.',
    },
    context: { en: 'Final project, DAM', es: 'Proyecto final de DAM' },
    platform: 'Android 8.0+ · Web',
    stack: ['Kotlin', 'Jetpack Compose', 'Hilt', 'Retrofit', 'DataStore', 'FastAPI', 'scikit-learn', 'Supabase'],
    repo: 'https://github.com/pach24/Minerva',
    facts: [
      { value: '4', label: { en: 'risk levels, from low to critical', es: 'niveles de riesgo, de bajo a crítico' } },
      { value: '23', label: { en: 'features per student', es: 'variables por alumno' } },
      { value: '0.985', label: { en: 'F1 in cross-validation, on synthetic data', es: 'de F1 en validación cruzada, con datos sintéticos' } },
    ],
    problem: {
      en: 'A teacher usually finds out a student is struggling when the grade is already in. By then there is little left to do. The signals were there earlier, spread across marks, attendance and their own notes, but nobody had them in one place.',
      es: 'Un profesor suele darse cuenta de que un alumno va mal cuando la nota ya está puesta, y entonces queda poco por hacer. Las señales estaban antes, repartidas entre notas, asistencia y sus propias observaciones, pero nadie las tenía juntas.',
    },
    solution: {
      en: 'The teacher loads the group as a CSV. A model classifies every student into a risk level with a pass probability, and each prediction is saved so the history can be checked later. The same API serves a web dashboard and the Android app.',
      es: 'El profesor carga el grupo en un CSV. Un modelo clasifica a cada alumno en un nivel de riesgo con su probabilidad de aprobar, y cada predicción se guarda para poder consultar el historial. La misma API sirve a un panel web y a la app Android.',
    },
    features: [
      { en: 'Batch prediction for a whole group in one request', es: 'Predicción de un grupo entero en una sola petición' },
      { en: 'Per-student detail with a breakdown of every metric', es: 'Detalle por alumno con el desglose de cada métrica' },
      { en: 'The teacher’s written feedback turned into a score by a small NLP step', es: 'Las observaciones escritas del profesor convertidas en una puntuación con un paso de NLP' },
      { en: 'Login with Supabase Auth and a session that survives restarts', es: 'Login con Supabase Auth y una sesión que sobrevive a cerrar la app' },
    ],
    diagram: {
      layers: [
        { name: 'Presentation', items: { en: 'Compose screens · ViewModels · Navigation', es: 'Pantallas Compose · ViewModels · Navegación' } },
        { name: 'Domain', items: { en: 'Models · use cases · repository interfaces', es: 'Modelos · casos de uso · interfaces de repositorio' } },
        { name: 'Data', items: { en: 'Retrofit + OkHttp · DataStore · CSV parser', es: 'Retrofit + OkHttp · DataStore · lector de CSV' } },
      ],
      services: [
        { name: 'FastAPI', note: { en: 'Random forest + SGD', es: 'Random forest + SGD' } },
        { name: 'Supabase Auth', note: { en: 'Login and tokens', es: 'Login y tokens' } },
        { name: 'Supabase DB', note: { en: 'Prediction history', es: 'Historial de predicciones' } },
      ],
    },
    decisions: [
      {
        title: { en: 'One backend, two clients', es: 'Un backend, dos clientes' },
        body: {
          en: 'The web uses a server session and the app sends a Bearer token, but both reach the same endpoints. The model, the validation and the history live in one place.',
          es: 'La web usa una sesión de servidor y la app envía un token Bearer, pero las dos llegan a los mismos endpoints. El modelo, la validación y el historial viven en un solo sitio.',
        },
      },
      {
        title: { en: 'Tokens checked locally', es: 'Tokens verificados en local' },
        body: {
          en: 'The backend verifies the Supabase JWT against its public keys (JWKS, ES256) instead of asking Supabase on every request. No extra round trip per prediction.',
          es: 'El backend verifica el JWT de Supabase con sus claves públicas (JWKS, ES256) en vez de preguntar a Supabase en cada petición. Ningún viaje extra por predicción.',
        },
      },
      {
        title: { en: 'A session that doesn’t drop', es: 'Una sesión que no se cae' },
        body: {
          en: 'An OkHttp TokenAuthenticator renews an expired token and retries the call, so the teacher never gets logged out in the middle of an analysis.',
          es: 'Un TokenAuthenticator de OkHttp renueva el token caducado y repite la llamada, así que el profesor nunca pierde la sesión a mitad de un análisis.',
        },
      },
      {
        title: { en: 'A model that keeps learning', es: 'Un modelo que sigue aprendiendo' },
        body: {
          en: 'Next to the random forest, tuned with GridSearchCV, an SGD classifier accepts new data through partial_fit without retraining from scratch.',
          es: 'Junto al random forest, ajustado con GridSearchCV, un clasificador SGD acepta datos nuevos con partial_fit sin reentrenar desde cero.',
        },
      },
    ],
    learned: {
      en: 'The score looks great because the data is synthetic. A model is only as honest as its data, and the real next step is validating it with a school’s anonymised records.',
      es: 'La métrica luce muy bien porque los datos son sintéticos. Un modelo es tan honesto como sus datos, y el siguiente paso real es validarlo con datos anonimizados de un centro.',
    },
    media: {
      videos: [
        { src: '/img/work/minerva/login.mp4', poster: '/img/work/minerva/login-poster.webp' },
        { src: '/img/work/minerva/evaluar.mp4', poster: '/img/work/minerva/evaluar-poster.webp' },
      ],
      wide: { src: '/img/work/minerva/captura-web.webp', caption: { en: 'The web dashboard, on the same API', es: 'El panel web, sobre la misma API' } },
    },
  },
  {
    slug: 'recon-engine',
    title: 'Recon Engine',
    kind: 'Backend · Java',
    year: '2026',
    cover: '/img/projects/recon-cover.webp',
    lede: {
      en: 'Finds the transactions that don’t add up between systems that should agree. Four Spring Boot microservices talking through Kafka, with a legacy Oracle database in the mix.',
      es: 'Encuentra las transacciones que no cuadran entre sistemas que deberían coincidir. Cuatro microservicios Spring Boot que se hablan por Kafka, con una base de datos Oracle heredada de por medio.',
    },
    context: { en: 'Personal project', es: 'Proyecto personal' },
    platform: 'Docker Compose',
    stack: ['Java 17', 'Spring Boot 3', 'Kafka (KRaft)', 'PostgreSQL 16', 'Oracle 23c', 'Maven', 'Docker', 'Testcontainers'],
    repo: 'https://github.com/pach24/recon-engine',
    facts: [
      { value: '4', label: { en: 'independent microservices', es: 'microservicios independientes' } },
      { value: '3', label: { en: 'kinds of source: CSV, REST and legacy Oracle', es: 'tipos de fuente: CSV, REST y Oracle heredado' } },
      { value: '1', label: { en: 'command to run the whole stack', es: 'comando para levantar todo el sistema' } },
    ],
    problem: {
      en: 'Banks, insurers and retailers get the same data from several systems that rarely agree: a payment shows up in core banking but not in the accounting ledger. Finding those gaps by hand takes thousands of hours.',
      es: 'Bancos, aseguradoras y grandes comercios reciben los mismos datos de varios sistemas que casi nunca coinciden: un pago aparece en el core bancario pero no en contabilidad. Encontrar esos huecos a mano cuesta miles de horas.',
    },
    solution: {
      en: 'Every source is normalised into one transaction model and published to Kafka. The engine groups records by transaction, compares what each system says and saves the result as matched, discrepancy or pending. Discrepancies trigger alerts and everything feeds a status report.',
      es: 'Cada fuente se normaliza a un único modelo de transacción y se publica en Kafka. El motor agrupa los registros por transacción, compara lo que dice cada sistema y guarda el resultado como cuadrado, discrepancia o pendiente. Las discrepancias disparan alertas y todo alimenta un informe de estado.',
    },
    features: [
      { en: 'Bulk CSV upload where one bad row never fails the whole file, with errors reported per line', es: 'Carga masiva de CSV en la que una fila mala nunca tumba el archivo, con errores por línea' },
      { en: 'Configurable tolerance when comparing amounts', es: 'Tolerancia configurable al comparar importes' },
      { en: 'A poller that reads unprocessed rows from the legacy Oracle system', es: 'Un poller que lee las filas sin procesar del sistema Oracle heredado' },
      { en: 'Health checks on every service, plus Spring Actuator', es: 'Health checks en cada servicio, más Spring Actuator' },
    ],
    diagram: {
      layers: [
        { name: 'ingestion-service', items: { en: 'CSV · REST · legacy Oracle poller\nNormalises to one transaction model', es: 'CSV · REST · poller de Oracle heredado\nNormaliza a un único modelo de transacción' } },
        { name: 'reconciliation-engine', items: { en: 'Groups by transaction · compares sources\nMatched · discrepancy · pending', es: 'Agrupa por transacción · compara fuentes\nCuadrado · discrepancia · pendiente' } },
        { name: 'alert-service · reporting-service', items: { en: 'Notifies every discrepancy · status reports', es: 'Avisa de cada discrepancia · informes de estado' } },
      ],
      edges: [{ en: 'raw.transactions', es: 'raw.transactions' }, { en: 'matched · discrepancies', es: 'matched · discrepancies' }],
      wireFrom: 1,
      services: [
        { name: 'Kafka', note: { en: 'Events, KRaft mode', es: 'Eventos, modo KRaft' } },
        { name: 'PostgreSQL 16', note: { en: 'Reconciliation results', es: 'Resultados' } },
        { name: 'Oracle 23c', note: { en: 'Legacy system', es: 'Sistema heredado' } },
      ],
    },
    decisions: [
      {
        title: { en: 'The legacy system stays at the edge', es: 'Lo heredado se queda en el borde' },
        body: {
          en: 'Oracle is read by the ingestion service, which republishes its rows like any other source. The engine only ever sees the common model and never talks to two databases.',
          es: 'Oracle lo lee el servicio de ingesta, que republica sus filas como cualquier otra fuente. El motor solo ve el modelo común y nunca habla con dos bases de datos.',
        },
      },
      {
        title: { en: 'Tests against real databases', es: 'Tests contra bases de datos reales' },
        body: {
          en: 'Integration tests start real PostgreSQL and Oracle containers with Testcontainers instead of H2, because dialects and constraints differ, and that’s where bugs hide.',
          es: 'Los tests de integración arrancan PostgreSQL y Oracle reales con Testcontainers en vez de H2, porque los dialectos y las restricciones cambian, y ahí es donde se esconden los fallos.',
        },
      },
      {
        title: { en: 'Kafka without Zookeeper', es: 'Kafka sin Zookeeper' },
        body: {
          en: 'KRaft mode keeps metadata inside Kafka: one less stateful service to size, monitor and upgrade.',
          es: 'El modo KRaft guarda los metadatos dentro de Kafka: un servicio con estado menos que dimensionar, vigilar y actualizar.',
        },
      },
      {
        title: { en: 'Small images, familiar build', es: 'Imágenes pequeñas, build conocido' },
        body: {
          en: 'Multi-stage Dockerfiles take each image from about 700 MB to 180 MB. Maven multi-module, because it’s what banking teams and their pipelines already run.',
          es: 'Los Dockerfile multietapa bajan cada imagen de unos 700 MB a 180 MB. Maven multimódulo, porque es lo que ya usan los equipos de banca y sus pipelines.',
        },
      },
    ],
    learned: {
      en: 'Matching data is the easy part. The real design work is deciding what happens when two systems disagree, and making that visible to the people who have to act on it.',
      es: 'Cruzar datos es la parte fácil. El diseño de verdad está en decidir qué pasa cuando dos sistemas no coinciden, y en hacerlo visible para quien tiene que actuar.',
    },
    media: { noCover: true },
  },
  {
    slug: 'iberqube',
    title: 'IberQube',
    kind: 'Android',
    year: '2026',
    cover: '/img/projects/IB2026FranciscoPG-cover.webp',
    lede: {
      en: 'An app to check electricity and gas bills and manage e-billing, built in four modules so the business logic doesn’t depend on the UI or on where the data comes from.',
      es: 'Una app para consultar facturas de luz y gas y gestionar la factura electrónica, construida en cuatro módulos para que la lógica de negocio no dependa de la interfaz ni del origen de los datos.',
    },
    context: { en: 'Training project, in deliveries', es: 'Proyecto de formación, por entregas' },
    platform: 'Android 10+',
    stack: ['Kotlin', 'Jetpack Compose', 'Material 3 Expressive', 'Hilt', 'Retrofit', 'Room', 'Firebase'],
    repo: 'https://github.com/pach24/IB2026FranciscoPG',
    facts: [
      { value: '4', label: { en: 'Gradle modules with a pure domain', es: 'módulos Gradle con un dominio puro' } },
      { value: '1 tap', label: { en: 'to switch between mock and real API', es: 'para cambiar entre datos simulados y API real' } },
      { value: '4', label: { en: 'steps in each e-billing wizard', es: 'pasos en cada asistente de factura electrónica' } },
    ],
    problem: {
      en: 'A bills app has to be built and tested before the backend is ready, look right when the network fails, and let the business turn features on or off without a new release.',
      es: 'Una app de facturas tiene que poder construirse y probarse antes de que el backend esté listo, comportarse bien cuando falla la red y dejar que negocio active o desactive funciones sin publicar una versión nueva.',
    },
    solution: {
      en: 'Bills grouped by supply and date, filters, and wizards to turn on or change e-billing with SMS verification. The data source can be switched live between local JSON and a real server, and Firebase handles analytics and remote feature flags.',
      es: 'Facturas agrupadas por suministro y fecha, filtros y asistentes para activar o modificar la factura electrónica con verificación por SMS. La fuente de datos se cambia en directo entre JSON local y un servidor real, y Firebase se encarga de la analítica y de los flags remotos.',
    },
    features: [
      { en: 'Skeleton loading with shimmer and pull-to-refresh in every state', es: 'Carga con skeleton y shimmer y pull-to-refresh en todos los estados' },
      { en: 'Different screens for a server error and a connection error, with retry', es: 'Pantallas distintas para error de servidor y de conexión, con reintento' },
      { en: 'Tabs that switch themselves when a supply type has no bills', es: 'Pestañas que cambian solas si un tipo de suministro no tiene facturas' },
      { en: 'Real-time field validation in the wizards', es: 'Validación en tiempo real en los asistentes' },
    ],
    diagram: {
      layers: [
        { name: ':presentation', items: { en: 'Compose UI → ViewModel → UseCase\nUiState / UiEvent · StateFlow / SharedFlow', es: 'Compose UI → ViewModel → UseCase\nUiState / UiEvent · StateFlow / SharedFlow' } },
        { name: ':domain', items: { en: 'UseCase · Repository (interface) · Model · Analytics', es: 'UseCase · Repository (interfaz) · Model · Analytics' } },
        { name: ':data', items: { en: 'Retrofit / RetroMock · Room · Firebase SDK\nRepositoryImpl · Mappers · DTO', es: 'Retrofit / RetroMock · Room · Firebase SDK\nRepositoryImpl · Mappers · DTO' } },
      ],
      edges: [{ en: 'calls', es: 'llama a' }, { en: 'implemented in', es: 'implementado en' }],
      services: [
        { name: 'Retrofit → Mockoon', note: { en: 'Real server, port 3001', es: 'Servidor real, :3001' } },
        { name: 'RetroMock', note: { en: 'Local JSON in assets/', es: 'JSON local en assets/' } },
        { name: 'Firebase', note: { en: 'Analytics · Remote Config', es: 'Analytics · Remote Config' } },
      ],
    },
    decisions: [
      {
        title: { en: 'A domain with no Android in it', es: 'Un dominio sin Android' },
        body: {
          en: ':domain knows neither :data nor :presentation, and doesn’t depend on the Android framework. Hilt in :app wires the implementations in.',
          es: ':domain no conoce ni :data ni :presentation, y no depende del framework de Android. Hilt, desde :app, conecta las implementaciones.',
        },
      },
      {
        title: { en: 'Swap the data source live', es: 'Cambiar la fuente en directo' },
        body: {
          en: 'The toggle on the main screen calls SetMockUseCase, which updates a flag in ConfigurationRepository; Hilt injects RetroMock (local JSON) or Retrofit against Mockoon on the next cycle. No restart, and every state can be tested on purpose.',
          es: 'El interruptor de la pantalla principal llama a SetMockUseCase, que actualiza un flag en ConfigurationRepository; Hilt inyecta RetroMock (JSON local) o Retrofit contra Mockoon en el siguiente ciclo. Sin reiniciar, y con cada estado comprobable a propósito.',
        },
      },
      {
        title: { en: 'Analytics without coupling', es: 'Analítica sin acoplar' },
        body: {
          en: 'The UI talks to an AnalyticsTracker interface in :domain; the Firebase version lives in :data. Changing provider touches one class.',
          es: 'La interfaz habla con un AnalyticsTracker definido en :domain y la versión de Firebase vive en :data. Cambiar de proveedor toca una sola clase.',
        },
      },
      {
        title: { en: 'Features behind a remote flag', es: 'Funciones tras un flag remoto' },
        body: {
          en: 'Remote Config’s gas_contracts_enabled shows or hides gas contracts in real time, without publishing a new version.',
          es: 'El flag gas_contracts_enabled de Remote Config muestra u oculta los contratos de gas en tiempo real, sin publicar una versión nueva.',
        },
      },
    ],
    learned: {
      en: 'Working in deliveries showed me the value of clear module boundaries: each delivery added Firebase, filters or wizards without touching what already worked.',
      es: 'Trabajar por entregas me enseñó el valor de unos límites claros entre módulos: cada entrega añadió Firebase, filtros o asistentes sin tocar lo que ya funcionaba.',
    },
    media: {},
  },
];

export const WORK_LABELS = {
  en: { back: 'All projects', role: 'Context', platform: 'Platform', stack: 'Stack', code: 'View code on GitHub', problem: 'The problem', solution: 'The solution', arch: 'Architecture', decisions: 'Technical decisions', learned: 'What I learned', next: 'Next project', notfound: 'Project not found.' },
  es: { back: 'Todos los proyectos', role: 'Contexto', platform: 'Plataforma', stack: 'Stack', code: 'Ver el código en GitHub', problem: 'El problema', solution: 'La solución', arch: 'Arquitectura', decisions: 'Decisiones técnicas', learned: 'Qué aprendí', next: 'Siguiente proyecto', notfound: 'Proyecto no encontrado.' },
};
