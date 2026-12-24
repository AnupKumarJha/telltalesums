import { mount, useBook } from './book.tsx';

function Missing() {
  const { t } = useBook();
  return (
    <>
      <h1>{t('This page is missing.', 'यह पन्ना नहीं मिला।')}</h1>
      <a href="/">{t('Back to the exercise book', 'कॉपी पर वापस जाएँ')}</a>
    </>
  );
}
mount(Missing, '/', 'missing');
