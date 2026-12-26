/** areas: curriculum building blocks as a 24-cell grid in three skill zones, with the three skills marked (animation: scene:coverage) */
export default function Areas() {
  return (
    <section id="areas" data-8b-section="areas">
      <div className="areas__grid">
        <div className="areas__card m-surface">
          <p className="m-badge">Curriculum</p>
          <div className="areas__copy">
            <h2 className="m-text-3">Three skills. Twenty-four building blocks.</h2>
            <p className="m-text">Each skill is built from small, useful ideas. The three dark cells are the skill tracks. Every track has three lessons, a practice task and a three-question quiz.</p>
            <ul className="areas__legend m-text-5">
              <li className="areas__key--north">Web design</li>
              <li className="areas__key--east">Basic coding</li>
              <li className="areas__key--south">Graphic design</li>
            </ul>
          </div>
        </div>
        <div className="areas__board">
          <ul className="areas__cells" data-8b-items=":scope > .areas__cell" data-8b-fixed="24">
            <li className="areas__cell areas__cell--north">
              <span className="m-text-5">HTML structure</span>
            </li>
            <li className="areas__cell areas__cell--south">
              <span className="m-text-5">One message</span>
            </li>
            <li className="areas__cell areas__cell--east">
              <span className="m-text-5">Variables</span>
            </li>
            <li className="areas__cell areas__cell--north">
              <span className="m-text-5">Readable text</span>
            </li>
            <li className="areas__cell areas__cell--south">
              <span className="m-text-5">Thumbnail test</span>
            </li>
            <li className="areas__cell areas__cell--east">
              <span className="m-text-5">If and else</span>
            </li>
            <li className="areas__cell areas__cell--north areas__cell--centre">
              <span className="m-text-5">Web Design</span>
              <span className="areas__note m-text-5">3 lessons</span>
            </li>
            <li className="areas__cell areas__cell--north">
              <span className="m-text-5">Colour contrast</span>
            </li>
            <li className="areas__cell areas__cell--south areas__cell--centre">
              <span className="m-text-5">Graphic Design</span>
              <span className="areas__note m-text-5">3 lessons</span>
            </li>
            <li className="areas__cell areas__cell--east">
              <span className="m-text-5">Arrays</span>
            </li>
            <li className="areas__cell areas__cell--north">
              <span className="m-text-5">Buttons</span>
            </li>
            <li className="areas__cell areas__cell--south">
              <span className="m-text-5">Two fonts</span>
            </li>
            <li className="areas__cell areas__cell--east">
              <span className="m-text-5">Loops</span>
            </li>
            <li className="areas__cell areas__cell--north">
              <span className="m-text-5">Mobile layout</span>
            </li>
            <li className="areas__cell areas__cell--south">
              <span className="m-text-5">60-30-10 colour</span>
            </li>
            <li className="areas__cell areas__cell--east">
              <span className="m-text-5">Functions</span>
            </li>
            <li className="areas__cell areas__cell--north">
              <span className="m-text-5">Images</span>
            </li>
            <li className="areas__cell areas__cell--south">
              <span className="m-text-5">Grid and margins</span>
            </li>
            <li className="areas__cell areas__cell--east areas__cell--centre">
              <span className="m-text-5">Basic Coding</span>
              <span className="areas__note m-text-5">3 lessons</span>
            </li>
            <li className="areas__cell areas__cell--north">
              <span className="m-text-5">Publishing</span>
            </li>
            <li className="areas__cell areas__cell--south">
              <span className="m-text-5">Export sizes</span>
            </li>
            <li className="areas__cell areas__cell--east">
              <span className="m-text-5">Input checks</span>
            </li>
            <li className="areas__cell areas__cell--south">
              <span className="m-text-5">QR codes</span>
            </li>
            <li className="areas__cell areas__cell--east">
              <span className="m-text-5">One-file tools</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
