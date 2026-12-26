import ContactForm from '@/components/ui/ContactForm';

/** contact: dark start card with two buttons, and a white card with skills, lessons, credits and account rules */
export default function Contact() {
  return (
    <section id="contact" data-8b-section="contact">
      <div className="contact__grid">
        <div className="contact__book m-surface-3" data-8b-motion="cell">
          <h2 className="m-text-3" data-8b-motion="lanes" data-8b-split="lines">Start your first lesson.</h2>
          <p className="m-text">Create a free account to save your progress and credits in the database. Or explore all nine lessons right now without signing in.</p>
          <ContactForm />
        </div>
        <div className="contact__info m-surface" data-8b-motion="cell">
          <h3 className="m-text-4">Inside SkillLoop</h3>
          <dl className="contact__list">
            <div>
              <dt className="m-text-5">Skills</dt>
              <dd className="m-text-6">Web design, graphic design and basic coding. Three lessons each.</dd>
            </div>
            <div>
              <dt className="m-text-5">Lessons</dt>
              <dd className="m-text">An example, a common mistake, a practice task and a three-question quiz.</dd>
            </div>
            <div>
              <dt className="m-text-5">Credits</dt>
              <dd className="m-text">30 per lesson passed. 60 unlock the project guide once. No cash value.</dd>
            </div>
            <div>
              <dt className="m-text-5">Accounts</dt>
              <dd className="m-text">Email sign-in. Quiz answers and credit changes are checked in the database.</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
