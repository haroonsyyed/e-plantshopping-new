import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { clearCart } from './CartSlice';
import './Checkout.css';

const emptyForm = {
    name: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zip: '',
};

const lineTotal = (item) => parseFloat(item.cost.substring(1)) * item.quantity;

const Checkout = ({ onContinueShopping, onBackToCart }) => {
    const cart = useSelector(state => state.cart.items);
    const dispatch = useDispatch();
    const [form, setForm] = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [order, setOrder] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const total = cart.reduce((sum, item) => sum + lineTotal(item), 0);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: undefined }));
    };

    const validate = () => {
        const next = {};
        if (!form.name.trim()) {
            next.name = 'Enter your name.';
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            next.email = 'Enter a valid email.';
        }
        if (!form.address.trim()) {
            next.address = 'Enter a street address.';
        }
        if (!form.city.trim()) {
            next.city = 'Enter a city.';
        }
        if (!form.state.trim()) {
            next.state = 'Enter a state.';
        }
        if (!/^\d{5}(-\d{4})?$/.test(form.zip.trim())) {
            next.zip = 'Enter a 5-digit ZIP code.';
        }
        return next;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (cart.length === 0 || isSubmitting) {
            return;
        }

        const nextErrors = validate();
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        const nextOrder = {
            id: `PN-${Date.now().toString().slice(-6)}`,
            name: form.name.trim(),
            email: form.email.trim(),
            address: `${form.address.trim()}, ${form.city.trim()}, ${form.state.trim()} ${form.zip.trim()}`,
            total: total.toFixed(2),
            items: cart.map(item => ({
                name: item.name,
                quantity: item.quantity,
                lineTotal: lineTotal(item).toFixed(2),
            })),
        };

        setIsSubmitting(true);
        setSubmitError('');
        try {
            const response = await fetch('/api/order-receipt', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(nextOrder),
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(result.error || 'The receipt could not be sent.');
            }
            setOrder(nextOrder);
            dispatch(clearCart());
        } catch (error) {
            setSubmitError(
                error.message === 'Failed to fetch'
                    ? 'The receipt could not be sent. Start the app on this Mac with npm run dev, then try again.'
                    : (error.message || 'The receipt could not be sent.')
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (order) {
        return (
            <div className="checkout">
                <div className="checkout-card checkout-success">
                    <h2>Order confirmed</h2>
                    <p>Thank you, {order.name}. Your plants are on the way.</p>
                    <p className="checkout-order-id">Order {order.id}</p>
                    <p>A receipt was sent to {order.email}.</p>
                    <p>Shipping to {order.address}.</p>
                    <ul>
                        {order.items.map(item => (
                            <li key={item.name}>
                                {item.name} × {item.quantity}
                                <span>${item.lineTotal}</span>
                            </li>
                        ))}
                    </ul>
                    <p className="checkout-total">Total paid: ${order.total}</p>
                    <button
                        className="get-started-button"
                        onClick={onContinueShopping}
                    >
                        Continue Shopping
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="checkout">
            <div className="checkout-layout">
                <section className="checkout-card">
                    <h2>Order summary</h2>
                    {cart.length === 0 ? (
                        <p>Your cart is empty.</p>
                    ) : (
                        cart.map(item => (
                            <div className="checkout-line" key={item.name}>
                                <span>{item.name} × {item.quantity}</span>
                                <span>${lineTotal(item).toFixed(2)}</span>
                            </div>
                        ))
                    )}
                    <p className="checkout-total">Total: ${total.toFixed(2)}</p>
                    <p className="checkout-note">Pay on delivery. No card is charged. A receipt is emailed when you place the order.</p>
                </section>

                <form className="checkout-card" onSubmit={handleSubmit} noValidate>
                    <h2>Shipping</h2>

                    <div className="checkout-field">
                        <label htmlFor="checkout-name">Full name</label>
                        <input
                            id="checkout-name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            autoComplete="name"
                        />
                        {errors.name && <span className="checkout-error">{errors.name}</span>}
                    </div>

                    <div className="checkout-field">
                        <label htmlFor="checkout-email">Email</label>
                        <input
                            id="checkout-email"
                            name="email"
                            type="email"
                            value={form.email}
                            onChange={handleChange}
                            autoComplete="email"
                        />
                        {errors.email && <span className="checkout-error">{errors.email}</span>}
                    </div>

                    <div className="checkout-field">
                        <label htmlFor="checkout-address">Street address</label>
                        <input
                            id="checkout-address"
                            name="address"
                            value={form.address}
                            onChange={handleChange}
                            autoComplete="street-address"
                        />
                        {errors.address && <span className="checkout-error">{errors.address}</span>}
                    </div>

                    <div className="checkout-row">
                        <div className="checkout-field">
                            <label htmlFor="checkout-city">City</label>
                            <input
                                id="checkout-city"
                                name="city"
                                value={form.city}
                                onChange={handleChange}
                                autoComplete="address-level2"
                            />
                            {errors.city && <span className="checkout-error">{errors.city}</span>}
                        </div>
                        <div className="checkout-field">
                            <label htmlFor="checkout-state">State</label>
                            <input
                                id="checkout-state"
                                name="state"
                                value={form.state}
                                onChange={handleChange}
                                autoComplete="address-level1"
                            />
                            {errors.state && <span className="checkout-error">{errors.state}</span>}
                        </div>
                        <div className="checkout-field">
                            <label htmlFor="checkout-zip">ZIP</label>
                            <input
                                id="checkout-zip"
                                name="zip"
                                value={form.zip}
                                onChange={handleChange}
                                autoComplete="postal-code"
                                inputMode="numeric"
                            />
                            {errors.zip && <span className="checkout-error">{errors.zip}</span>}
                        </div>
                    </div>

                    <div className="checkout-actions">
                        <button
                            type="button"
                            className="get-started-button checkout-back"
                            onClick={onBackToCart}
                        >
                            Back to cart
                        </button>
                        <button
                            type="submit"
                            className="get-started-button1"
                            disabled={cart.length === 0 || isSubmitting}
                        >
                            {isSubmitting ? 'Sending receipt...' : 'Place order'}
                        </button>
                    </div>
                    {submitError && <p className="checkout-error">{submitError}</p>}
                </form>
            </div>
        </div>
    );
};

export default Checkout;
