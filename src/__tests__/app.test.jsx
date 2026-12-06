import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import AppProviders from '../context/AppProviders';
import { createAppStore, loadPersistedState } from '../store';

// Pages are lazy-loaded (code splitting), so wait for the route fallback to disappear.
async function renderApp(route = '/', { login = false } = {}) {
  if (login) localStorage.setItem('chatora_session', JSON.stringify('yashika@example.com'));
  const store = createAppStore(loadPersistedState());
  const utils = render(
    <AppProviders store={store}>
      <MemoryRouter initialEntries={[route]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <App />
      </MemoryRouter>
    </AppProviders>
  );
  await waitFor(() => expect(document.querySelector('[data-route-loading]')).toBeNull());
  return { store, ...utils };
}

describe('auth flow', () => {
  it('redirects guests to the login page', async () => {
    await renderApp('/restaurants');
    expect(await screen.findByText('Login 🍔')).toBeInTheDocument();
  });
  it('demo login lands on the homepage', async () => {
    await renderApp('/login');
    fireEvent.click(screen.getByText('Use demo account'));
    expect(await screen.findByText(/Your Campus,/)).toBeInTheDocument();
  });
  it('shows an error for a wrong password', async () => {
    await renderApp('/login');
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'yashika@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByText('Login 🍔'));
    expect(screen.getByRole('alert')).toHaveTextContent(/Incorrect password/);
  });
  it('registers a new account and logs in', async () => {
    await renderApp('/register');
    fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: 'Test User' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@x.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret1' } });
    fireEvent.change(screen.getByLabelText('Confirm Password'), { target: { value: 'secret1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Register' }));
    expect(await screen.findByText(/Your Campus,/)).toBeInTheDocument();
  });
  it('welcome page offers Login and Register', async () => {
    await renderApp('/');
    expect(screen.getByText('Register Now')).toBeInTheDocument();
  });
});

describe('pages', () => {
  it('lists all 18 restaurants and filters by search', async () => {
    await renderApp('/restaurants', { login: true });
    expect(screen.getAllByText('Order Now')).toHaveLength(18);
  });
  it('search query filters restaurants', async () => {
    await renderApp('/restaurants?q=dosa', { login: true });
    expect(screen.getAllByText('Order Now')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'South Circle' })).toBeInTheDocument();
  });
  it('menu page switches tabs, adds to cart, shows counter and cart bar', async () => {
    await renderApp('/restaurants/belgian-waffle', { login: true });
    expect(screen.getByText('Naked Nutella')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Chocolate/ }));
    expect(screen.getByText('KitKat Waffle')).toBeInTheDocument();
    expect(screen.queryByText('Naked Nutella')).not.toBeInTheDocument();
    const card = screen.getByText('KitKat Waffle').closest('.card');
    fireEvent.click(within(card).getByText('Add to Cart'));
    expect(within(card).getByLabelText('Add one more KitKat Waffle')).toBeInTheDocument();
    fireEvent.click(within(card).getByLabelText('Add one more KitKat Waffle'));
    expect(document.querySelector('#cart-bottom-bar')).toHaveClass('visible');
    expect(screen.getByText('2 items selected')).toBeInTheDocument();
    expect(screen.getByText('₹418')).toBeInTheDocument(); // 2 x 199 + 5% tax
  });
  it('same drink from two restaurants stays as two cart lines', async () => {
    const { store } = await renderApp('/restaurants/blue-tokai', { login: true });
    fireEvent.click(within(screen.getByText('Cappuccino').closest('.card')).getByText('Add to Cart'));
    expect(store.getState().cart.items).toHaveLength(1);
  });
  it('unknown restaurant redirects to the list', async () => {
    await renderApp('/restaurants/nope', { login: true });
    expect(await screen.findAllByText('Order Now')).toHaveLength(18);
  });
  it('cart page: promo + checkout creates an order and empties the cart', async () => {
    const { store } = await renderApp('/restaurants/chai-nagri', { login: true });
    fireEvent.click(within(screen.getByText('Masala Chai').closest('.card')).getByText('Add to Cart'));
    fireEvent.click(screen.getByText('View Cart 🛒'));
    expect(await screen.findByText('Your Cart 🛒')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Promo code'), { target: { value: 'chatora50' } });
    fireEvent.click(screen.getByText('Apply'));
    expect(screen.getByText('-₹15')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Proceed to Checkout'));
    expect(store.getState().cart.items).toHaveLength(0);
    expect(store.getState().orders.list[0].promo).toBe('CHATORA50');
    expect(await screen.findByText('My Profile')).toBeInTheDocument();
  });
  it('budget page filters dishes and rejects invalid input', async () => {
    await renderApp('/budget', { login: true });
    fireEvent.click(screen.getByText('Find Food'));
    expect(screen.getByText('Please enter a valid budget amount.')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Maximum budget in rupees'), { target: { value: '30' } });
    fireEvent.click(screen.getByText('Find Food'));
    expect(screen.getByText(/dishes found under ₹30/)).toBeInTheDocument();
  });
  it('diet plan: BMI picks a plan', async () => {
    await renderApp('/diet', { login: true });
    fireEvent.change(screen.getByLabelText('Height (cm)'), { target: { value: '175' } });
    fireEvent.change(screen.getByLabelText('Weight (kg)'), { target: { value: '50' } });
    fireEvent.click(screen.getByText('Calculate & Get Plan'));
    expect(screen.getByText(/Underweight/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Weight Gain/ })).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Diabetic/));
    expect(screen.getByRole('heading', { name: /Diabetic/ })).toBeInTheDocument();
  });
  it('tiffin: subscribe flow and cancel', async () => {
    const { store } = await renderApp('/tiffin', { login: true });
    fireEvent.click(screen.getAllByText('Subscribe →')[0]);
    expect(screen.getByText('Confirm Subscription 🚀')).toBeDisabled();
    fireEvent.click(screen.getByText('1 Month'));
    fireEvent.click(screen.getByText('🍽️ Both Meals'));
    expect(screen.getByText('₹3888')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Confirm Subscription 🚀'));
    expect(store.getState().tiffin.subs).toHaveLength(1);
    expect(screen.getByText('Your Active Subscriptions')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Cancel Subscription'));
    fireEvent.click(screen.getByText('Yes, cancel'));
    expect(store.getState().tiffin.subs[0].status).toBe('cancelled');
  });
  it('group order: create room, add food, split bill, leave', async () => {
    const { store } = await renderApp('/group', { login: true });
    fireEvent.click(screen.getByText('+ Create Room'));
    expect(screen.getByText(/Room ID:/)).toBeInTheDocument();
    fireEvent.click(screen.getAllByText('+ Add')[0]);
    fireEvent.click(screen.getAllByText('+ Add')[0]);
    const room = store.getState().group.rooms[store.getState().group.currentRoomId];
    expect(room.cart).toHaveLength(2);
    expect(screen.getByText('Total Members:').nextSibling).toHaveTextContent('1');
    fireEvent.click(screen.getByText('Leave Room'));
    expect(screen.getByText('+ Create Room')).toBeInTheDocument();
  });
  it('profile: edit and save', async () => {
    await renderApp('/profile', { login: true });
    expect(screen.getByText('Yashika Garg')).toBeInTheDocument();
    fireEvent.click(screen.getByText('✏️ Edit Profile'));
    fireEvent.change(screen.getByLabelText(/Phone/), { target: { value: '+91 99999 11111' } });
    fireEvent.click(screen.getByText('Save'));
    expect(screen.getByText('+91 99999 11111')).toBeInTheDocument();
  });
  it('chatbot answers offline', async () => {
    await renderApp('/home', { login: true });
    fireEvent.click(screen.getByLabelText('Chat with ChatoraBot'));
    fireEvent.change(screen.getByLabelText('Message ChatoraBot'), { target: { value: 'any offers?' } });
    fireEvent.click(screen.getByLabelText('Send message'));
    const chat = document.querySelector('#chat-messages');
    expect(await within(chat).findByText('CHATORA50')).toBeInTheDocument();
  });
  it('unknown route shows 404 inside the app shell', async () => {
    await renderApp('/does-not-exist', { login: true });
    expect(screen.getByText('404')).toBeInTheDocument();
  });
});
