import { useEffect, useState } from 'react';
import Img from './Img.jsx';

const u = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=70`;
const slides = [
  { img: u('1490750967868-88aa4486c946'), titre: 'Roses de saison', sous: "Un geste simple pour dire l'essentiel." },
  { img: u('1487530811176-3780de880c2d'), titre: 'Tulipes du printemps', sous: 'Des couleurs vives livrées en 24 h.' },
  { img: u('1455659817273-f96807779a8a'), titre: 'Pivoines romantiques', sous: 'Le bouquet préféré des grandes occasions.' },
  { img: u('1561181286-d3fee7d55364'), titre: 'Tournesols solaires', sous: "De la lumière à l'adresse de votre choix." }
];

// Carrousel Bootstrap piloté par React (défilement auto toutes les 5 s)
export default function Slider() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI(x => (x + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, []);
  const aller = d => setI((i + d + slides.length) % slides.length);

  return (
    <section id="accueil" className="carousel slide">
      <ol className="carousel-indicators">
        {slides.map((_, k) => <li key={k} className={k === i ? 'active' : ''} onClick={() => setI(k)} />)}
      </ol>
      <div className="carousel-inner">
        {slides.map((s, k) => (
          <div key={k} className={'carousel-item' + (k === i ? ' active' : '')}>
            <Img className="d-block w-100" src={s.img} alt={s.titre} />
            <div className="carousel-caption">
              <h2>{s.titre}</h2>
              <p>{s.sous}</p>
              <a className="btn btn-primary btn-lg" href="#bouquets">Découvrir nos bouquets</a>
            </div>
          </div>
        ))}
      </div>
      <a className="carousel-control-prev" href="#accueil" role="button" onClick={e => { e.preventDefault(); aller(-1); }}>
        <span className="carousel-control-prev-icon" /><span className="sr-only">Précédent</span>
      </a>
      <a className="carousel-control-next" href="#accueil" role="button" onClick={e => { e.preventDefault(); aller(1); }}>
        <span className="carousel-control-next-icon" /><span className="sr-only">Suivant</span>
      </a>
    </section>
  );
}
