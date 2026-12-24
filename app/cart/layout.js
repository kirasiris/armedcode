import "@/src/css/admin.css";

/**
 * The cart and the checkout behind it are open to guests on purpose, so this
 * layout no longer bounces anyone to the founder site's login page. Pages that
 * really need an account, such as the order history, protect themselves
 */
export default async function CartLayout({ children }) {
	return children;
}
