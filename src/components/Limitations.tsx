import { useI18n } from '../i18n';

export default function Limitations() {
  const { t } = useI18n();
  const gaps: Array<[string, string, string]> = [
    [t('manyPeople'), t('manyPeopleWhy'), t('manyPeopleHow')],
    [t('languageReview'), t('languageReviewWhy'), t('languageReviewHow')],
    [t('motionModel'), t('motionModelWhy'), t('motionModelHow')],
    [t('pjmData'), t('pjmDataWhy'), t('pjmDataHow')],
    [t('wordCorrection'), t('wordCorrectionWhy'), t('wordCorrectionHow')],
    [t('userTests'), t('userTestsWhy'), t('userTestsHow')],
    [t('lighting'), t('lightingWhy'), t('lightingHow')],
  ];
  return <div className="limitations">
    <section className="honesty"><p className="eyebrow">{t('distinction')}</p><h2>{t('fingerspelling')}<br/>{t('notTranslator')}</h2><p>{t('honesty')}</p></section>
    <section className="panel"><h2>{t('works')}</h2><ul className="plain-list"><li>{t('landmarks')}</li><li>{t('noBuiltIn')}</li><li>{t('dynamicDisclaimer')}</li><li>{t('motionDisclaimer')}</li><li>{t('looDisclaimer')}</li></ul></section>
    <section className="panel"><h2>{t('privacy')}</h2><p>{t('privacyDetails')}</p><p>{t('offlineDetails')}</p></section>
    <section><div className="section-heading"><div><p className="eyebrow">{t('reliable')}</p><h2>{t('missing')}</h2></div></div><div className="gap-list">{gaps.map(([title, why, how], i) => <article key={title}><span className="gap-number">0{i+1}</span><div><h3>{title}</h3><p>{why}</p><p className="muted"><strong>{t('how')}</strong> {how}</p></div></article>)}</div></section>
  </div>;
}
