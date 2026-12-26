import type { CSSProperties } from 'react';

/** nervous: three stacked colour panels that answer in turn: No money? Just skills. Let’s build. (animation: scene:signal) */
export default function Nervous() {
  return (
    <section id="nervous" data-8b-section="nervous">
      <div className="nervous__track">
        <div className="nervous__stage">
          <article className="nervous__panel nervous__panel--red">
            <h2 className="nervous__word m-text-2" style={{ '--len': "9" } as CSSProperties}>No money?</h2>
            <div className="nervous__foot">
              <p className="m-text-6">SkillLoop does not use cash. If you can learn it, you can pass a lesson, earn credits and spend them on a real project.</p>
            </div>
          </article>
          <article className="nervous__panel nervous__panel--amber">
            <p className="nervous__word m-text-2" style={{ '--len': "12" } as CSSProperties}>Just skills.</p>
            <div className="nervous__foot">
              <p className="m-text-6">Pass a lesson and earn 30 credits. Pass a few more and the project guide opens. No card, no fees, no ads.</p>
            </div>
          </article>
          <article className="nervous__panel nervous__panel--green">
            <p className="nervous__word m-text-2" style={{ '--len': "12" } as CSSProperties}>Let’s build.</p>
            <div className="nervous__foot">
              <p className="m-text-6">Follow the six steps. Make a page, a poster and a small tool for your class, club or community. Share the link.</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
