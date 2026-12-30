import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './App.css'


const colours = [
  '#2449E8', '#E94B43', '#F5D66B',
  '#B9A5E8', '#A9C68B', '#F0A77B',
  '#E94B43', '#B9A5E8', '#2449E8',
  '#A9C68B', '#F5D66B', '#E6A4B5',
  '#2449E8', '#E6A4B5', '#A9C68B',
  '#F5D66B', '#E94B43', '#B9A5E8'
]

const categories = [
  'Personal growth',
  'Love and relationships',
  'Family and friendships',
  'Career and education',
  'Health and happiness',
  'Creativity and art',
  'Travel and adventure',
  'World and community',
  'Something else'
]

function App() {
 
  const [hope, setHope] = useState('')
  const [category, setCategory] = useState('Personal growth')
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [approvedHopes, setApprovedHopes] = useState([])
  const [selectedHope, setSelectedHope] = useState(null)
  const [activeCategory, setActiveCategory] = useState('All')
  const [wallTilt, setWallTilt] = useState({ x: 0, y: 0 })
  const filteredHopes =
  activeCategory === 'All'
    ? approvedHopes
    : approvedHopes.filter(
        (hope) => hope.category === activeCategory
      )

useEffect(() => {
  async function fetchHopes() {
    const { data, error } = await supabase
      .from('hopes')
      .select('id, message, category')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error loading hopes:', error)
      return
    }

    setApprovedHopes(data || [])
  }

  fetchHopes()
}, [])
 
  async function handleSubmit(event) {
    event.preventDefault()

    if (hope.trim().length < 5 || hope.trim().length > 180) {
      setFeedback('Your hope must be between 5 and 180 characters.')
      return
    }

    setLoading(true)
    setFeedback('')

    const { error } = await supabase
      .from('hopes')
      .insert({
        message: hope.trim(),
        category: category,
        status: 'pending'
      })

    setLoading(false)

    if (error) {
      console.error(error)
      setFeedback('Something went wrong. Please try again.')
      return
    }

    setHope('')
    setFeedback('Your hope has been received! Thank you for being part of this.')
  }

  return (
    <main>
      



      <section className="hero">
        <p className="eyebrow">A COMMUNITY ART PROJECT · 2027</p>

        <h1>
          What do you<br />
          <span>hope for?</span>
        </h1>

        <p className="intro">
          One little hope can become part of something bigger.
          Leave yours anonymously and become part of a million
          little possibilities.
        </p>

        <a href="#contribute" className="primary-button">
          LEAVE YOUR HOPE <span>↗</span>
        </a>
        <button
  className="share-button"
  onClick={async () => {
    const shareData = {
      title: 'A Million Little Hopes',
      text: 'Add your little hope to our growing community artwork!',
      url: window.location.href
    }

    if (navigator.share) {
      await navigator.share(shareData)
    } else {
      await navigator.clipboard.writeText(shareData.url)
      alert('Website link copied!')
    }
  }}
>
  SHARE THIS PROJECT ↗
</button>

        <p className="anonymous-note">
          NO NAMES. NO ACCOUNTS. JUST HOPES.
        </p>
      </section>

      <section className="mosaic-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A COLLECTIVE ARTWORK</p>
            <h2>Little hopes, together.</h2>
          </div>
          <p className="tile-count">THE WALL IS GROWING ↘</p>
        </div>
       <p className="hope-count">
  {approvedHopes.length.toLocaleString()} LITTLE HOPES AND COUNTING 🍀
</p>   
       <div className="category-filters">
  {[
    'All',
    'Personal growth',
    'Love and relationships',
    'Family and friendships',
    'Career and education',
    'Health and happiness',
    'Creativity and art',
    'Travel and adventure',
    'World and community',
    'Something else'
  ].map((category) => (
    <button
      key={category}
      className={activeCategory === category ? 'filter-button active' : 'filter-button'}
      onClick={() => setActiveCategory(category)}
    >
      {category}
    </button>
  ))}
</div>
      <div
  className="mosaic-stage"
  onPointerMove={(event) => {
    const rect = event.currentTarget.getBoundingClientRect()

    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5

    setWallTilt({ x, y })
  }}
  onPointerLeave={() => setWallTilt({ x: 0, y: 0 })}
>
  <div
    className="mosaic"
    style={{
      '--wall-rotate-x': `${-wallTilt.y * 3}deg`,
      '--wall-rotate-y': `${wallTilt.x * 4}deg`
    }}
  >
    {filteredHopes.length > 0 ? (
      filteredHopes.map((item, index) => {
        const column = index % 7
        const distanceFromCentre = Math.abs(column - 3)
        const wallDepth = -(distanceFromCentre ** 2) * 8
        const wallAngle = (3 - column) * 5
        const tilt = ((index * 17) % 9) - 4

        return (
          <div
            key={item.id}
            className="mosaic-tile"
            onClick={() => setSelectedHope(item)}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                setSelectedHope(item)
              }
            }}
            style={{
              backgroundColor: colours[index % colours.length],
              '--wall-depth': `${wallDepth}px`,
              '--wall-angle': `${wallAngle}deg`,
              '--paper-tilt': `${tilt}deg`,
              zIndex: 10 - distanceFromCentre
            }}
          >
            <span>{item.message}</span>
            
          </div>
        )
      })
    ) : (
      <p>Our wall is waiting for its first little hope.</p>
    )}
  </div>
</div>

        <p className="mosaic-caption">
          Every colour represents a possibility.
          Every tile will hold a real person's hope.
        </p>
      </section>

      <section className="contribute" id="contribute">
        <p className="eyebrow">YOUR TURN</p>
        <h2>Leave a little hope.</h2>
        <p>Your words don't have to be big to matter.</p>

        <form className="hope-form" onSubmit={handleSubmit}>
          <label htmlFor="hope-message">
            What's one thing you hope for in 2027?
          </label>

          <textarea
            id="hope-message"
            value={hope}
            onChange={(event) => setHope(event.target.value)}
            placeholder="I hope..."
            minLength={5}
            maxLength={180}
            required
          />

          <div className="character-count">
            {hope.length} / 180 characters
          </div>

          <label htmlFor="hope-category">
            Choose a category
          </label>

          <select
            id="hope-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="primary-button submit-button"
            disabled={loading}
          >
            {loading ? 'SENDING...' : 'SUBMIT MY HOPE ↗'}
          </button>

          {feedback && (
            <p className="form-feedback" role="status">
              {feedback}
            </p>
          )}

          <p className="privacy-note">
            Completely anonymous. No account required.
          </p>
        </form>
      </section>

      <footer id="about">
        <p>A MILLION LITTLE HOPES © 2027</p>
        <p>MADE OF LITTLE POSSIBILITIES.</p>
      </footer>
      {selectedHope && (
  <div
    className="hope-modal-overlay"
    onClick={() => setSelectedHope(null)}
  >
    <div
      className="hope-modal"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        className="modal-close"
        onClick={() => setSelectedHope(null)}
        aria-label="Close popup"
      >
        ×
      </button>

      <p className="eyebrow">A LITTLE HOPE FOR 2027</p>

      <div className="modal-star">✳</div>

      <h2>{selectedHope.message}</h2>

      <p className="modal-category">
        {selectedHope.category}
      </p>

      <p className="modal-footer">
        ONE LITTLE HOPE. PART OF SOMETHING BIGGER.
      </p>
    </div>
  </div>
)}
    </main>
  )
}

export default App