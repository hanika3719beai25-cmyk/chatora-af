export default function RestaurantHero({ restaurant: r }) {
  return (
    <div className="hero">
      <h2>
        {r.emoji} {r.fullName}
      </h2>
      <p>
        ⭐ {r.rating} &nbsp;|&nbsp; ⏱ {r.time} {r.delivery && <>&nbsp;|&nbsp; 🛵 {r.delivery}</>}
      </p>
      {r.tagline && <p style={{ marginTop: 8, fontSize: 12 }}>{r.tagline}</p>}
    </div>
  );
}
