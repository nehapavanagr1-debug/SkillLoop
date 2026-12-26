// One square per credit on each card (the scene script animates them).
const cells = (credits: number) => Array.from({ length: credits }, (_, index) => <span className="prices__cell" key={index} />);

/** prices: three credit cards with a credit amount, a description and a button, plus a row of squares per credit (animation: scene:hours) */
export default function Prices() {
  return (
    <section id="prices" data-8b-section="prices">
      <div className="prices__head">
        <p className="m-badge">Credits</p>
        <h2 className="m-text-3" data-8b-motion="lanes" data-8b-split="lines">No price tags. Just credits.</h2>
        <p className="m-text">SkillLoop uses skill credits, not money. Every square below is one credit. Pass lessons to earn credits, then spend 60 once to open the project guide. Credits have no cash value and cannot be changed into money.</p>
      </div>
      <ul className="prices__list" data-8b-items=":scope > .prices__card" data-8b-fixed="3">
        <li className="prices__card m-surface">
          <h3 className="m-text-4">Pass a lesson</h3>
          <p className="prices__price m-text-3">30</p>
          <p className="m-text-5"><data className="prices__hours" value="30">30 credits</data> · per lesson</p>
          <div className="prices__cells" aria-hidden="true">{cells(30)}</div>
          <p className="m-text">Every lesson pays 30 credits the first time you pass its three-question quiz. Retakes are free and add nothing.</p>
          {" "}
          <a className="m-btn" href="/login/">
            <span className="m-btn__label">Start a lesson</span>
            <svg className="m-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 12 12 4M5.5 4H12v6.5" />
            </svg>
          </a>
        </li>
        <li className="prices__card m-surface">
          <h3 className="m-text-4">Unlock the project guide</h3>
          <p className="prices__price m-text-3">60</p>
          <p className="m-text-5"><data className="prices__hours" value="60">60 credits</data> · once</p>
          <div className="prices__cells" aria-hidden="true">{cells(60)}</div>
          <p className="m-text">Spend 60 credits once to open the full guide: six steps, project ideas, a starter page and a publishing checklist. It stays open.</p>
          {" "}
          <a className="m-btn" href="/build/?explore=1">
            <span className="m-btn__label">Preview the guide</span>
            <svg className="m-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 12 12 4M5.5 4H12v6.5" />
            </svg>
          </a>
        </li>
        <li className="prices__card m-surface">
          <h3 className="m-text-4">Finish a whole skill</h3>
          <p className="prices__price m-text-3">90</p>
          <p className="m-text-5"><data className="prices__hours" value="90">90 credits</data> · three lessons</p>
          <div className="prices__cells" aria-hidden="true">{cells(90)}</div>
          <p className="m-text">Each skill has three lessons. Finish one full skill and you have earned 90 credits: enough for the project guide and 30 left to keep.</p>
          {" "}
          <a className="m-btn" href="/dashboard/?explore=1">
            <span className="m-btn__label">Explore the lessons</span>
            <svg className="m-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 12 12 4M5.5 4H12v6.5" />
            </svg>
          </a>
        </li>
      </ul>
    </section>
  );
}
