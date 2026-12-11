import "./PodcastCard.css";

const MicIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" y1="19" x2="12" y2="23" />
    <line x1="8" y1="23" x2="16" y2="23" />
  </svg>
);

const PinIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const CalendarIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const StarIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const ExternalArrowIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="7 7 17 7 17 17" />
  </svg>
);

export default function PodcastCard({ podcast, theme = "light" }) {
  const imageSrc = podcast.image || podcast.image_path;
  const dateText = podcast.date || podcast.date_text;
  const locationText = podcast.location || "Global & Virtual";
  const tags = Array.isArray(podcast.themes) ? podcast.themes.slice(0, 3) : ["Podcast", "Virtual"];
  const calendlyUrl = podcast.calendly_url || "https://calendly.com/drppodcasts/30min";
  const externalUrl = podcast.external_url || "https://www.drppodcastseries.com/event";

  return (
    <article className={`sgc-podcast-card sgc-podcast-card--${theme}`}>
      <div className="sgc-podcast-card__media">
        <img
          src={imageSrc}
          alt={podcast.title}
          className="sgc-podcast-card__img"
          loading="lazy"
        />
        <div className="sgc-podcast-card__media-scrim" />

        <span className="sgc-podcast-card__top-badge">
          <MicIcon />
          PODCAST
        </span>

        <span className="sgc-podcast-card__loc-badge">
          <PinIcon />
          {locationText.toUpperCase()}
        </span>
      </div>

      <div className="sgc-podcast-card__body">
        <div className="sgc-podcast-card__meta-row">
          <span className="sgc-podcast-card__date">
            <CalendarIcon />
            {dateText}
          </span>
          <span className="sgc-podcast-card__pill-badge">
            <MicIcon />
            PODCAST
          </span>
        </div>

        <h3 className="sgc-podcast-card__title">{podcast.title}</h3>

        <div className="sgc-podcast-card__tags">
          <span className="sgc-podcast-card__rating">
            <StarIcon /> 4.9
          </span>
          {tags.map((tag, idx) => (
            <span className="sgc-podcast-card__tag" key={idx}>
              {tag}
            </span>
          ))}
        </div>

        <div className="sgc-podcast-card__actions">
          <a
            href={calendlyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sgc-podcast-card__btn sgc-podcast-card__btn--primary"
          >
            <CalendarIcon />
            SCHEDULE A CALL NOW
          </a>
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sgc-podcast-card__btn sgc-podcast-card__btn--secondary"
          >
            VIEW DETAILS
            <ExternalArrowIcon />
          </a>
        </div>
      </div>
    </article>
  );
}
