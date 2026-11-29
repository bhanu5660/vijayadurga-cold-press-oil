import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from 'react'
import OilDripHero from './components/OilDripHero'
import BottleAnimation from './components/BottleAnimation'
import {
  BUSINESS_ADDRESS,
  copy,
  DISPLAY_PHONE,
  PACK_SIZES,
  products,
  WHATSAPP,
  type Language,
  type PackSize,
  type Product,
} from './data'

type IconName =
  | 'arrow'
  | 'bag'
  | 'check'
  | 'chevron'
  | 'close'
  | 'drop'
  | 'language'
  | 'leaf'
  | 'menu'
  | 'minus'
  | 'pin'
  | 'phone'
  | 'plus'
  | 'sparkle'
  | 'whatsapp'

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    bag: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
    chevron: <path d="m8 10 4 4 4-4" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    drop: <path d="M12 3s6 6.3 6 11a6 6 0 0 1-12 0c0-4.7 6-11 6-11Z" />,
    language: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></>,
    leaf: <><path d="M20 4C12 4 5 7 5 14c0 3 2 5 5 5 7 0 10-7 10-15Z" /><path d="M4 20c3-5 7-8 12-11" /></>,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    minus: <path d="M5 12h14" />,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    phone: <path d="M8 4 5 5.5c.5 6.5 7 13 13.5 13.5l1.5-3-4-2-1.5 2c-3-1.1-5.4-3.5-6.5-6.5l2-1.5-2-4Z" />,
    plus: <path d="M12 5v14M5 12h14" />,
    sparkle: <path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3ZM5 15l.8 2.2L8 18l-2.2.8L5 21l-.8-2.2L2 18l2.2-.8L5 15Z" />,
    whatsapp: <><path d="M20 11.6a8 8 0 0 1-11.8 7L4 20l1.4-4.1A8 8 0 1 1 20 11.6Z" /><path d="M9 8.5c.7 3 2.4 4.7 5.5 5.5" /></>,
  }
  return <svg {...common}>{paths[name]}</svg>
}

type CartItem = { key: string; productId: string; size: PackSize; price: number; quantity: number }
type FormState = { name: string; mobile: string; address: string; note: string }

function Brand() {
  return (
    <a className="brand" href="#home" aria-label="Vijayadurga Cold Press Oil home">
      <img src="/images/brand-emblem.jpg" alt="" />
      <span><b>VIJAYADURGA</b><small>COLD PRESSED OIL</small></span>
    </a>
  )
}

function ProductCard({ product, lang, size, quantity, onSize, onQuantity, onAdd }: {
  product: Product
  lang: Language
  size: PackSize
  quantity: number
  onSize: (size: PackSize) => void
  onQuantity: (quantity: number) => void
  onAdd: () => void
}) {
  const t = copy[lang]
  return (
    <article className="product-card" style={{ '--product-accent': product.accent } as CSSProperties}>
      <div className="product-media">
        <span className="product-number">{String(products.indexOf(product) + 1).padStart(2, '0')}</span>
        <img src={product.image} alt={`Vijayadurga ${product.name.en}`} loading="lazy" />
      </div>
      <div className="product-info">
        <p className="product-kicker">VIJAYADURGA · WOOD PRESSED</p>
        <h3>{product.name[lang]}</h3>
        <p className="product-description">{product.description[lang]}</p>
        <div className="product-controls">
          <label><span>{t.packSize}</span><span className="select-wrap"><select value={size} onChange={(event) => onSize(event.target.value as PackSize)} aria-label={`${product.name[lang]} ${t.packSize}`}>{PACK_SIZES.map((pack) => <option key={pack}>{pack}</option>)}</select><Icon name="chevron" size={15} /></span></label>
          <label><span>{t.quantity}</span><span className="quantity-control"><button type="button" onClick={() => onQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity"><Icon name="minus" size={14} /></button><b>{quantity}</b><button type="button" onClick={() => onQuantity(Math.min(20, quantity + 1))} aria-label="Increase quantity"><Icon name="plus" size={14} /></button></span></label>
        </div>
        <div className="product-action">
          <div><small>{t.from}</small><strong>₹{product.prices[size]}</strong></div>
          <button className="button button-gold add-button" type="button" onClick={onAdd}><Icon name="bag" size={16} />{t.add}</button>
        </div>
      </div>
    </article>
  )
}

export default function App() {
  const [lang, setLang] = useState<Language>('te')
  const [sizes, setSizes] = useState<Record<string, PackSize>>({})
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [form, setForm] = useState<FormState>({ name: '', mobile: '', address: '', note: '' })
  const t = copy[lang]

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + item.quantity * item.price, 0)
  const cartDetails = useMemo(() => cart.map((item) => ({ ...item, product: products.find((product) => product.id === item.productId)! })), [cart])

  useEffect(() => {
    if (!cartOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && setCartOpen(false)
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [cartOpen])

  function addToCart(product: Product) {
    const size = sizes[product.id] ?? '1 L'
    const quantity = quantities[product.id] ?? 1
    const key = `${product.id}-${size}`
    setCart((current) => {
      const existing = current.find((item) => item.key === key)
      return existing
        ? current.map((item) => item.key === key ? { ...item, quantity: item.quantity + quantity } : item)
        : [...current, { key, productId: product.id, size, price: product.prices[size], quantity }]
    })
    setToast(t.added)
    window.setTimeout(() => setToast(''), 1800)
  }

  function changeCartQuantity(key: string, delta: number) {
    setCart((current) => current.map((item) => item.key === key ? { ...item, quantity: item.quantity + delta } : item).filter((item) => item.quantity > 0))
  }

  function sendOrder(event: FormEvent) {
    event.preventDefault()
    if (!cart.length) return
    if (!form.name.trim() || !form.mobile.trim() || !form.address.trim()) {
      window.alert(lang === 'te' ? 'దయచేసి పేరు, మొబైల్ మరియు చిరునామా నమోదు చేయండి.' : 'Please enter your name, mobile number and delivery address.')
      return
    }
    if (!/^[0-9+\s-]{10,15}$/.test(form.mobile.trim())) {
      window.alert(lang === 'te' ? 'సరైన మొబైల్ నంబర్ నమోదు చేయండి.' : 'Please enter a valid mobile number.')
      return
    }
    const lines = cartDetails.map((item) => `• ${item.product.name[lang]} | ${item.size} × ${item.quantity} = ₹${item.price * item.quantity}`).join('\n')
    const message = `New order — Vijayadurga Cold Press Oil\n\nCustomer: ${form.name}\nMobile: ${form.mobile}\nDelivery address: ${form.address}\n${form.note ? `Note: ${form.note}\n` : ''}\nItems:\n${lines}\n\nOrder total: ₹${total}\n${t.delivery}`
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }

  const navTargets = ['#home', '#products', '#process', '#quality', '#contact']

  return (
    <div className={`site ${lang === 'te' ? 'telugu' : ''}`}>
      <div className="announcement"><span><Icon name="sparkle" size={13} /> TRADITIONAL · PURE · FRESH</span><a href={`tel:+${WHATSAPP}`}><Icon name="phone" size={13} />{DISPLAY_PHONE}</a></div>
      <header className="navigation glass">
        <Brand />
        <nav className={menuOpen ? 'nav-links open' : 'nav-links'} aria-label="Primary navigation">
          {t.nav.map((label, index) => <a key={navTargets[index]} href={navTargets[index]} onClick={() => setMenuOpen(false)}>{label}</a>)}
        </nav>
        <div className="nav-actions">
          <button className="icon-button language-button" type="button" onClick={() => setLang(lang === 'te' ? 'en' : 'te')} aria-label="Switch language"><Icon name="language" size={17} /><span>{lang === 'te' ? 'EN' : 'తెలుగు'}</span></button>
          <button className="icon-button cart-button" type="button" onClick={() => setCartOpen(true)} aria-label={`${t.cart}, ${cartCount} items`}><Icon name="bag" size={18} /><span className="cart-count">{cartCount}</span></button>
          <button className="icon-button menu-button" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={t.menu}><Icon name={menuOpen ? 'close' : 'menu'} size={19} /></button>
        </div>
      </header>

      <main>
        <section className="hero section-shell" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><Icon name="leaf" size={15} />{t.eyebrow}</div>
            <h1>{t.heroTitle}</h1>
            <p>{t.heroDescription}</p>
            <div className="hero-actions">
              <a className="button button-gold" href="#products">{t.shop}<Icon name="arrow" size={17} /></a>
              <a className="button button-glass" href="#process">{t.process}</a>
            </div>
            <div className="hero-trust">
              {t.trust.map((item) => <span key={item}><Icon name="check" size={16} />{item}</span>)}
            </div>
          </div>
          <OilDripHero />
        </section>

        <div className="marquee" aria-hidden="true"><div>{Array.from({ length: 4 }, (_, index) => <span key={index}>WOOD PRESSED <i>◆</i> PURE &amp; FRESH <i>◆</i> VIJAYADURGA OILS <i>◆</i></span>)}</div></div>

        <section className="catalogue section-shell" id="products">
          <div className="section-heading">
            <div><div className="eyebrow">{t.collectionEyebrow}</div><h2>{t.collectionTitle}</h2><p>{t.collectionDescription}</p></div>
            <div className="collection-count"><strong>08</strong><span>OILS</span></div>
          </div>
          <div className="product-grid">
            {products.map((product) => <ProductCard key={product.id} product={product} lang={lang} size={sizes[product.id] ?? '1 L'} quantity={quantities[product.id] ?? 1} onSize={(size) => setSizes((current) => ({ ...current, [product.id]: size }))} onQuantity={(quantity) => setQuantities((current) => ({ ...current, [product.id]: quantity }))} onAdd={() => addToCart(product)} />)}
          </div>
        </section>

        <section className="story section-shell" id="process">
          <div className="story-image story-image--process">
            <BottleAnimation framed={false} />
            <div className="story-seal"><Icon name="leaf" size={22} /><span>ROOTED IN<br />TRADITION</span></div>
          </div>
          <div className="story-copy">
            <div className="eyebrow">{t.storyEyebrow}</div>
            <h2>{t.storyTitle}</h2>
            <p>{t.storyText}</p>
            <div className="process-steps">{t.steps.map(([number, title, description]) => <article key={number}><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}</div>
          </div>
        </section>

        <section className="quality section-shell" id="quality">
          <div className="quality-heading"><div className="eyebrow">{t.qualityEyebrow}</div><h2>{t.qualityTitle}</h2></div>
          <div className="quality-grid">
            {t.qualities.map(([title, description], index) => <article key={title}><span>0{index + 1}</span><Icon name={index === 0 ? 'drop' : index === 1 ? 'sparkle' : 'whatsapp'} size={25} /><h3>{title}</h3><p>{description}</p></article>)}
          </div>
          <div className="price-panel">
            <div><div className="eyebrow">OFFICIAL PRICING</div><h3>{t.prices}</h3><p>{t.priceNote}</p><a className="button button-glass" href="/images/official-price-list.jpg" target="_blank" rel="noreferrer">{t.prices}<Icon name="arrow" size={16} /></a></div>
            <a className="price-poster" href="/images/official-price-list.jpg" target="_blank" rel="noreferrer" aria-label={t.prices}><img src="/images/official-price-list.jpg" alt="Official Vijayadurga price list" loading="lazy" /></a>
          </div>
        </section>

        <section className="contact section-shell" id="contact">
          <div className="contact-copy">
            <div className="eyebrow">{t.contactEyebrow}</div>
            <h2>{t.contactTitle}</h2>
            <p>{t.contactText}</p>
            <div className="hero-actions">
              <a className="button button-gold" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} />{t.whatsapp}</a>
              <a className="button button-glass" href={`tel:+${WHATSAPP}`}><Icon name="phone" size={17} />{DISPLAY_PHONE}</a>
            </div>
          </div>
          <div className="visit-card">
            <div className="visit-card-heading"><span><Icon name="pin" size={21} /></span><div><small>{t.addressLabel}</small><h3>{t.visit}</h3></div></div>
            <div className="address-grid">
              <address lang="te"><small>తెలుగు</small>{BUSINESS_ADDRESS.te.map((line) => <span key={line}>{line}</span>)}</address>
              <address lang="en"><small>English</small>{BUSINESS_ADDRESS.en.map((line) => <span key={line}>{line}</span>)}</address>
            </div>
            <div className="visit-contact-row">
              <a href={`tel:+${WHATSAPP}`}><Icon name="phone" size={16} />{DISPLAY_PHONE}</a>
              <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={16} />WhatsApp</a>
            </div>
          </div>
          <div className="map-panel" aria-label={t.mapTitle}>
            <div className="map-grid" aria-hidden="true"><span className="map-pin"><Icon name="pin" size={27} /></span></div>
            <div className="map-panel-content">
              <div><small>GOOGLE MAPS</small><h3>{t.mapTitle}</h3><p>{t.mapPending}</p></div>
              <button className="button button-glass directions-disabled" type="button" disabled aria-disabled="true"><Icon name="pin" size={16} />{t.directions}</button>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer section-shell">
        <div><Brand /><p>{t.footer}</p></div>
        <div className="footer-links">{t.nav.slice(1).map((label, index) => <a key={label} href={navTargets[index + 1]}>{label}</a>)}</div>
        <div className="footer-contact">
          <address><span lang="te">{BUSINESS_ADDRESS.te.join(', ')}</span><span lang="en">{BUSINESS_ADDRESS.en.join(', ')}</span></address>
          <a href={`tel:+${WHATSAPP}`}>{DISPLAY_PHONE}</a>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">WhatsApp</a>
          <small>© {new Date().getFullYear()} Vijayadurga Cold Press Oil</small>
        </div>
      </footer>

      {toast && <div className="toast" role="status"><Icon name="check" size={17} />{toast}</div>}

      {cartOpen && <div className="drawer-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setCartOpen(false)}>
        <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
          <div className="drawer-header"><div><p>VIJAYADURGA</p><h2 id="cart-title">{t.cart}</h2></div><button className="icon-button" type="button" onClick={() => setCartOpen(false)} aria-label={t.close}><Icon name="close" size={21} /></button></div>
          {!cart.length ? <div className="empty-cart"><span><Icon name="bag" size={34} /></span><h3>{t.cartEmpty}</h3><button className="button button-gold" type="button" onClick={() => setCartOpen(false)}>{t.continue}</button></div> : <>
            <div className="cart-items">{cartDetails.map((item) => <article className="cart-item" key={item.key}><img src={item.product.image} alt="" /><div><h3>{item.product.name[lang]}</h3><p>{item.size} · ₹{item.price}</p><div className="cart-item-actions"><span className="quantity-control"><button type="button" onClick={() => changeCartQuantity(item.key, -1)} aria-label="Decrease quantity"><Icon name="minus" size={13} /></button><b>{item.quantity}</b><button type="button" onClick={() => changeCartQuantity(item.key, 1)} aria-label="Increase quantity"><Icon name="plus" size={13} /></button></span><button className="remove-button" type="button" onClick={() => setCart((current) => current.filter((entry) => entry.key !== item.key))}>{t.remove}</button></div></div><strong>₹{item.price * item.quantity}</strong></article>)}</div>
            <form className="checkout" onSubmit={sendOrder}>
              <h3>{t.checkout}</h3>
              <label><span>{t.name}</span><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} autoComplete="name" /></label>
              <label><span>{t.mobile}</span><input required value={form.mobile} onChange={(event) => setForm({ ...form, mobile: event.target.value })} inputMode="tel" autoComplete="tel" /></label>
              <label><span>{t.address}</span><textarea required rows={3} value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} autoComplete="street-address" /></label>
              <label><span>{t.note}</span><textarea rows={2} value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} /></label>
              <div className="cart-total"><span>{t.total}</span><strong>₹{total}</strong></div>
              <p className="delivery-note">{t.delivery}</p>
              <button className="button button-gold whatsapp-checkout" type="submit"><Icon name="whatsapp" size={18} />{t.send}<Icon name="arrow" size={16} /></button>
            </form>
          </>}
        </aside>
      </div>}
    </div>
  )
}
