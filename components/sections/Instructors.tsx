/** instructors: three fictional demo student stories with a portrait, outcome, skill and project */ 
export default function Instructors() {
  return (
    <section id="instructors" data-8b-section="instructors">
      <div className="instructors__head">
        <p className="m-badge">Fictional demo stories</p>
        <h2 className="m-text-3" data-8b-motion="lanes" data-8b-split="lines">Learn it. Then build it.</h2>
        <p className="m-text">Maya, Arjun and Zoya are fictional demo students. Each one turned a few short lessons into a project people can use. Explore mode lets you try the same nine lessons right now.</p>
      </div>
      <ul className="instructors__list" data-8b-items=":scope > .instructors__person">
        <li className="instructors__person">
          <figure className="instructors__photo" data-8b-motion="cell">
            <img src="https://images.unsplash.com/photo-1601831155536-39cc6afbd284?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MXx8cG9ydHJhaXQlMjB3b21hbiUyMHNtaWxpbmclMjBjaXR5fGVufDF8MXx8fDE3OTEzOTgxMjN8MA&ixlib=rb-4.1.0&auto=format&fit=crop&w=590&q=60" alt="Maya, smiling, in a city street at sunset" width="1600" height="2400" loading="lazy" />
          </figure>
          <div className="instructors__card m-surface" data-8b-motion="cell">
            <h3 className="m-text-4">Maya</h3>
            <p className="m-text">Maya passed the three web design lessons, then built the first website for her school's debate club. She publishes it with a free static host.</p>
            <p className="m-text-5">Learned Web Design · Built a club website</p>
            <div className="instructors__free">
              <p className="m-text-5">Skill</p>
              <ul className="instructors__slots">
                <li className="m-badge">Web Design</li>
              </ul>
              <p className="m-text-5">Built</p>
              <ul className="instructors__slots">
                <li className="m-badge">Debate club site</li>
              </ul>
            </div>
          </div>
        </li>
        <li className="instructors__person">
          <figure className="instructors__photo" data-8b-motion="cell">
            <img src="https://images.unsplash.com/photo-1787021029393-61daacd84de2?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8Nnx8cG9ydHJhaXQlMjBmcmllbmRseSUyMG1hbiUyMHNtaWxpbmd8ZW58MXwxfHx8MTc5MTM5ODEyMnww&ixlib=rb-4.1.0&auto=format&fit=crop&w=590&q=60" alt="Arjun, smiling, in a light blue shirt" width="1600" height="2843" loading="lazy" />
          </figure>
          <div className="instructors__card m-surface" data-8b-motion="cell">
            <h3 className="m-text-4">Arjun</h3>
            <p className="m-text">Arjun learned graphic design, picked one clear message for the school fest, and printed a poster that people understand in two seconds.</p>
            <p className="m-text-5">Learned Graphic Design · Built a fest poster</p>
            <div className="instructors__free">
              <p className="m-text-5">Skill</p>
              <ul className="instructors__slots">
                <li className="m-badge">Graphic Design</li>
              </ul>
              <p className="m-text-5">Built</p>
              <ul className="instructors__slots">
                <li className="m-badge">Fest poster</li>
              </ul>
            </div>
          </div>
        </li>
        <li className="instructors__person">
          <figure className="instructors__photo" data-8b-motion="cell">
            <img src="https://images.unsplash.com/photo-1628125662164-e524f30e7403?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8NHx8cG9ydHJhaXQlMjB3b21hbiUyMHNtaWxpbmclMjBjaXR5fGVufDF8MXx8fDE3OTEzOTgxMjN8MA&ixlib=rb-4.1.0&auto=format&fit=crop&w=590&q=60" alt="Zoya, smiling, in a maroon sweater" width="1600" height="2400" loading="lazy" />
          </figure>
          <div className="instructors__card m-surface" data-8b-motion="cell">
            <h3 className="m-text-4">Zoya</h3>
            <p className="m-text">Zoya learned basic coding and built a study planner in one HTML file. Her class uses it every exam week.</p>
            <p className="m-text-5">Learned Basic Coding · Built a study planner</p>
            <div className="instructors__free">
              <p className="m-text-5">Skill</p>
              <ul className="instructors__slots">
                <li className="m-badge">Basic Coding</li>
              </ul>
              <p className="m-text-5">Built</p>
              <ul className="instructors__slots">
                <li className="m-badge">Study planner</li>
              </ul>
            </div>
          </div>
        </li>
      </ul>
    </section>
  );
}
