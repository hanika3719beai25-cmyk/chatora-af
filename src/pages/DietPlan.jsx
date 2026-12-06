import { useEffect, useRef, useState } from 'react';
import { dietPlans } from '../data/dietPlans';
import useDocumentTitle from '../hooks/useDocumentTitle';

// BMI → recommended goal. Boundaries follow the WHO adult categories.
export function getBmiResult(heightCm, weightKg) {
  const h = parseFloat(heightCm);
  const w = parseFloat(weightKg);
  if (!h || !w || h < 50 || h > 250 || w < 10 || w > 300) return null;
  const bmi = Number((w / ((h / 100) ** 2)).toFixed(1));
  if (bmi < 18.5) return { bmi, category: 'Underweight', goalId: 'g1', planName: 'Weight Gain', color: '#f09819' };
  if (bmi < 25) return { bmi, category: 'Normal Weight', goalId: 'g4', planName: 'Healthy Living', color: '#2ecc71' };
  return { bmi, category: 'Overweight', goalId: 'g2', planName: 'Weight Loss', color: '#ff512f' };
}

export default function DietPlan() {
  useDocumentTitle('Diet Plans');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bmi, setBmi] = useState(null); // result object | 'error' | null
  const [selected, setSelected] = useState(null);
  const [scrollKey, setScrollKey] = useState(0);
  const planRef = useRef(null);

  const plan = dietPlans.find((p) => p.goalId === selected);

  // After a BMI calculation, smoothly scroll to the recommended plan (DOM via ref).
  useEffect(() => {
    if (!scrollKey) return undefined;
    const t = setTimeout(() => planRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' }), 400);
    return () => clearTimeout(t);
  }, [scrollKey]);

  const calculate = (e) => {
    e.preventDefault();
    const result = getBmiResult(height, weight);
    if (!result) {
      setBmi('error');
      return;
    }
    setBmi(result);
    setSelected(result.goalId);
    setScrollKey((k) => k + 1);
  };

  return (
    <div className="themed diet-page">
      <header><span className="emoji-fill">🍽️</span> Choose Your Perfect Diet Plan</header>

      <div className="container">
        <form className="bmi-calculator" onSubmit={calculate}>
          <h3>Calculate Your BMI</h3>
          <p>Enter your details below and we&apos;ll automatically recommend the best diet plan for you.</p>
          <div className="bmi-inputs">
            <div className="input-group">
              <label htmlFor="bmi-height">Height (cm)</label>
              <input id="bmi-height" type="number" placeholder="e.g. 175" value={height} onChange={(e) => setHeight(e.target.value)} />
            </div>
            <div className="input-group">
              <label htmlFor="bmi-weight">Weight (kg)</label>
              <input id="bmi-weight" type="number" placeholder="e.g. 70" value={weight} onChange={(e) => setWeight(e.target.value)} />
            </div>
          </div>
          <button type="submit" className="bmi-btn">Calculate &amp; Get Plan</button>
          {bmi === 'error' && (
            <div className="bmi-result" role="alert">
              <span style={{ color: '#e74c3c' }}>Please enter a valid height (50–250 cm) and weight (10–300 kg).</span>
            </div>
          )}
          {bmi && bmi !== 'error' && (
            <div className="bmi-result" style={{ borderLeft: `4px solid ${bmi.color}` }} role="status">
              Your BMI is <strong style={{ fontSize: '1.2rem' }}>{bmi.bmi}</strong> (
              <span style={{ color: bmi.color, fontWeight: 'bold' }}>{bmi.category}</span>).
              <br /><br />
              We recommend the <strong style={{ color: 'var(--primary)' }}>{bmi.planName}</strong> plan!
            </div>
          )}
        </form>

        <div className="goals" role="radiogroup" aria-label="Choose a diet goal">
          {dietPlans.map((p) => {
            const active = selected === p.goalId;
            const select = () => setSelected(p.goalId);
            return (
              <div
                key={p.goalId}
                role="radio"
                aria-checked={active}
                tabIndex={0}
                className={`card${active ? ' active' : ''}`}
                onClick={select}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), select())}
              >
                <div className="icon"><i className={p.icon} aria-hidden="true"></i></div>
                {p.goalLabel}
              </div>
            );
          })}
        </div>

        <div className="plans">
          {plan && (
            <div className="diet-plan show" ref={planRef} key={plan.id}>
              <h2>{plan.title}</h2>
              <div className="meal-grid">
                {plan.meals.map((m) => (
                  <div className="meal-time" key={m.time}>
                    <h4>{m.time}</h4>
                    <p>{m.text}</p>
                  </div>
                ))}
              </div>
              <div className="dos-donts">
                <div className="dos">
                  <h4>✅ Do&apos;s</h4>
                  <ul>{plan.dos.map((d) => <li key={d}>{d}</li>)}</ul>
                </div>
                <div className="donts">
                  <h4>❌ Don&apos;ts</h4>
                  <ul>{plan.donts.map((d) => <li key={d}>{d}</li>)}</ul>
                </div>
              </div>
              <p className="diet-disclaimer">ℹ️ General guidance only. Please consult a doctor or dietitian, especially for diabetic or heart conditions.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
