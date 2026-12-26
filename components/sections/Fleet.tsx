import type { CSSProperties } from 'react';

/** fleet: text card about the Learn > Earn > Build path beside a 3D tunnel of colour cells and photos (animation: scene:tunnel) */
export default function Fleet() {
  return (
    <section id="fleet" data-8b-section="fleet">
      <div className="fleet__grid">
        <article className="fleet__text m-surface-2">
          <p className="m-badge">The SkillLoop path</p>
          <div className="fleet__copy">
            <h2 className="m-text-3">Learn one. Earn. Then build.</h2>
            <p className="m-text">SkillLoop turns three skills into one real outcome. Pass lessons in web design, graphic design and basic coding. Each first pass adds 30 credits. At 60 credits you unlock the project guide and launch a page, a poster and a small tool for your school or community.</p>
            <ul className="fleet__features m-text-5">
              <li>3 skills, 3 lessons each</li>
              <li>9 quizzes with instant feedback</li>
              <li>30 credits per first pass</li>
              <li>60 credits unlock the project guide</li>
              <li>Quiz scores checked in the database</li>
              <li>A ledger for every credit</li>
            </ul>
            {" "}
            <a className="m-btn" href="/login/">
              <span className="m-btn__label">Start learning</span>
              <svg className="m-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4 12 12 4M5.5 4H12v6.5" />
              </svg>
            </a>
          </div>
        </article>
        <div className="fleet__tunnel">
          <div className="fleet__space">
            <div className="fleet__face fleet__face--floor" data-side="floor">
              <div className="fleet__track">
                <span className="fleet__item fleet__item--amber" style={{ '--fleet-near': "2", '--fleet-len': "2", left: "25%", width: "25%" } as CSSProperties} />
                {" "}
                <span className="fleet__item fleet__item--green" style={{ '--fleet-near': "8", '--fleet-len': "2", left: "75%", width: "25%" } as CSSProperties} />
                {" "}
                <span className="fleet__item fleet__item--orange" style={{ '--fleet-near': "15", '--fleet-len': "2", left: "0", width: "25%" } as CSSProperties} />
              </div>
            </div>
            <div className="fleet__face fleet__face--ceiling" data-side="ceiling">
              <div className="fleet__track">
                <span className="fleet__item fleet__item--purple" style={{ '--fleet-near': "5", '--fleet-len': "2", left: "50%", width: "25%" } as CSSProperties} />
                {" "}
                <span className="fleet__item fleet__item--blue" style={{ '--fleet-near': "13", '--fleet-len': "2", left: "25%", width: "25%" } as CSSProperties} />
              </div>
            </div>
            <div className="fleet__face fleet__face--left" data-side="left">
              <div className="fleet__track">
                <figure className="fleet__item" style={{ '--fleet-near': "1", '--fleet-len': "4", top: "25%", height: "50%" } as CSSProperties}>
                  <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=260&q=60" alt="Students learning together with laptops" width="1600" height="1067" loading="lazy" />
                </figure>
                {" "}
                <span className="fleet__item fleet__item--red" style={{ '--fleet-near': "8", '--fleet-len': "2", top: "50%", height: "25%" } as CSSProperties} />
                {" "}
                <figure className="fleet__item" style={{ '--fleet-near': "13", '--fleet-len': "4", top: "0", height: "50%" } as CSSProperties}>
                  <img src="https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=150&q=60" alt="A student writing notes in a notebook" width="1600" height="1067" loading="lazy" />
                </figure>
              </div>
            </div>
            <div className="fleet__face fleet__face--right" data-side="right">
              <div className="fleet__track">
                <span className="fleet__item fleet__item--blue" style={{ '--fleet-near': "0", '--fleet-len': "2", top: "0", height: "25%" } as CSSProperties} />
                {" "}
                <figure className="fleet__item" style={{ '--fleet-near': "4", '--fleet-len': "4", top: "50%", height: "50%" } as CSSProperties}>
                  <img src="https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=220&q=60" alt="Students at a table talking together" width="1600" height="1067" loading="lazy" />
                </figure>
                {" "}
                <figure className="fleet__item" style={{ '--fleet-near': "11", '--fleet-len': "4", top: "25%", height: "50%" } as CSSProperties}>
                  <img src="https://images.unsplash.com/photo-1513258496099-48168024aec0?auto=format&fit=crop&w=160&q=60" alt="A group of students studying together" width="1600" height="1067" loading="lazy" />
                </figure>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
