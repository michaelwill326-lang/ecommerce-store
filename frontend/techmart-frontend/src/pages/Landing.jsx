import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import {
  ArrowRight,
  ShieldCheck,
  Smartphone,
  Laptop,
  Headphones,
  Search,
  Wallet,
  Store,
  CheckCircle2,
} from "lucide-react";
import heroImage from "../assets/hero.png";
import "./Landing.css";

const shortcuts = [
  {
    icon: Store,
    title: "Marketplace",
    description: "Discover phones, laptops and electronics from sellers across Nigeria.",
    link: "/marketplace",
    action: "Explore marketplace",
  },
  {
    icon: Wallet,
    title: "TechMart Pay",
    description: "Access your TechMart wallet and payment services.",
    link: "/pay",
    action: "Explore TechMart Pay",
  },
  {
    icon: Search,
    title: "Phone Checker",
    description: "Check supported phone photos and IMEI details before buying.",
    link: "/phone-checker",
    action: "Check a device",
  },
  {
    icon: ShieldCheck,
    title: "Buyer Protection",
    description: "Learn about purchase protection, escrow and dispute support.",
    link: "/buyer-protection",
    action: "Learn about protection",
  },
];

const categories = [
  { icon: Smartphone, title: "Phones & Tablets", description: "Smartphones, tablets and more." },
  { icon: Laptop, title: "Laptops & Computers", description: "Devices for work, study and play." },
  { icon: Headphones, title: "Audio & Accessories", description: "Headphones and everyday essentials." },
];

export default function Landing() {
  const navigate = useNavigate();

  useEffect(() => {
    if (sessionStorage.getItem("token")) {
      navigate("/home", { replace: true });
    }
  }, [navigate]);

  return (
    <main className="tm-landing">
      <section className="tm-landing-hero">
        <div className="tm-landing-hero-inner">
          <div className="tm-landing-hero-copy">
            <span className="tm-landing-eyebrow">✦ MADE FOR NIGERIA</span>

            <h1>
              Find the tech
              <br />
              you love.
              <span>Shop with confidence.</span>
            </h1>

            <p>
              Discover phones, laptops and everyday electronics from
              marketplace sellers across Nigeria. Your next device starts here.
            </p>

            <div className="tm-landing-actions">
              <Link to="/marketplace" className="tm-landing-button tm-landing-button-dark">
                Explore Marketplace <ArrowRight size={18} />
              </Link>
              <Link to="/signup" className="tm-landing-button tm-landing-button-light">
                Create an account
              </Link>
            </div>

            <div className="tm-landing-trust-note">
              <CheckCircle2 size={17} />
              Shopping, payments and device-checking tools in one place.
            </div>
          </div>

          <div className="tm-landing-hero-visual">
            <img src={heroImage} alt="Technology and devices available on TechMart" />
            <div className="tm-landing-image-note">
              <span className="tm-landing-image-note-icon">
                <ShieldCheck size={21} />
              </span>
              <span>
                <strong>Shop more confidently</strong>
                <small>Explore TechMart buyer protection</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="tm-landing-shortcuts">
        <div className="tm-landing-container">
          <div className="tm-landing-section-heading">
            <span className="tm-landing-label">THE TECHMART EXPERIENCE</span>
            <h2>Everything you need, connected.</h2>
            <p>More than a marketplace. Tools and services to support your tech journey.</p>
          </div>

          <div className="tm-landing-shortcut-grid">
            {shortcuts.map(({ icon: Icon, title, description, link, action }) => (
              <Link to={link} className="tm-landing-shortcut" key={title}>
                <span className="tm-landing-shortcut-icon">
                  <Icon size={25} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="tm-landing-card-link">
                  {action} <ArrowRight size={16} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="tm-landing-protection">
        <div className="tm-landing-container tm-landing-protection-inner">
          <div className="tm-landing-protection-icon">
            <ShieldCheck size={38} />
          </div>
          <div className="tm-landing-protection-copy">
            <span className="tm-landing-label">BUY WITH MORE CONFIDENCE</span>
            <h2>Know how your purchase is protected.</h2>
            <p>
              TechMart provides buyer-protection features, including escrow
              support for eligible orders and a dispute process when problems
              arise. Explore the protection details before placing an order.
            </p>
            <Link to="/buyer-protection" className="tm-landing-text-link">
              Understand buyer protection <ArrowRight size={17} />
            </Link>
          </div>
          <div className="tm-landing-protection-points">
            <div><CheckCircle2 size={18} /> Purchase protection information</div>
            <div><CheckCircle2 size={18} /> Order and escrow visibility</div>
            <div><CheckCircle2 size={18} /> Dispute support</div>
          </div>
        </div>
      </section>

      <section className="tm-landing-categories">
        <div className="tm-landing-container">
          <div className="tm-landing-section-heading">
            <span className="tm-landing-label">EXPLORE THE MARKETPLACE</span>
            <h2>Technology for everyday life.</h2>
            <p>Find devices and accessories for the things that matter to you.</p>
          </div>

          <div className="tm-landing-category-grid">
            {categories.map(({ icon: Icon, title, description }) => (
              <Link to="/marketplace" className="tm-landing-category" key={title}>
                <span className="tm-landing-category-icon"><Icon size={30} /></span>
                <span>
                  <strong>{title}</strong>
                  <small>{description}</small>
                </span>
                <ArrowRight size={19} />
              </Link>
            ))}
          </div>

          <div className="tm-landing-marketplace-cta">
            <span>Ready to find your next device?</span>
            <Link to="/marketplace" className="tm-landing-button tm-landing-button-dark">
              Shop the marketplace <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section className="tm-landing-seller">
        <div className="tm-landing-container tm-landing-seller-inner">
          <div>
            <span className="tm-landing-label">FOR BUSINESSES AND SELLERS</span>
            <h2>Bring your store to TechMart.</h2>
            <p>
              Reach customers looking for electronics and manage your selling
              journey through TechMart's seller services.
            </p>
          </div>
          <Link to="/seller/apply" className="tm-landing-button tm-landing-button-yellow">
            Become a seller <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
