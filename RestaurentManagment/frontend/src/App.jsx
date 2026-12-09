import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API = 'http://localhost:9999'


const foodImages = {
  Breakfast: '/images/masala-dosa.jpg',
  Meals: '/images/masala-dosa.jpg',
  Rice: '/images/chicken-biryani.jpg',
  Biryani: '/images/chicken-biryani.jpg',
  Starters: '/images/momos.jpg',
  Curries: '/images/butter-chicken.jpg',
  Breads: '/images/masala-dosa.jpg',
  Desserts: '/images/brownie.jpg',
  Beverages: '/images/brownie.jpg',
  Pizza: '/images/pizza.jpg',
  Burgers: '/images/chicken-burger.jpg',
  'Fast Food': '/images/chicken-burger.jpg',
  Sandwich: '/images/chicken-burger.jpg',
  Pasta: '/images/noodles.jpg',
  Noodles: '/images/noodles.jpg',
  Momos: '/images/momos.jpg',
  Shawarma: '/images/chicken-burger.jpg',
  Wraps: '/images/chicken-burger.jpg',
};

const fallbackImages = [
  '/images/chicken-biryani.jpg',
  '/images/masala-dosa.jpg',
  '/images/south-indian-thali.jpg',
  '/images/pizza.jpg',
]

const categoryIcons = {
  Breakfast: '🥞', Meals: '🍱', Rice: '🍚', Biryani: '🍛', Starters: '🥟',
  Curries: '🍲', Breads: '🫓', Desserts: '🍰', Beverages: '🥤', Pizza: '🍕',
  Burgers: '🍔', 'Fast Food': '🍟', Sandwich: '🥪', Pasta: '🍝', Noodles: '🍜',
  Momos: '🥟', Shawarma: '🌯', Wraps: '🌮',
}

function App() {
  const [restaurants, setRestaurants] = useState([])
  const [foodItems, setFoodItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedRestaurant, setSelectedRestaurant] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)

  useEffect(() => {
    async function fetchData() {
      try {
        const [restaurantResponse, foodResponse] = await Promise.all([
          fetch(`${API}/restaurent/gelAllres`),
          fetch(`${API}/getaAllFoodItems`),
        ])
        if (!restaurantResponse.ok || !foodResponse.ok) {
          throw new Error('Unable to fetch data from the server.')
        }
        const [restaurantData, foodData] = await Promise.all([
          restaurantResponse.json(),
          foodResponse.json(),
        ])
        setRestaurants(Array.isArray(restaurantData) ? restaurantData : [])
        setFoodItems(Array.isArray(foodData) ? foodData : [])
      } catch (err) {
        setError(err.message || 'Something went wrong while loading the menu.')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const categories = useMemo(
    () => [...new Set(foodItems.map(item => item.category).filter(Boolean))].sort(),
    [foodItems]
  )

  const filteredFoodItems = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    return foodItems.filter(food => {
      const restaurantId = food.restaurent?.id ?? food.restaurentId
      const restaurantName = food.restaurent?.name ?? ''
      const matchesRestaurant = selectedRestaurant === 'all' || String(restaurantId) === String(selectedRestaurant)
      const matchesCategory = selectedCategory === 'all' || food.category === selectedCategory
      const matchesSearch = !term || [food.name, food.category, restaurantName]
        .some(value => String(value || '').toLocaleLowerCase().includes(term))
      return matchesRestaurant && matchesCategory && matchesSearch
    })
  }, [foodItems, selectedRestaurant, selectedCategory, search])

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cart.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0)

  function addToCart(food) {
    setCart(current => {
      const existing = current.find(item => item.id === food.id)
      if (existing) return current.map(item => item.id === food.id ? { ...item, quantity: item.quantity + 1 } : item)
      return [...current, { ...food, quantity: 1 }]
    })
  }

  function changeQuantity(id, change) {
    setCart(current => current
      .map(item => item.id === id ? { ...item, quantity: item.quantity + change } : item)
      .filter(item => item.quantity > 0))
  }

  function chooseCategory(category) {
    setSelectedCategory(category)
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })
  }

  function imageFor(food, index) {
    return food.imageUrl || food.image || foodImages[food.category] || fallbackImages[index % fallbackImages.length]
  }

  return (
    <div className="foodhub-app">
      <header className="site-header">
        <a className="brand" href="#home" aria-label="FoodHub home">
          <span className="brand-mark">F</span>
          <span>Food<span className="brand-accent">Hub</span><small>GOOD FOOD. GOOD MOOD.</small></span>
        </a>
        <div className="delivery-location"><span className="location-pin">⌖</span><span><strong>Delivering to</strong><small>Choose your location</small></span><span className="chevron">⌄</span></div>
        <nav className="header-nav">
          <a href="#home">Home</a>
          <a href="#restaurants">Restaurants</a>
          <a href="#menu">Explore menu</a>
        </nav>
        <button className="cart-button" onClick={() => setShowCart(true)}><span>🛒</span> Cart <b>{cartCount}</b></button>
      </header>

      <main id="home">
        <section className="hero-section">
          <div className="hero-copy">
            <span className="eyebrow"><span /> FRESHLY MADE, JUST FOR YOU</span>
            <h1>Your next favourite<br /><em>meal</em> is waiting.</h1>
            <p>From comfort food to little treats, discover delicious dishes from our restaurants.</p>
            <div className="hero-search">
              <span className="search-symbol">⌕</span>
              <input value={search} onChange={event => setSearch(event.target.value)} onKeyDown={event => event.key === 'Enter' && document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })} placeholder="Search for biryani, dosa, pizza..." aria-label="Search food" />
              {search && <button className="clear-search" onClick={() => setSearch('')} aria-label="Clear search">×</button>}
              <button className="search-submit" onClick={() => document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })}>Search</button>
            </div>
            <div className="hero-note"><span>✓</span> Delicious choices from 2 local restaurants</div>
          </div>
          <div className="hero-visual">
            <div className="hero-image-wrap"><img src="/images/chicken-biryani.jpg" alt="Delicious chicken biryani" /></div>
            <div className="hero-sticker"><span>✦</span><strong>Made with<br />love</strong></div>
            <div className="hero-floating-card"><span>🍽️</span><div><strong>Fresh & tasty</strong><small>Every single bite</small></div></div>
          </div>
          <div className="hero-decoration decoration-one" /><div className="hero-decoration decoration-two" />
        </section>

        <section className="category-section content-width">
          <div className="section-title-row"><div><span className="section-kicker">WHAT ARE YOU CRAVING?</span><h2>Explore by category</h2></div><button className="text-link" onClick={() => chooseCategory('all')}>View all menu <span>→</span></button></div>
          <div className="category-list">
            <button className={`category-chip ${selectedCategory === 'all' ? 'active' : ''}`} onClick={() => chooseCategory('all')}><span>🍽️</span><strong>All food</strong></button>
            {categories.map(category => <button key={category} className={`category-chip ${selectedCategory === category ? 'active' : ''}`} onClick={() => chooseCategory(category)}><span>{categoryIcons[category] || '🍴'}</span><strong>{category}</strong></button>)}
          </div>
        </section>

        <section id="restaurants" className="restaurants-section content-width">
          <div className="section-title-row"><div><span className="section-kicker">YOUR NEIGHBOURHOOD FAVOURITES</span><h2>Choose a restaurant</h2><p className="section-description">Pick a kitchen and find something you'll love.</p></div></div>
          <div className="restaurant-cards">
            <button className={`restaurant-tile all-tile ${selectedRestaurant === 'all' ? 'chosen' : ''}`} onClick={() => setSelectedRestaurant('all')}><div className="restaurant-tile-image all-food-image"><span>🍽️</span></div><div className="restaurant-tile-info"><strong>All restaurants</strong><small>{foodItems.length} delicious dishes</small></div><span className="tile-arrow">→</span></button>
            {restaurants.map((restaurant, index) => {
              const count = foodItems.filter(food => String(food.restaurent?.id ?? food.restaurentId) === String(restaurant.id)).length
              return <button key={restaurant.id} className={`restaurant-tile ${String(selectedRestaurant) === String(restaurant.id) ? 'chosen' : ''}`} onClick={() => setSelectedRestaurant(String(restaurant.id))}>
                <div className={`restaurant-tile-image restaurant-image-${index % 2}`}><img src={index % 2 === 0 ? '/images/south-indian-thali.jpg' : '/images/pizza.jpg'} alt="Restaurant food" /></div>
                <div className="restaurant-tile-info"><strong>{restaurant.name}</strong><small>{count} dishes · Freshly prepared</small></div><span className="tile-arrow">→</span>
              </button>
            })}
          </div>
        </section>

        <section id="menu" className="menu-section content-width">
          <div className="section-title-row menu-title-row"><div><span className="section-kicker">MADE TO MAKE YOU HAPPY</span><h2>{selectedRestaurant === 'all' ? 'Popular on FoodHub' : `${restaurants.find(r => String(r.id) === String(selectedRestaurant))?.name || 'Restaurant'} menu`}</h2><p className="section-description">A little something delicious for every kind of craving.</p></div><span className="dish-count">{filteredFoodItems.length} dishes</span></div>
          <div className="menu-toolbar">
            <div className="menu-search"><span>⌕</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search dishes or categories..." aria-label="Search dishes" />{search && <button onClick={() => setSearch('')} aria-label="Clear search">×</button>}</div>
            <select value={selectedRestaurant} onChange={event => setSelectedRestaurant(event.target.value)} aria-label="Filter by restaurant"><option value="all">All restaurants</option>{restaurants.map(restaurant => <option key={restaurant.id} value={String(restaurant.id)}>{restaurant.name}</option>)}</select>
            <select value={selectedCategory} onChange={event => setSelectedCategory(event.target.value)} aria-label="Filter by category"><option value="all">All categories</option>{categories.map(category => <option key={category} value={category}>{category}</option>)}</select>
          </div>
          {loading ? <div className="state-message"><span className="loader" />Loading fresh food options...</div> : error ? <div className="state-message error-state">{error}<small>Make sure your Spring Boot backend is running on port 9999.</small></div> : filteredFoodItems.length === 0 ? <div className="state-message">No dishes found. Try another search or clear your filters.</div> : <div className="food-grid">
            {filteredFoodItems.map((food, index) => <article className="food-card" key={food.id}>
              <div className="food-card-image"><img src={imageFor(food, index)} alt={food.name} loading="lazy" onError={event => { event.currentTarget.src = fallbackImages[index % fallbackImages.length] }} /><span className="food-category-label">{food.category || 'Food'}</span><button className="quick-add" onClick={() => addToCart(food)} aria-label={`Add ${food.name} to cart`}>+</button></div>
              <div className="food-card-body"><div className="food-card-heading"><h3>{food.name}</h3><span className="veg-dot" title="Food item">●</span></div><div className="food-card-bottom"><strong>₹{Number(food.price || 0).toFixed(0)}</strong><button onClick={() => addToCart(food)}>ADD <span>+</span></button></div><small className="food-restaurant-name">{food.restaurent?.name || restaurants.find(r => String(r.id) === String(food.restaurentId))?.name || 'FoodHub kitchen'}</small></div>
            </article>)}
          </div>}
        </section>
      </main>

      <footer className="site-footer"><a className="brand footer-brand" href="#home"><span className="brand-mark">F</span><span>Food<span className="brand-accent">Hub</span><small>GOOD FOOD. GOOD MOOD.</small></span></a><p>Good food brings people together. Made with ♥ in Vizag.</p><span>© 2026 FoodHub</span></footer>

      {showCart && <div className="cart-overlay" onClick={() => setShowCart(false)}><aside className="cart-drawer" onClick={event => event.stopPropagation()}><div className="cart-header"><div><span className="section-kicker">YOUR ORDER</span><h2>Your cart ({cartCount})</h2></div><button onClick={() => setShowCart(false)} aria-label="Close cart">×</button></div>{cart.length === 0 ? <div className="empty-cart"><span>🛍️</span><h3>Your cart is empty</h3><p>Find something delicious and add it here.</p><button onClick={() => setShowCart(false)}>Explore food</button></div> : <><div className="cart-items">{cart.map(item => <div className="cart-line" key={item.id}><div><strong>{item.name}</strong><small>₹{Number(item.price).toFixed(0)} each</small></div><div className="quantity-control"><button onClick={() => changeQuantity(item.id, -1)} aria-label="Decrease quantity">−</button><b>{item.quantity}</b><button onClick={() => changeQuantity(item.id, 1)} aria-label="Increase quantity">+</button></div><strong>₹{(Number(item.price) * item.quantity).toFixed(0)}</strong></div>)}
      </div>
<div className="cart-total">
  <span>Total amount to pay</span>
  <strong>₹{cartTotal.toFixed(0)}</strong>
</div>

<button
  className="checkout-button"
  onClick={() => alert(`Your total amount is ₹${cartTotal.toFixed(0)}`)}
>
  Proceed to Checkout
</button>
      <p className="cart-note">This is a frontend cart preview. Online checkout is not connected yet.</p></>}</aside></div>}
    </div>
  )
}

export default App
