/** included: bento of tiles: one orange core-rule card, two list tiles, a photo and a credits tile (animation: scene:unpack) */
export default function Included() {
  return (
    <section id="included" data-8b-section="included">
      <div className="included__grid">
        <article className="included__main m-surface">
          <p className="m-badge">Skill credits</p>
          <div className="included__main-copy">
            <h2 className="m-text-3">One rule. Pass a lesson, earn 30.</h2>
            <p className="m-text-6">Every lesson you pass for the first time adds 30 Skill Credits to your wallet.</p>
            <p className="m-text">Pass two lessons and the project guide unlocks for 60 credits. Credits are a record of the work you did, not money: they cannot be bought, sold or changed into cash.</p>
          </div>
        </article>
        <article className="included__unit included__unit--amber m-surface">
          <h3 className="m-text-4">Learn by doing</h3>
          <p className="m-text-5">No two-hour videos</p>
          <ul className="included__list m-text">
            <li>A worked example</li>
            <li>A common mistake to avoid</li>
            <li>A practice task and a tip</li>
          </ul>
        </article>
        <article className="included__unit included__unit--lilac m-surface">
          <h3 className="m-text-4">Earn as you pass</h3>
          <p className="m-text-5">30 credits per lesson</p>
          <ul className="included__list m-text">
            <li>Three questions per quiz</li>
            <li>All correct to pass</li>
            <li>Retakes are free</li>
          </ul>
        </article>
        <figure className="included__unit included__photo">
          <img src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=790&q=60" alt="A student writing notes while studying" width="1600" height="1067" loading="lazy" />
        </figure>
        <article className="included__unit included__hours m-surface">
          <h3 className="m-text-4">Build something real</h3>
          <ul className="included__list included__list--row m-text">
            <li>60 credits unlock the guide</li>
            <li>Six guided steps</li>
            <li>Project ideas and starter code</li>
          </ul>
        </article>
      </div>
    </section>
  );
}
