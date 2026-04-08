import { Link } from "react-router-dom";
import registry from "../registry";

export default function HomePage() {
  return (
    <div className="home-page">
      <header className="home-header">
        <h1 className="home-title">mini-apps</h1>
        <p>A collection of interactive tools and experiments</p>
      </header>
      <div className="card-grid">
        {registry.map((app) => (
          <Link key={app.id} to={`/${app.id}`} className="app-card">
            <span className="app-card-icon">{app.icon}</span>
            <h2>{app.name}</h2>
            <p>{app.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
