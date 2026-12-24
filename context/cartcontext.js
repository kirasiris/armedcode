"use client";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useSyncExternalStore,
} from "react";
import { toast } from "react-toastify";

const CART_STORAGE_KEY = "cartItems";
const GUEST_TOKEN_STORAGE_KEY = "guestToken";

// Mirrors the fee the API charges, so the cart page shows the same number
// before the server quote comes back
const FEE_PERCENT = 3;

const EMPTY_ITEMS = [];

/**
 * localStorage is the source of truth for the cart, read through
 * useSyncExternalStore. That keeps the server render and the hydrated render
 * in step, survives a second tab writing to the same key, and avoids the
 * read-then-setState dance that used to overwrite a saved cart on first paint
 */
const listeners = new Set();

let cachedRaw = null;
let cachedItems = EMPTY_ITEMS;
let cachedToken = "";

const emit = () => {
	listeners.forEach((listener) => listener());
};

const readRaw = () => {
	try {
		return window.localStorage.getItem(CART_STORAGE_KEY);
	} catch (err) {
		console.error("Error loading cart:", err);
		return null;
	}
};

// Must hand back the very same array when nothing changed, or React would
// re-render forever
const getItemsSnapshot = () => {
	const raw = readRaw();

	if (raw === cachedRaw) return cachedItems;

	cachedRaw = raw;

	try {
		const parsed = raw ? JSON.parse(raw) : EMPTY_ITEMS;
		cachedItems = Array.isArray(parsed) ? parsed : EMPTY_ITEMS;
	} catch (err) {
		console.error("Error parsing cart:", err);
		cachedItems = EMPTY_ITEMS;
	}

	return cachedItems;
};

const getEmptySnapshot = () => EMPTY_ITEMS;

const getTokenSnapshot = () => {
	if (cachedToken) return cachedToken;

	try {
		const saved = window.localStorage.getItem(GUEST_TOKEN_STORAGE_KEY);

		if (saved) {
			cachedToken = saved;
			return cachedToken;
		}

		cachedToken =
			typeof window.crypto?.randomUUID === "function"
				? window.crypto.randomUUID()
				: `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`;

		window.localStorage.setItem(GUEST_TOKEN_STORAGE_KEY, cachedToken);
	} catch (err) {
		console.error("Error reading guest token:", err);
	}

	return cachedToken;
};

const getEmptyToken = () => "";

const getHydratedSnapshot = () => true;
const getServerHydratedSnapshot = () => false;

const subscribe = (listener) => {
	listeners.add(listener);

	// Another tab changing the same cart counts as a change here too
	const onStorage = (event) => {
		if (event.key === CART_STORAGE_KEY || event.key === null) listener();
	};

	window.addEventListener("storage", onStorage);

	return () => {
		listeners.delete(listener);
		window.removeEventListener("storage", onStorage);
	};
};

const writeItems = (next) => {
	try {
		window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
	} catch (err) {
		console.error("Error saving cart:", err);
	}

	// Drop the cache so the next snapshot re-reads what was just written
	cachedRaw = null;
	emit();
};

const updateItems = (updater) => {
	writeItems(updater(getItemsSnapshot()));
};

const StoreContext = createContext(null);

export function CartProvider({ children }) {
	const cartItems = useSyncExternalStore(
		subscribe,
		getItemsSnapshot,
		getEmptySnapshot,
	);

	const guestToken = useSyncExternalStore(
		subscribe,
		getTokenSnapshot,
		getEmptyToken,
	);

	const hydrated = useSyncExternalStore(
		subscribe,
		getHydratedSnapshot,
		getServerHydratedSnapshot,
	);

	const getItemsCount = useCallback(
		() =>
			cartItems.reduce(
				(sum, product) => sum + (Number(product.stockQuantity) || 0),
				0,
			),
		[cartItems],
	);

	const getItemQuantity = useCallback(
		(object = {}) =>
			cartItems.find((product) => product._id === object?._id)?.stockQuantity ||
			0,
		[cartItems],
	);

	const addItemToCart = useCallback((object = {}) => {
		if (!object?._id) return;

		let message = "Item added to cart";

		updateItems((previous) => {
			const existing = previous.find((product) => product._id === object._id);

			if (existing) {
				message = `You have now ${existing.stockQuantity + 1} items`;
				return previous.map((product) =>
					product._id === object._id
						? { ...product, stockQuantity: product.stockQuantity + 1 }
						: product,
				);
			}

			return [
				...previous,
				{
					_id: object._id,
					stockQuantity: 1,
					title: object?.title,
					slug: object?.slug,
					postType: object?.postType,
					avatar: object?.files?.avatar?.location?.secure_location,
					price: Number(object?.price?.inCentsFormat) || 0,
					priceId: object?.price?.default_price,
				},
			];
		});

		toast.success(message);
	}, []);

	const clearItemFromCart = useCallback((object = {}) => {
		updateItems((previous) =>
			previous.filter((product) => product._id !== object?._id),
		);
		toast.success("Item removed from cart");
	}, []);

	const removeItemFromCart = useCallback((object = {}) => {
		updateItems((previous) => {
			const existing = previous.find((product) => product._id === object?._id);

			if (!existing) return previous;

			if (existing.stockQuantity <= 1) {
				return previous.filter((product) => product._id !== object?._id);
			}

			return previous.map((product) =>
				product._id === object?._id
					? { ...product, stockQuantity: product.stockQuantity - 1 }
					: product,
			);
		});
	}, []);

	const setItemQuantity = useCallback((object = {}, quantity = 1) => {
		const next = Math.max(0, Math.min(Math.floor(Number(quantity) || 0), 25));

		updateItems((previous) => {
			if (next === 0) {
				return previous.filter((product) => product._id !== object?._id);
			}

			return previous.map((product) =>
				product._id === object?._id
					? { ...product, stockQuantity: next }
					: product,
			);
		});
	}, []);

	// Checkout empties the cart quietly; the user already has a thank you page
	const clearCart = useCallback(({ silent = false } = {}) => {
		writeItems([]);
		if (!silent) toast.success("Cart has been cleared out");
	}, []);

	const getTotalItemCost = useCallback(
		(object = {}) => {
			const found = cartItems.find((item) => item._id === object?._id);

			if (!found) return 0;

			return (Number(found.price) || 0) * (Number(found.stockQuantity) || 0);
		},
		[cartItems],
	);

	const getCartSubtotal = useCallback(
		() =>
			cartItems.reduce(
				(total, item) =>
					total + (Number(item.price) || 0) * (Number(item.stockQuantity) || 0),
				0,
			),
		[cartItems],
	);

	const getItemFee = useCallback(
		() => Math.round((getCartSubtotal() * FEE_PERCENT) / 100),
		[getCartSubtotal],
	);

	const getTotalCartCost = useCallback(
		() => getCartSubtotal() + getItemFee(),
		[getCartSubtotal, getItemFee],
	);

	// What the API expects: ids and quantities only, it prices everything itself
	const getCheckoutItems = useCallback(
		() =>
			cartItems.map((item) => ({
				resourceId: item._id,
				quantity: item.stockQuantity,
			})),
		[cartItems],
	);

	const value = useMemo(
		() => ({
			items: cartItems,
			loading: !hydrated,
			guestToken,
			getItemsCount,
			getItemQuantity,
			addItemToCart,
			removeItemFromCart,
			clearItemFromCart,
			setItemQuantity,
			clearCart,
			getTotalItemCost,
			getCartSubtotal,
			getItemFee,
			getTotalCartCost,
			getCheckoutItems,
		}),
		[
			cartItems,
			hydrated,
			guestToken,
			getItemsCount,
			getItemQuantity,
			addItemToCart,
			removeItemFromCart,
			clearItemFromCart,
			setItemQuantity,
			clearCart,
			getTotalItemCost,
			getCartSubtotal,
			getItemFee,
			getTotalCartCost,
			getCheckoutItems,
		],
	);

	return (
		<StoreContext.Provider value={value}>{children}</StoreContext.Provider>
	);
}

export function useStoreCart() {
	const context = useContext(StoreContext);
	if (!context) {
		throw new Error("useStoreCart must be used within an CartProvider");
	}
	return context;
}
