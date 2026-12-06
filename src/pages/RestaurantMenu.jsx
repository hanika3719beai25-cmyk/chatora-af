import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { getRestaurant } from '../data/foodDatabase';
import LocationHeader from '../components/LocationHeader';
import RestaurantHero from '../components/RestaurantHero';
import MenuTabs from '../components/MenuTabs';
import MenuCard from '../components/MenuCard';
import useDocumentTitle from '../hooks/useDocumentTitle';

function MenuContent({ restaurant: r }) {
  useDocumentTitle(r.name);
  const hasTabs = r.tabs.length > 0;
  const [activeTab, setActiveTab] = useState(hasTabs ? r.tabs[0].id : null);
  const visibleSections = hasTabs ? r.sections.filter((s) => s.id === activeTab) : r.sections;

  return (
    <div className="themed menu-page">
      <LocationHeader />
      <div className="back">
        <Link to="/restaurants">← Back to Restaurants</Link>
      </div>
      <RestaurantHero restaurant={r} />
      {hasTabs && <MenuTabs tabs={r.tabs} active={activeTab} onChange={setActiveTab} />}

      <div className="menu">
        {visibleSections.map((section) => (
          <div className="section active" key={section.id}>
            <h3>{section.title}</h3>
            <div className="cards">
              {section.items.map((item) => (
                <MenuCard key={item.id} item={{ ...item, restaurantId: r.id, restaurant: r.name }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RestaurantMenu() {
  const { restaurantId } = useParams();
  const restaurant = getRestaurant(restaurantId);
  if (!restaurant) return <Navigate to="/restaurants" replace />;
  // key resets the active tab when navigating between two restaurants
  return <MenuContent key={restaurant.id} restaurant={restaurant} />;
}
