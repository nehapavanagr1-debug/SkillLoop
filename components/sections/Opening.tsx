/** opening: headline "Learn. Earn. Build.", intro, three buttons, and five coloured steps (animation: scene:opening) */
export default function Opening() {
  return (
    <section id="opening" data-8b-section="opening">
      <div className="opening__stages">
        <div className="opening__intro">
          <h1 className="m-text-3" id="opening-title">Learn. Earn. Build.</h1>
          <div className="opening__aside">
            <p className="m-text">SkillLoop helps students go from curiosity to a real project for their school or community. Pass a short lesson, earn 30 Skill Credits, and unlock a guide to build something real.</p>
            <div className="opening__actions">
              <a className="m-btn" href="/login/">
                <span className="m-btn__label">Start free</span>
                <svg className="m-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M4 12 12 4M5.5 4H12v6.5" />
                </svg>
              </a>
              <a className="m-btn-2" href="#included">
                <span className="m-btn__label">See how it works</span>
              </a>
              <a className="m-btn-3" href="/dashboard/?explore=1">
                <span className="m-btn__label">Explore without signing in</span>
                <svg className="m-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M4 12 12 4M5.5 4H12v6.5" />
                </svg>
              </a>
            </div>
          </div>
        </div>
        <ol className="opening__lanes" data-8b-items=":scope > .opening__lane">
          <li className="opening__lane">
            <span className="opening__num m-text-5">01</span>
            <h3 className="opening__name m-text-4">Learn</h3>
            <p className="opening__text m-text">Pick web design, graphic design or basic coding. Each skill has three short lessons.</p>
            <span className="opening__hours m-text-5">3 skills · 9 lessons</span>
          </li>
          <li className="opening__lane">
            <span className="opening__num m-text-5">02</span>
            <h3 className="opening__name m-text-4">Practise</h3>
            <p className="opening__text m-text">Every lesson gives a worked example, a common mistake, a practice task and a tip.</p>
            <span className="opening__hours m-text-5">Example + practice</span>
          </li>
          <li className="opening__lane">
            <span className="opening__num m-text-5">03</span>
            <h3 className="opening__name m-text-4">Pass the quiz</h3>
            <p className="opening__text m-text">Answer three questions with no mistakes. Miss one? Read why, then try again free.</p>
            <span className="opening__hours m-text-5">3 questions</span>
          </li>
          <li className="opening__lane">
            <span className="opening__num m-text-5">04</span>
            <h3 className="opening__name m-text-4">Earn credits</h3>
            <p className="opening__text m-text">Your first pass adds 30 Skill Credits to your wallet. Retakes are free and add nothing.</p>
            <span className="opening__hours m-text-5">30 credits</span>
          </li>
          <li className="opening__lane">
            <span className="opening__num m-text-5">05</span>
            <h3 className="opening__name m-text-4">Build</h3>
            <p className="opening__text m-text">Spend 60 credits once to unlock the project guide and launch something real.</p>
            <span className="opening__hours m-text-5">60 credits</span>
          </li>
        </ol>
      </div>
    </section>
  );
}
