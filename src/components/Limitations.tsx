import { useI18n } from '../i18n';

export default function Limitations() {
  const { t } = useI18n();
  return <div className="limitations">
    <section className="honesty"><p className="eyebrow">{t('distinction')}</p><h2>{t('fingerspelling')}<br/>{t('notTranslator')}</h2><p>{t('honesty')}</p></section>
    <section className="panel"><h2>{t('works')}</h2><ul className="plain-list"><li>{t('landmarks')}</li><li>{t('noBuiltIn')}</li><li>{t('dynamicDisclaimer')}</li><li>{t('motionDisclaimer')}</li><li>{t('looDisclaimer')}</li></ul></section>
    <section className="panel"><h2>{t('privacy')}</h2><p>{t('privacyDetails')}</p><p>{t('offlineDetails')}</p></section>
  </div>;
}
