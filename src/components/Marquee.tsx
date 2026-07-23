const ITEMS = [
  'KOTLIN', 'KMP', 'KTOR', 'HILT', 'KOIN', 'JETPACK COMPOSE',
  'MVVM', 'MVI', 'CLEAN ARCHITECTURE', 'ROOM', 'RETROFIT',
  'OFFLINE-FIRST', 'DOCKER', 'CI / CD', 'AWS',
];

function Track() {
  return (
    <div className="marquee-track">
      {ITEMS.map((item, i) => (
        <span key={i}>
          {item}{i < ITEMS.length - 1 && <span className="diamond" style={{ margin: '0 20px' }}>◆</span>}
        </span>
      ))}
    </div>
  );
}

export default function Marquee() {
  return (
    <section className="marquee-wrap" aria-hidden="true">
      <div className="marquee">
        <Track />
        <Track />
      </div>
    </section>
  );
}
