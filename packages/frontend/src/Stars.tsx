const FIVE = "★★★★★";

// a rating out of 10, drawn as five stars filled to the nearest fraction
export function Stars({ rating }: { rating: number }) {
  return (
    <span className="stars" role="img" aria-label={`Rated ${rating} out of 10`}>
      {FIVE}
      <span className="fill" style={{ width: `${rating * 10}%` }}>
        {FIVE}
      </span>
    </span>
  );
}
