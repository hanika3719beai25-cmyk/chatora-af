import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { TIFFIN_PLANS, DURATIONS, MEAL_TIMES, calcTiffinPrice } from '../data/tiffinPlans';
import { cancelSubscription, selectActiveSubs, subscribe } from '../store/tiffinSlice';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { daysBetween, formatDate } from '../utils/format';

function SubscribeModal({ plan, onClose, onConfirm }) {
  const [durationIdx, setDurationIdx] = useState(null);
  const [mealId, setMealId] = useState(null);

  // Escape closes the modal; page scroll is locked while it is open.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const duration = durationIdx !== null ? DURATIONS[durationIdx] : null;
  const meal = MEAL_TIMES.find((m) => m.id === mealId) ?? null;
  const price = duration && meal ? calcTiffinPrice(plan, duration, meal) : null;

  return (
    <div id="subscribe-modal" className="open" onClick={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true" aria-label={`Subscribe to ${plan.name}`}>
      <div className="modal-content">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">✕</button>

        <div className="modal-header">
          <img id="modal-plan-img" src={plan.img} alt={plan.name} />
          <div className="modal-header-info">
            <h3>{plan.name}</h3>
            <p>{plan.desc}</p>
            <span className="modal-header-price">₹{plan.pricePerDay}/day</span>
          </div>
        </div>

        <div className="modal-section">
          <div className="modal-section-label">Choose Duration</div>
          <div id="modal-duration-options">
            {DURATIONS.map((d, i) => (
              <button type="button" key={d.days} className={`dur-option${durationIdx === i ? ' active' : ''}`} onClick={() => setDurationIdx(i)}>
                <span className="dur-label">{d.label}</span>
                <span className="dur-days">{d.days} days</span>
                {d.discount > 0 && <span className="dur-discount">-{d.discount}% OFF</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="modal-section">
          <div className="modal-section-label">Meal Time</div>
          <div id="modal-meal-options">
            {MEAL_TIMES.map((m) => (
              <button type="button" key={m.id} className={`meal-option${mealId === m.id ? ' active' : ''}`} onClick={() => setMealId(m.id)}>
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="modal-section">
          <div className="modal-section-label">Price Summary</div>
          <div id="modal-summary">
            {!price ? (
              <p className="summary-hint">Select duration &amp; meal time to see pricing</p>
            ) : (
              <>
                <div className="summary-row"><span>{plan.name} × {duration.days} days</span><span>₹{price.base}</span></div>
                {meal.multiplier > 1 && <div className="summary-row muted"><span>Both meals ({meal.multiplier}×)</span><span>Included</span></div>}
                {price.discount > 0 && <div className="summary-row discount"><span>Discount ({duration.discount}%)</span><span>-₹{price.discount}</span></div>}
                <div className="summary-divider"></div>
                <div className="summary-row total"><span>Total</span><span>₹{price.total}</span></div>
                <div className="summary-row muted"><span>Effective price</span><span>₹{Math.round(price.total / duration.days)}/day</span></div>
              </>
            )}
          </div>
          <button type="button" id="modal-confirm-btn" disabled={!price} onClick={() => onConfirm({ duration, meal, price })}>
            Confirm Subscription 🚀
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Tiffin() {
  useDocumentTitle('Tiffin Subscriptions');
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { user } = useAuth();
  const allActiveSubs = useSelector(selectActiveSubs);
  const activeSubs = allActiveSubs.filter((s) => !s.userEmail || s.userEmail === user?.email);
  const [modalPlanId, setModalPlanId] = useState(null);
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const modalPlan = TIFFIN_PLANS.find((p) => p.id === modalPlanId);

  const confirmSubscription = ({ duration, meal, price }) => {
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + duration.days);
    dispatch(
      subscribe({
        userEmail: user?.email,
        planId: modalPlan.id,
        planName: modalPlan.name,
        mealTime: meal.id,
        durationDays: duration.days,
        durationLabel: duration.label,
        pricePerDay: modalPlan.pricePerDay,
        totalPaid: price.total,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
      })
    );
    showToast(`🎉 Subscribed to ${modalPlan.name} for ${duration.label}!`, 'success');
    setModalPlanId(null);
  };

  const cancel = (id) => {
    dispatch(cancelSubscription(id));
    setConfirmCancelId(null);
    showToast('❌ Subscription cancelled successfully.', 'error');
  };

  return (
    <div className="themed tiffin-page">
      <div className="tiffin-hero">
        <h1>🍱 <span>Tiffin</span> Subscriptions</h1>
        <p>Fresh, homemade meals delivered to your door every day. Pick a plan, choose your duration, and enjoy hassle-free eating.</p>
      </div>

      <div id="tiffin-cards-container">
        {TIFFIN_PLANS.map((plan) => {
          const subscribed = activeSubs.some((s) => s.planId === plan.id);
          return (
            <div key={plan.id} className={`tiffin-card${plan.tag ? ' featured' : ''}`} id={`plan-card-${plan.id}`}>
              {plan.tag && <span className="tiffin-tag">{plan.tag}</span>}
              <div className="tiffin-card-img">
                <img src={plan.img} alt={plan.name} loading="lazy" />
                <div className="img-overlay"></div>
              </div>
              <div className="tiffin-card-body">
                <h3>{plan.name}</h3>
                <p className="tiffin-desc">{plan.desc}</p>
                <div className="tiffin-highlights">
                  {plan.highlights.map((h) => <span className="highlight-chip" key={h}>✦ {h}</span>)}
                </div>
                <div className="tiffin-card-footer">
                  <div className="tiffin-price">
                    <span className="price-amount">₹{plan.pricePerDay}</span>
                    <span className="price-unit">/day</span>
                  </div>
                  {subscribed ? (
                    <button type="button" className="tiffin-btn subscribed-btn" onClick={() => document.getElementById('active-subs-section')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })}>
                      ✅ Subscribed
                    </button>
                  ) : (
                    <button type="button" className="tiffin-btn subscribe-btn" onClick={() => setModalPlanId(plan.id)}>
                      Subscribe →
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {activeSubs.length > 0 && (
        <div id="active-subs-section" style={{ display: 'block' }}>
          <div className="subs-section-header">
            <div className="subs-pulse"></div>
            <h2>Your Active Subscriptions</h2>
          </div>
          <div id="active-subs-container">
            {activeSubs.map((sub) => {
              const start = new Date(sub.startDate);
              const end = new Date(sub.endDate);
              const totalDays = Math.max(1, daysBetween(start, end));
              const daysLeft = Math.max(0, daysBetween(new Date(), end));
              const progress = Math.min(100, Math.round(((totalDays - daysLeft) / totalDays) * 100));
              const meal = MEAL_TIMES.find((m) => m.id === sub.mealTime);
              return (
                <div className="active-sub-card" key={sub.id}>
                  <div className="sub-card-header">
                    <div className="sub-plan-info">
                      <h4>{sub.planName}</h4>
                      <span className="sub-meal-badge">{meal ? meal.label : sub.mealTime}</span>
                    </div>
                    <div className="sub-status-badge">Active</div>
                  </div>
                  <div className="sub-details-grid">
                    <div className="sub-detail"><span className="sub-detail-label">Start Date</span><span className="sub-detail-value">{formatDate(sub.startDate)}</span></div>
                    <div className="sub-detail"><span className="sub-detail-label">End Date</span><span className="sub-detail-value">{formatDate(sub.endDate)}</span></div>
                    <div className="sub-detail"><span className="sub-detail-label">Days Left</span><span className="sub-detail-value accent">{daysLeft} days</span></div>
                    <div className="sub-detail"><span className="sub-detail-label">Total Paid</span><span className="sub-detail-value">₹{sub.totalPaid}</span></div>
                  </div>
                  <div className="sub-progress-bar"><div className="sub-progress-fill" style={{ width: `${progress}%` }}></div></div>
                  <div className="sub-progress-label">{progress}% completed</div>
                  {confirmCancelId === sub.id ? (
                    <div className="cancel-confirm" role="alertdialog" aria-label="Confirm cancellation">
                      <span>Cancel this subscription?</span>
                      <button type="button" className="cancel-sub-btn" onClick={() => cancel(sub.id)}>Yes, cancel</button>
                      <button type="button" className="keep-sub-btn" onClick={() => setConfirmCancelId(null)}>Keep it</button>
                    </div>
                  ) : (
                    <button type="button" className="cancel-sub-btn" onClick={() => setConfirmCancelId(sub.id)}>Cancel Subscription</button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="tiffin-features">
        <h2>Why Choose Us?</h2>
        <div className="features-row">
          {[['🥗', 'Fresh & Hygienic'], ['🚚', 'On-Time Delivery'], ['💰', 'Affordable Plans'], ['👩‍🍳', 'Homemade Taste']].map(([icon, label]) => (
            <div className="feature-box" key={label}>
              <span className="feature-icon">{icon}</span>
              <span className="feature-label">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {modalPlan && <SubscribeModal plan={modalPlan} onClose={() => setModalPlanId(null)} onConfirm={confirmSubscription} />}
    </div>
  );
}
