// App.jsx
import React, { useState, createContext, useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import { auth } from "./firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import "./App.css";

// ---------------- Cart & Wishlist Context ----------------
const CartContext = createContext();
export const useCart = () => useContext(CartContext);

// ---------------- Dummy Products ----------------
const productsData = Array.from({ length: 200 }, (_, i) => ({
  id: i + 1,
  title: `Product ${i + 1}`,
  category: ["Electronics", "Clothing", "Sports", "Books", "Grocery", "Home"][Math.floor(Math.random() * 6)],
  price: parseFloat((Math.random() * 2000 + 100).toFixed(2)),
  image: `https://picsum.photos/200?random=${i + 1}`,
}));

// ---------------- Header ----------------
function Header({ cartCount, wishlistCount }) {
  return (
    <header className="header">
      <div className="logo">
        <Link to="/home">🛒 ShopEasy</Link>
      </div>
      <nav className="nav-links">
        <Link to="/home">Home</Link>
        <Link to="/cart">
          Cart <span className="count">{cartCount}</span>
        </Link>
        <Link to="/wishlist">
          Wishlist <span className="count">{wishlistCount}</span>
        </Link>
        <Link to="/login">Login/Signup</Link>
      </nav>
      <div className="search-container">
        <input type="text" placeholder="Search products..." />
        <button>🔍</button>
      </div>
    </header>
  );
}


// ---------------- Footer ----------------
function Footer() {
  return (
    <footer className="footer">
      <div className="footer-columns">
        <div>
          <h3>ShopEasy</h3>
          <p>Best deals on electronics, clothing, books, groceries & more!</p>
        </div>
        <div>
          <h4>Quick Links</h4>
          <Link to="/home">Home</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/login">Login</Link>
        </div>
        <div>
          <h4>Contact</h4>
          <p>Email: support@shopeasy.com</p>
          <p>Phone: +91 12345 67890</p>
          <div className="social-icons">
            <a href="#">🐦</a>
            <a href="#">📘</a>
            <a href="#">📸</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2025 ShopEasy. All rights reserved.</p>
      </div>
    </footer>
  );
}


// ---------------- Home ----------------
function Home() {
  const { addToCart, wishlist, setWishlist } = useCart();
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const navigate = useNavigate();

  let filteredProducts = productsData.filter((product) => {
    const title = product?.title?.toLowerCase() || "";
    const category = product?.category?.toLowerCase() || "";
    return title.includes(search.toLowerCase()) || category.includes(search.toLowerCase());
  });

  if (sortOrder === "low") filteredProducts.sort((a, b) => a.price - b.price);
  if (sortOrder === "high") filteredProducts.sort((a, b) => b.price - a.price);

  const buyNow = (product) => navigate("/checkout", { state: { product } });

  const addToWishlist = (product) => {
    if (!wishlist.find((item) => item.id === product.id)) {
      setWishlist([...wishlist, product]);
      alert("Added to wishlist ❤️");
    }
  };

  return (
    <div className="home">
      <div className="search-filter">
        <input
          type="text"
          placeholder="🔍 Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select onChange={(e) => setSortOrder(e.target.value)}>
          <option value="">Sort By Price</option>
          <option value="low">Low to High</option>
          <option value="high">High to Low</option>
        </select>
      </div>

      <div className="products">
        {filteredProducts.length ? (
          filteredProducts.map((product) => (  // ← Display all products
            <div key={product.id} className="product-card">
              <img src={product.image} alt={product.title} />
              <h3>{product.name}</h3>
              <p>{product.name}</p>
              <p className="category">{product.category}</p>
              <p className="price">₹ {product.price}</p>
              <div className="btn-group">
                <button onClick={() => addToWishlist(product)}>❤️ Wishlist</button>
                <button onClick={() => addToCart(product)}>Add to Cart</button>
                <button onClick={() => buyNow(product)}>Buy Now</button>
              </div>
            </div>
          ))
        ) : (
          <p className="no-results">❌ No products found</p>
        )}
      </div>
    </div>
  );
}


// ---------------- Cart ----------------
function Cart() {
  const { cart, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();
  const total = cart.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="cart">
      <h2>Your Cart 🛒</h2>
      {cart.length === 0 ? (
        <p>No items in cart</p>
      ) : (
        <>
          {cart.map((item) => (
            <div key={item.id} className="cart-item">
              <p>{item.title} - ₹{item.price}</p>
              <button onClick={() => removeFromCart(item.id)}>Remove</button>
            </div>
          ))}
          <h3>Total: ₹{total.toFixed(2)}</h3>
          <div className="cart-actions">
            <button onClick={() => navigate("/checkout")}>Checkout</button>
            <button onClick={clearCart}>Clear Cart</button>
          </div>
        </>
      )}
    </div>
  );
}

// ---------------- Wishlist ----------------
function Wishlist() {
  const { wishlist, removeFromWishlist } = useCart();
  const navigate = useNavigate();

  return (
    <div className="wishlist">
      <h2>My Wishlist ❤️</h2>
      {wishlist.length === 0 ? (
        <p>No items in wishlist</p>
      ) : (
        wishlist.map((item) => (
          <div key={item.id} className="wishlist-item">
            <p>{item.title} - ₹{item.price}</p>
            <div className="btn-group">
              <button onClick={() => navigate("/checkout", { state: { product: item } })}>Buy Now</button>
              <button onClick={() => removeFromWishlist(item.id)}>Remove</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

// ---------------- Checkout ----------------
function Checkout() {
  const location = useLocation();
  const product = location?.state?.product;
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();

  const orderItems = product ? [product] : cart;
  const total = orderItems.reduce((sum, item) => sum + item.price, 0);

  const handlePayment = () => {
    setTimeout(() => {
      alert("✅ Payment successful!");
      clearCart();
      navigate("/home");
    }, 1500);
  };

  return (
    <div className="checkout">
      <h2>Checkout 🧾</h2>
      {orderItems.length === 0 ? (
        <p>No items to checkout</p>
      ) : (
        <>
          <ul>
            {orderItems.map((item) => (
              <li key={item.id}>{item.title} - ₹{item.price}</li>
            ))}
          </ul>
          <h3>Total: ₹{total.toFixed(2)}</h3>

          <form className="checkout-form">
            <input type="text" placeholder="Full Name" required />
            <input type="text" placeholder="Address" required />
            <input type="text" placeholder="Phone Number" required />
          </form>
          <button className="pay-btn" onClick={handlePayment}>Proceed to Payment</button>
        </>
      )}
    </div>
  );
}

// ---------------- Signup ----------------
function Signup() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      await updateProfile(userCredential.user, { displayName: formData.name });
      alert("Signup successful ✅");
      navigate("/home");
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  return (
    <form onSubmit={handleSignup} className="auth-form">
      <h2>Register</h2>
      <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
      <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} required />
      <input type="password" name="password" placeholder="Enter Password" value={formData.password} onChange={handleChange} required />
      <button type="submit">Register</button>
      <p className="switch" onClick={() => navigate("/login")}>Already have an account? Login</p>
    </form>
  );
}

// ---------------- Login ----------------
function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, formData.email, formData.password);
      alert("Login successful ✅");
      navigate("/home");
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  return (
    <form onSubmit={handleLogin} className="auth-form">
      <h2>Login</h2>
      <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} required />
      <input type="password" name="password" placeholder="Enter Password" value={formData.password} onChange={handleChange} required />
      <button type="submit">Login</button>
      <p className="switch" onClick={() => navigate("/")}>Don't have an account? Signup</p>
    </form>
  );
}

// ---------------- App ----------------
export default function App() {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  const addToCart = (product) => setCart([...cart, product]);
  const removeFromCart = (id) => setCart(cart.filter((item) => item.id !== id));
  const clearCart = () => setCart([]);
  const removeFromWishlist = (id) => setWishlist(wishlist.filter((item) => item.id !== id));

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, wishlist, setWishlist, removeFromWishlist }}>
      <Router>
        <Header cartCount={cart.length} wishlistCount={wishlist.length} />
        <Routes>
          <Route path="/" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/home" element={<Home />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
        </Routes>
        <Footer />
      </Router>
    </CartContext.Provider>
  );
}
