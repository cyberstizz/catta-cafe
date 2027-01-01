import { CAFE } from '../data/cafe.js'

export default function Reviews() {
  const { score, count, quote, by } = CAFE.reviews
  return (
    <section className="reviews" aria-label="Reviews">
      <div className="wrap reviews-row">
        <div>
          <div className="score">{score}</div>
          <div className="score-count">{count}</div>
        </div>
        <figure>
          <blockquote>“{quote}”</blockquote>
          <figcaption>{by}</figcaption>
        </figure>
      </div>
    </section>
  )
}
