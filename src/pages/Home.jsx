import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useReveal from '../hooks/useReveal';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { restaurants } from '../data/restaurants';
import { restaurantAvgPrice, getRestaurant } from '../data/foodDatabase';

// Short goal summaries shown in the homepage diet selector (full plans live on /diet).
const HOME_DIETS = [
  { emoji: '🏋️', title: 'Weight Gain', blurb: 'High calorie, protein-rich meals', meals: ['Banana Shake', 'Rice + Paneer', 'Dry Fruits', 'Chicken + Roti'] },
  { emoji: '⚖️', title: 'Weight Loss', blurb: 'Low calorie, high fibre meals', meals: ['Oats & Fruit Bowl', 'Brown Rice + Dal', 'Mixed Fruit Plate', 'Soup + Salad'] },
  { emoji: '💪', title: 'Muscle Build', blurb: 'High protein, lean bulk plan', meals: ['Eggs + Milk', 'Chicken Breast + Rice', 'Protein Shake', 'Paneer Bhurji'] },
  { emoji: '🧘', title: 'Healthy Living', blurb: 'Balanced nutrition for daily life', meals: ['Seasonal Fruits + Nuts', 'Balanced Thali', 'Curd + Salad', 'Light Khichdi'] },
  { emoji: '🩺', title: 'Diabetic', blurb: 'Low GI, sugar-controlled meals', meals: ['Multigrain Toast', 'Brown Rice', 'Roasted Nuts', 'Grilled Vegetables'] },
  { emoji: '🫀', title: 'Heart Healthy', blurb: 'Low fat, heart-friendly choices', meals: ['Oats Porridge', 'Steamed Veggies', 'Almonds + Walnuts', 'Clear Veg Soup'] },
];

const TOP_RESTAURANTS = [
  { id: 'house-of-kulcha', tag: 'Budget Friendly', bg: undefined },
  { id: 'the-healthy-wave', tag: 'Diet Approved', bg: '#0a1a0a' },
  { id: 'la-pinoz-pizza', tag: 'Top Rated', bg: '#1a0a0a' },
];

const COMING_SOON = [
  ['📍', 'Live Order Tracking', 'Watch your order move from kitchen to your door in real-time'],
  ['💳', 'UPI Payments', 'Pay with UPI, cards or wallet right at checkout'],
  ['🏆', 'Loyalty Rewards', 'Earn ChatoraPoints on every order and redeem for discounts'],
  ['🌙', 'Late Night Delivery', 'Craving something after 10 PM? Late night options covered'],
  ['📅', 'Mess Menu Sync', "View today's hostel mess menu and order extras from campus"],
  ['🎓', 'Student Discounts', 'Verify your student ID for exclusive campus-only pricing'],
  ['🔔', 'Smart Notifications', "Get alerted when your favourite restaurant posts today's special"],
  ['🤖', 'AI Food Suggestions', 'Personalised meal recommendations based on your order history'],
];

const TIFFIN_PREVIEW = [
  { emoji: '🍛', name: 'Basic Tiffin', desc: '2 Roti • Dal • Sabzi • Rice', price: 80 },
  { emoji: '🍱', name: 'Standard Tiffin', desc: '4 Roti • 2 Sabzi • Dal • Rice • Salad', price: 120, featured: true },
  { emoji: '👑', name: 'Premium Tiffin', desc: 'Full Meal • Special Dish • Sweet', price: 180 },
];

const PRESETS = [50, 100, 150, 250];

// A clickable card that is also keyboard accessible (avoids nesting <a> inside clickable divs).
function ClickCard({ to, className, style, children }) {
  const navigate = useNavigate();
  return (
    <div
      role="link"
      tabIndex={0}
      className={className}
      style={style}
      onClick={() => navigate(to)}
      onKeyDown={(e) => e.key === 'Enter' && navigate(to)}
    >
      {children}
    </div>
  );
}

export default function Home() {
  useDocumentTitle('Home');
  const rootRef = useReveal();
  const navigate = useNavigate();

  const [dietIndex, setDietIndex] = useState(null);
  const dietResultRef = useRef(null);
  const [budgetInput, setBudgetInput] = useState('');
  const [codeCopied, setCodeCopied] = useState(false);
  const [createName, setCreateName] = useState('');
  const [joinName, setJoinName] = useState('');
  const [joinRoom, setJoinRoom] = useState('');

  const selectDiet = (i) => {
    setDietIndex(i);
    setTimeout(() => dietResultRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' }), 50);
  };

  const budget = parseInt(budgetInput, 10) || 0;
  const budgetMatches = budget ? restaurants.filter((r) => restaurantAvgPrice(r) <= budget) : [];

  const copyCode = () => {
    navigator.clipboard?.writeText('CHATORA50').catch(() => {});
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const diet = dietIndex !== null ? HOME_DIETS[dietIndex] : null;

  return (
    <div className="home-page" ref={rootRef}>
      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-content">
          <div className="hero-badge"><span className="badge-dot"></span> Now delivering across Chitkara Campus</div>
          <h1>Your Campus,<br />Your <span>Cravings</span> 😋</h1>
          <p>Order fresh food, subscribe to tiffin plans, track your diet &amp; split bills with friends — all in one place.</p>
          <div className="hero-actions">
            <Link to="/restaurants" className="btn-primary"><i className="fas fa-utensils"></i> Order Now</Link>
            <a href="#features" className="btn-secondary"><i className="fas fa-grip"></i> Explore Features</a>
          </div>
          <div className="hero-stats">
            <div className="stat-item"><div className="stat-num">{restaurants.length}</div><div className="stat-label">Restaurants</div></div>
            <div className="stat-item"><div className="stat-num">₹80</div><div className="stat-label">Meals from</div></div>
            <div className="stat-item"><div className="stat-num">30 min</div><div className="stat-label">Avg Delivery</div></div>
            <div className="stat-item"><div className="stat-num">6</div><div className="stat-label">Diet Plans</div></div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section" id="features" style={{ background: 'var(--dark)' }}>
        <div className="sec-header reveal">
          <div className="sec-tag">Everything You Need</div>
          <h2>All Features, One App</h2>
          <p>ChatoraAF is built for campus life — scroll to explore every feature</p>
        </div>
        <div className="features-grid">
          <ClickCard to="/restaurants" className="feat-card wide tall reveal">
            <div className="feat-bg">🍕</div>
            <span className="feat-emoji">🍽️</span>
            <h3>Restaurant Ordering</h3>
            <p>Browse top-rated restaurants near campus, explore menus and get food delivered hot to your hostel or classroom.</p>
            <span className="feat-link">Explore Restaurants <i className="fas fa-arrow-right"></i></span>
          </ClickCard>
          <ClickCard to="/tiffin" className="feat-card reveal">
            <div className="feat-pill">From ₹80/day</div>
            <span className="feat-emoji">🍱</span>
            <h3>Tiffin System</h3>
            <p>Subscribe to daily homemade meal plans — Basic, Standard or Premium.</p>
            <span className="feat-link">View Plans <i className="fas fa-arrow-right"></i></span>
          </ClickCard>
          <ClickCard to="/diet" className="feat-card reveal">
            <span className="feat-emoji">🥗</span>
            <h3>Diet Plans</h3>
            <p>Pick a goal — Weight Loss, Muscle Gain, Diabetic, Heart Healthy and more.</p>
            <span className="feat-link">Choose Plan <i className="fas fa-arrow-right"></i></span>
          </ClickCard>
          <ClickCard to="/budget" className="feat-card reveal">
            <div className="feat-pill">Smart Filter</div>
            <span className="feat-emoji">💸</span>
            <h3>Budget Finder</h3>
            <p>Enter your budget and instantly discover food that fits your wallet.</p>
            <span className="feat-link">Find Deals <i className="fas fa-arrow-right"></i></span>
          </ClickCard>
          <ClickCard to="/group" className="feat-card reveal">
            <span className="feat-emoji">👥</span>
            <h3>Group Orders</h3>
            <p>Create a room, invite friends, everyone picks their food and the bill splits equally.</p>
            <span className="feat-link">Start a Room <i className="fas fa-arrow-right"></i></span>
          </ClickCard>
        </div>
      </section>

      {/* TOP RESTAURANTS */}
      <section className="section" id="restaurants" style={{ background: '#0a0a0a', paddingTop: 40 }}>
        <div className="sec-header reveal">
          <div className="sec-tag">Near You</div>
          <h2>Top Restaurants</h2>
          <p>Highest rated spots on campus right now</p>
        </div>
        <div className="rest-grid">
          {TOP_RESTAURANTS.map(({ id, tag, bg }) => {
            const r = getRestaurant(id);
            return (
              <ClickCard key={id} to={`/restaurants/${id}`} className="rest-card reveal">
                <div className="rest-img" style={bg ? { background: bg } : undefined}>
                  {r.emoji}
                  <div className="rest-img-overlay"></div>
                  <div className="rest-time">⏱ {r.time}</div>
                </div>
                <div className="rest-body">
                  <h3>{r.name}</h3>
                  <div className="rest-meta"><span className="rest-rating">⭐ {r.rating}</span><span>•</span><span>{r.cuisine}</span></div>
                  <span className="rest-tag">{tag}</span>
                </div>
              </ClickCard>
            );
          })}
        </div>
      </section>

      {/* TIFFIN */}
      <section className="section" id="tiffin">
        <div className="tiffin-wrapper">
          <div className="tiffin-info reveal">
            <div className="sec-tag">Daily Subscription</div>
            <h2>Fresh <span>Tiffin</span><br />Every Day</h2>
            <p>Tired of canteen food? Subscribe to daily homemade meal plans that are fresh, hygienic and affordable.</p>
            <div className="tiffin-perks">
              <div className="perk"><div className="perk-icon">🥗</div> Fresh &amp; Hygienic ingredients daily</div>
              <div className="perk"><div className="perk-icon">🚚</div> On-time delivery guaranteed</div>
              <div className="perk"><div className="perk-icon">👩‍🍳</div> Homemade taste, zero compromise</div>
              <div className="perk"><div className="perk-icon">💰</div> Cancel anytime</div>
            </div>
            <Link to="/tiffin" className="btn-primary" style={{ display: 'inline-flex' }}>
              View All Plans <i className="fas fa-arrow-right" style={{ marginLeft: 8 }}></i>
            </Link>
          </div>
          <div className="tiffin-plans reveal">
            {TIFFIN_PREVIEW.map((p) => (
              <ClickCard key={p.name} to="/tiffin" className={`tiffin-plan${p.featured ? ' featured' : ''}`}>
                <div className="plan-left">
                  <div className="plan-emoji">{p.emoji}</div>
                  <div><div className="plan-name">{p.name}</div><div className="plan-desc">{p.desc}</div></div>
                </div>
                <div><div className="plan-price">₹{p.price}</div><div className="plan-unit">per day</div></div>
              </ClickCard>
            ))}
          </div>
        </div>
      </section>

      {/* DIET SELECTOR */}
      <section className="section" id="diet" style={{ background: 'var(--dark)' }}>
        <div className="sec-header reveal">
          <div className="sec-tag">Eat Smart</div>
          <h2>Diet Plan Selector</h2>
          <p>Pick your goal and we&apos;ll show you what to eat today</p>
        </div>
        <div className="diet-grid">
          {HOME_DIETS.map((d, i) => (
            <div
              key={d.title}
              role="button"
              tabIndex={0}
              className={`diet-card${dietIndex === i ? ' active' : ''}`}
              onClick={() => selectDiet(i)}
              onKeyDown={(e) => e.key === 'Enter' && selectDiet(i)}
            >
              <span className="diet-emoji">{d.emoji}</span>
              <h3>{d.title}</h3>
              <p>{d.blurb}</p>
            </div>
          ))}
        </div>
        <div className={`diet-result${diet ? ' visible' : ''}`} ref={dietResultRef}>
          {diet && (
            <>
              <h3>{diet.emoji} {diet.title}</h3>
              <div className="diet-meals">
                {diet.meals.map((m) => (
                  <div className="diet-meal" key={m}><div className="meal-dot"></div>{m}</div>
                ))}
              </div>
              <div className="diet-cta">
                <p>Want the full day plan?</p>
                <Link to="/diet" className="btn-primary" style={{ fontSize: 14, padding: '10px 24px' }}>
                  View Full Diet Plan <i className="fas fa-arrow-right" style={{ marginLeft: 8 }}></i>
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* BUDGET FINDER */}
      <section className="section" id="budget">
        <div className="sec-header reveal">
          <div className="sec-tag">Budget Smart</div>
          <h2>Find Food Within Budget 💸</h2>
          <p>Tell us your budget — we&apos;ll find exactly what fits</p>
        </div>
        <div className="budget-wrapper reveal">
          <div className="budget-input-row">
            <div className="budget-input">
              <span>₹</span>
              <input
                type="number"
                min="0"
                placeholder="Enter amount"
                aria-label="Budget amount in rupees"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
              />
            </div>
            <button type="button" className="btn-primary" style={{ padding: '14px 28px' }} onClick={() => navigate('/budget')}>
              Browse All Dishes
            </button>
          </div>
          <div className="budget-presets">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                className={`preset-btn${budget === p ? ' active' : ''}`}
                onClick={() => setBudgetInput(String(p))}
              >
                Under ₹{p}
              </button>
            ))}
          </div>
          <div className={`budget-results${budget ? ' show' : ''}`}>
            {budget > 0 &&
              (budgetMatches.length ? (
                budgetMatches.map((r) => (
                  <Link key={r.id} to={`/restaurants/${r.id}`} className="budget-rest-card">
                    <div className="budget-rest-img">{r.emoji}</div>
                    <div className="budget-rest-body">
                      <h4>{r.name}</h4>
                      <p>{r.cuisine}</p>
                      <span className="budget-avg">Avg ₹{restaurantAvgPrice(r)}</span>
                    </div>
                  </Link>
                ))
              ) : (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--muted)', padding: '40px 0', fontSize: 15 }}>
                  😕 No restaurants under ₹{budget}. Try a higher budget!
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* GROUP ORDER */}
      <section className="section" id="group" style={{ background: 'var(--dark)' }}>
        <div className="sec-header reveal">
          <div className="sec-tag">Order Together</div>
          <h2>Group Orders 👥</h2>
          <p>Order with your squad, split the bill — no awkward math required</p>
        </div>
        <div className="group-wrapper">
          <div className="group-how reveal">
            <div><h3>How It Works</h3><p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 6 }}>Three easy steps to order as a group</p></div>
            {[
              ['Create or Join a Room', 'Start a group session and share the Room ID with friends'],
              ['Everyone Adds Their Items', 'Each person browses and adds what they want independently'],
              ['Place Order & Split Bill', 'One click places the combined order and divides the total equally'],
            ].map(([title, text], i) => (
              <div className="group-step" key={title}>
                <div className="gstep-num">{i + 1}</div>
                <div className="gstep-text"><h4>{title}</h4><p>{text}</p></div>
              </div>
            ))}
          </div>
          <div className="group-cards">
            <div className="group-action-card reveal">
              <h4>🏠 Create a Room</h4>
              <p>Start a group order &amp; share the Room ID with friends</p>
              <div className="group-inputs">
                <input className="group-input" type="text" placeholder="Your Name" aria-label="Your name" value={createName} onChange={(e) => setCreateName(e.target.value)} />
              </div>
              <button type="button" className="btn-full primary" onClick={() => navigate('/group', { state: { name: createName.trim() } })}>
                + Create Room
              </button>
            </div>
            <div className="group-action-card reveal">
              <h4>🔗 Join a Room</h4>
              <p>Enter the Room ID shared by your friend</p>
              <div className="group-inputs">
                <input className="group-input" type="text" placeholder="Your Name" aria-label="Your name" value={joinName} onChange={(e) => setJoinName(e.target.value)} />
                <input className="group-input" type="text" placeholder="Room ID (e.g. CHAT-4821)" aria-label="Room ID" value={joinRoom} onChange={(e) => setJoinRoom(e.target.value)} />
              </div>
              <button type="button" className="btn-full outline" onClick={() => navigate('/group', { state: { name: joinName.trim(), roomId: joinRoom.trim() } })}>
                Join Room →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* OFFERS */}
      <div className="offers-banner reveal">
        <div className="offer-text">
          <h2>🔥 Flat 50% OFF on First Order!</h2>
          <p>Up to ₹100 off. Click to copy the code and apply it in your cart.</p>
        </div>
        <div className="offer-code" role="button" tabIndex={0} onClick={copyCode} onKeyDown={(e) => e.key === 'Enter' && copyCode()}>
          {codeCopied ? '✅ Copied!' : 'CHATORA50'}
        </div>
      </div>

      {/* COMING SOON */}
      <section className="section" id="coming-soon" style={{ background: '#0a0a0a', paddingBottom: 60 }}>
        <div className="sec-header reveal">
          <div className="sec-tag">What&apos;s Next</div>
          <h2>Coming Soon 🚀</h2>
          <p>Features we&apos;re building next — stay tuned!</p>
        </div>
        <div className="coming-grid">
          {COMING_SOON.map(([icon, title, text]) => (
            <div className="coming-card reveal" key={title}>
              <div className="soon-badge">Soon</div>
              <span>{icon}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="nav-logo">ChatoraAF 🍔</div>
            <p>Campus food delivery reimagined. Built for students, by students at Chitkara University, Patiala.</p>
          </div>
          <div className="footer-col">
            <h4>Features</h4>
            <Link to="/restaurants">Restaurants</Link>
            <Link to="/tiffin">Tiffin System</Link>
            <Link to="/diet">Diet Plans</Link>
            <Link to="/budget">Budget Finder</Link>
            <Link to="/group">Group Orders</Link>
            <Link to="/reviews">Reviews</Link>
          </div>
          <div className="footer-col">
            <h4>Quick Links</h4>
            <Link to="/profile">Profile</Link>
            <Link to="/profile">My Orders</Link>
            <Link to="/cart">Cart</Link>
            <a href="#home">Back to top</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 ChatoraAF — Made with ❤️ at Chitkara University, Patiala</p>
        </div>
      </footer>
    </div>
  );
}
