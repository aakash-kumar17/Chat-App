import './Features.css'

export default function Features() {
  const features = [
    {
      icon: "⚡",
      title: "Real-Time Messaging",
      description:
        "Chat messages delivered instantly with Socket.io. See who's typing and receive messages as they're sent.",
    },
    {
      icon: "👥",
      title: "Online Status",
      description:
        "Know when your contacts are online or offline. Real-time presence indicators keep you connected.",
    },
    {
      icon: "🔒",
      title: "Secure Authentication",
      description:
        "JWT-based authentication ensures your account is protected. Your conversations stay private and secure.",
    },
  ];

  return (
    <section className="features">
      <div className="features-container">
        {/* Section Header */}
        <div className="features-header">
          <h2 className="features-title">
            Powerful Features
          </h2>
          <p className="features-subtitle">
            Everything you need for seamless real-time communication
          </p>
        </div>

        {/* Feature Cards */}
        <div className="features-grid">
          {features.map((feature, index) => (
            <div
              key={index}
              className="feature-card"
            >
              <span className="feature-icon">{feature.icon}</span>
              <h3 className="feature-card-title">
                {feature.title}
              </h3>
              <p className="feature-card-description">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
