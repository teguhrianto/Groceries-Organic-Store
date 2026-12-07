export default function Loading() {
  return (
    <div className="route-loading fc-container" aria-busy="true" aria-label="Loading page">
      <div className="fc-skeleton route-loading__eyebrow" />
      <div className="fc-skeleton route-loading__title" />
      <div className="fc-skeleton route-loading__lede" />
      <div className="route-loading__grid">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="route-loading__card" key={index}>
            <div className="fc-skeleton route-loading__media" />
            <div className="fc-skeleton route-loading__line route-loading__line--short" />
            <div className="fc-skeleton route-loading__line" />
          </div>
        ))}
      </div>
    </div>
  );
}
