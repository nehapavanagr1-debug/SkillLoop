import PassedReel from '@/components/ui/PassedReel';

const PHOTOS = [
  { id: 'photo-1523240795612-9a054b0db644', alt: 'Two students studying together at a table' },
  { id: 'photo-1522202176988-66273c2fd55f', alt: 'Students learning together with laptops' },
  { id: 'photo-1427504494785-3a9ca7044f45', alt: 'A full classroom during a lesson' },
  { id: 'photo-1543269865-cbf427effbad', alt: 'Students talking around a study table' },
  { id: 'photo-1517842645767-c639042777db', alt: 'A student writing notes in a notebook' },
  { id: 'photo-1524178232363-1fb2b075b655', alt: 'A class listening to a peer presentation' },
  { id: 'photo-1531482615713-2afd69097998', alt: 'Two students working on a laptop together' },
  { id: 'photo-1503676260728-1c00da094a0b', alt: 'A student reading a book in a library' }
];

/** passed: heading with a looping reel of eight photos and three fictional demo stories */
export default function Passed() {
  return (
    <section id="passed" data-8b-section="passed">
      <div className="passed__head">
        <p className="m-badge">Fictional demo stories</p>
        <h2 className="m-text-3" data-8b-motion="lanes" data-8b-split="lines">From curious to built.</h2>
        <p className="m-text">Maya, Arjun and Zoya are demo students. Each one turned a few short lessons into a project people can use.</p>
      </div>
      <PassedReel>
        <ul className="passed__track" data-8b-items=":scope > .passed__item">
          {[...PHOTOS, ...PHOTOS].map((photo, index) => {
            const copy = index >= PHOTOS.length;
            return (
              <li className="passed__item" key={index} aria-hidden={copy ? 'true' : undefined}>
                <img src={`https://images.unsplash.com/${photo.id}?auto=format&fit=crop&w=750&q=60`} alt={copy ? '' : photo.alt} width="1600" height="1067" loading="lazy" />
              </li>
            );
          })}
        </ul>
      </PassedReel>
      <ul className="passed__quotes" data-8b-items=":scope > .passed__quote">
        <li className="passed__quote m-surface" data-8b-motion="cell">
          <blockquote className="m-text-6">“I passed the three web design lessons, earned 90 credits and built our debate club’s first website.”</blockquote>
          <p className="m-text-5">Maya · Web Design · built a club website</p>
        </li>
        <li className="passed__quote m-surface" data-8b-motion="cell">
          <blockquote className="m-text-6">“The poster lesson changed how I design. One message, one action. Our fest poster got scanned 40 times in a week.”</blockquote>
          <p className="m-text-5">Arjun · Graphic Design · built a fest poster</p>
        </li>
        <li className="passed__quote m-surface" data-8b-motion="cell">
          <blockquote className="m-text-6">“I built a study planner in one HTML file. My class uses it every exam week.”</blockquote>
          <p className="m-text-5">Zoya · Basic Coding · built a study planner</p>
        </li>
      </ul>
    </section>
  );
}
