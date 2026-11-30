import { useState } from 'react';
import { embedUrl, lessons, type Lesson } from './lessons';
import './lessons.css';

/** Film ładuje się dopiero po kliknięciu, żeby otwarcie aplikacji nie łączyło się z YouTube. */
function LessonCard({ lesson }: { lesson: Lesson }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <article className="lesson-card" aria-labelledby={`${lesson.id}-title`}>
      <h2 id={`${lesson.id}-title`}>{lesson.title}</h2>
      <p className="lesson-source">{lesson.source}</p>
      {loaded ? (
        <div className="lesson-frame">
          <iframe
            src={embedUrl(lesson.youtubeId)}
            title={`${lesson.title} – film z YouTube`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="lesson-placeholder">
          <p>Film z YouTube ładuje się po kliknięciu. Wtedy przeglądarka łączy się z serwerem YouTube.</p>
          <button type="button" className="primary" onClick={() => setLoaded(true)}>
            Załaduj film: {lesson.title}
          </button>
        </div>
      )}
    </article>
  );
}

export default function LessonsPage() {
  return (
    <section className="lessons-module" aria-label="Lekcje wideo">
      {lessons.length === 0 ? (
        <p className="muted">Nie dodano jeszcze żadnych lekcji.</p>
      ) : (
        <div className="lessons-grid">
          {lessons.map(lesson => <LessonCard key={lesson.id} lesson={lesson} />)}
        </div>
      )}
    </section>
  );
}
