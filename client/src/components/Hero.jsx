import { Link } from 'react-router-dom'
import './Hero.css'

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-container">
        {/* Main Headline */}
        <h1 className="hero-headline">
          Real-Time Chat.
          <br />
          <span className="highlight">Simple. Secure. Fast.</span>
        </h1>

        {/* Subtext */}
        <p className="hero-subtext">
          Connect instantly with others using Socket.io-powered real-time
          messaging. Experience seamless communication with enterprise-grade
          security and lightning-fast delivery.
        </p>

        {/* CTA Buttons */}
        <div className="hero-buttons">
          <Link to="/register" className="hero-button primary">
            Get Started
          </Link>
          <Link to="/login" className="hero-button secondary">
            Login
          </Link>
        </div>
      </div>
    </section>
  );
}
