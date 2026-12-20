import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from './api'

const categories = [
  ['Rights', 'Women’s Rights'],
  ['Scheme', 'Government Schemes'],
  ['Helpline', 'Helplines'],
  ['Organization', 'Support Organizations']
]

function Header() {
  const token = localStorage.getItem('adminToken')
  return <header className="header"><Link className="brand" to="/">Her Support</Link>
    <nav><NavLink to="/">Home</NavLink><NavLink to="/resources">Resources</NavLink>
      {token ? <NavLink to="/admin">Admin</NavLink> : <NavLink to="/admin/login">Admin Login</NavLink>}
    </nav></header>
}

function Home() {
  const pictures = {
    Rights: '/images/rights.svg',
    Scheme: '/images/schemes.svg',
    Helpline: '/images/helplines.svg',
    Organization: '/images/organizations.svg'
  }
  const descriptions = {
    Rights: 'Learn about equality, safety and legal protections.',
    Scheme: 'Explore public programmes and useful benefits.',
    Helpline: 'Find official contact information when support is needed.',
    Organization: 'Discover groups and services offering guidance.'
  }
  return <main className="hero">
    <section className="hero-panel">
      <div className="hero-copy">
        <p className="eyebrow"><span className="eyebrow-dot"></span> INFORMATION • AWARENESS • SUPPORT</p>
        <h1>Your voice.<br/><span>Your rights. Your future.</span></h1>
        <p className="lead">A simple place to discover trusted information, helpful services and support resources for women.</p>
        <div className="hero-actions"><Link className="primary" to="/resources">Explore resources <span>↗</span></Link>
          <span className="hero-note">Knowledge creates confidence.</span></div>
      </div>
      <div className="hero-art-wrap"><img className="hero-art" src="/images/hero-support.svg" alt="Illustration of women supporting one another" /></div>
      <div className="hero-sticker">Learn <span>✦</span> Connect <span>✦</span> Grow</div>
    </section>
    <section className="discover">
      <div className="section-heading"><div><p className="eyebrow">EXPLORE THE PORTAL</p><h2>Find the right information</h2></div>
        <p>Four helpful resource areas, all in one place.</p></div>
      <div className="category-grid">{categories.map(([key, label]) =>
        <Link className={`category-card category-${key.toLowerCase()}`} key={key} to={`/resources?category=${key}`}>
          <div className="category-top"><img src={pictures[key]} alt="" /><span className="card-arrow">↗</span></div>
          <span className="category-title">{label}</span><p>{descriptions[key]}</p><b>Explore resources <span>→</span></b>
        </Link>)}</div>
    </section>
    <section className="kindness-strip"><span className="kindness-icon">✿</span><p><b>Information should be easy to find.</b><br/>Browse at your own pace and verify important details with official sources.</p></section>
    <p className="notice">If someone is in immediate danger, contact local emergency services. Always confirm contact details on official websites.</p>
  </main>
}

function Resources() {
  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState(new URLSearchParams(location.search).get('category') || '')
  const [error, setError] = useState('')
  useEffect(() => {
    const query = new URLSearchParams()
    if (search.trim()) query.set('search', search.trim())
    if (category) query.set('category', category)
    apiRequest(`/resources?${query}`).then(data => { setItems(data); setError('') })
      .catch(err => setError(err.message))
  }, [search, category])
  return <main className="page"><h1>Support resources</h1><p className="muted">Search and filter the available information.</p>
    <div className="filters"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title..." />
      <select value={category} onChange={e => setCategory(e.target.value)}><option value="">All categories</option>
        {categories.map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select></div>
    {error && <p className="error">{error}. Check that the backend is running.</p>}
    <div className="resource-grid">{items.map(item => <article className="resource-card" key={item._id}>
      <small>{categories.find(c => c[0] === item.category)?.[1] || item.category}</small>
      <h2>{item.title}</h2><p>{item.description}</p><Link to={`/resources/${item._id}`}>View details →</Link>
    </article>)}</div>
    {!error && items.length === 0 && <p>No resources found. Try another search.</p>}
  </main>
}

function ResourceDetail() {
  const { id } = useParams()
  const [item, setItem] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { apiRequest(`/resources/${id}`).then(setItem).catch(e => setError(e.message)) }, [id])
  if (error) return <main className="page"><p className="error">{error}</p></main>
  if (!item) return <main className="page">Loading resource...</main>
  return <main className="page detail"><Link to="/resources">← Back to resources</Link>
    <small>{categories.find(c => c[0] === item.category)?.[1] || item.category}</small><h1>{item.title}</h1>
    <p>{item.description}</p>{item.contactNumber && <p><b>Contact:</b> {item.contactNumber}</p>}
    {item.website && <p><b>Website:</b> <a href={item.website} target="_blank" rel="noreferrer">{item.website}</a></p>}
    <p className="muted">Added: {new Date(item.dateAdded).toLocaleDateString()}</p>
  </main>
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  async function submit(e) {
    e.preventDefault()
    try {
      const data = await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
      localStorage.setItem('adminToken', data.token)
      navigate('/admin')
    } catch (err) { setError(err.message) }
  }
  return <main className="page narrow"><h1>Admin login</h1><form onSubmit={submit} className="form">
    <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
    <label>Password<input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
    {error && <p className="error">{error}</p>}<button className="primary">Log in</button>
  </form></main>
}

const blank = { title:'', category:'Rights', description:'', contactNumber:'', website:'' }
function Admin() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(blank)
  const [editing, setEditing] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  async function load() {
    try { setItems(await apiRequest('/resources')); setError('') }
    catch (e) { setError(e.message); if (e.message.toLowerCase().includes('token') || e.message.toLowerCase().includes('author')) logout() }
  }
  useEffect(() => { load() }, [])
  function logout() { localStorage.removeItem('adminToken'); navigate('/admin/login') }
  async function save(e) {
    e.preventDefault()
    try {
      await apiRequest(editing ? `/resources/${editing}` : '/resources', {
        method: editing ? 'PUT' : 'POST', body: JSON.stringify(form)
      })
      setForm(blank); setEditing(''); await load()
    } catch (e) { setError(e.message) }
  }
  function edit(item) {
    setEditing(item._id)
    setForm({ title:item.title, category:item.category, description:item.description, contactNumber:item.contactNumber || '', website:item.website || '' })
    window.scrollTo({ top:0, behavior:'smooth' })
  }
  async function remove(id) {
    if (!window.confirm('Delete this resource?')) return
    try { await apiRequest(`/resources/${id}`, { method:'DELETE' }); await load() }
    catch (e) { setError(e.message) }
  }
  return <main className="page"><div className="page-heading"><div><h1>Admin dashboard</h1><p className="muted">Manage portal resources.</p></div><button className="secondary" onClick={logout}>Log out</button></div>
    {error && <p className="error">{error}</p>}
    <form className="form panel" onSubmit={save}><h2>{editing ? 'Edit resource' : 'Add a resource'}</h2>
      <label>Title<input required value={form.title} onChange={e => setForm({...form,title:e.target.value})}/></label>
      <label>Category<select value={form.category} onChange={e => setForm({...form,category:e.target.value})}>{categories.map(([k,l])=><option value={k} key={k}>{l}</option>)}</select></label>
      <label>Description (at least 20 characters)<textarea required minLength="20" value={form.description} onChange={e => setForm({...form,description:e.target.value})}/></label>
      <label>Contact number (optional)<input value={form.contactNumber} onChange={e => setForm({...form,contactNumber:e.target.value})}/></label>
      <label>Website URL (optional)<input type="url" placeholder="https://example.gov.in" value={form.website} onChange={e => setForm({...form,website:e.target.value})}/></label>
      <div className="actions"><button className="primary">{editing ? 'Update resource' : 'Add resource'}</button>
        {editing && <button type="button" className="secondary" onClick={()=>{setEditing('');setForm(blank)}}>Cancel edit</button>}</div>
    </form>
    <h2>Existing resources ({items.length})</h2><div className="table-wrap"><table><thead><tr><th>Title</th><th>Category</th><th>Actions</th></tr></thead>
      <tbody>{items.map(item=><tr key={item._id}><td>{item.title}</td><td>{item.category}</td><td><button className="small" onClick={()=>edit(item)}>Edit</button> <button className="small danger" onClick={()=>remove(item._id)}>Delete</button></td></tr>)}</tbody></table></div>
  </main>
}

export default function App() {
  return <><Header/><Routes><Route path="/" element={<Home/>}/><Route path="/resources" element={<Resources/>}/>
    <Route path="/resources/:id" element={<ResourceDetail/>}/><Route path="/admin/login" element={<Login/>}/>
    <Route path="/admin" element={localStorage.getItem('adminToken') ? <Admin/> : <Login/>}/></Routes>
    <footer>Women Support & Awareness Portal · Verify information with official sources.</footer></>
}
