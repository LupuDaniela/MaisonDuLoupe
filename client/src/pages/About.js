import React from 'react';
import '../styles/About.css';

const About = () => {
  return (
    <div className="about-page">
      <div className="about-hero">
        <h1>About Maison Du Loupe</h1>
        <p>A Legacy of Culinary Excellence</p>
      </div>

      <div className="about-content">
        <section className="about-section">
          <div className="section-text">
            <h2>Our Story</h2>
            <p>
              Founded in 2015, Maison Du Loupe has been at the forefront of fine
              dining in Brasov, Romania. Our passion for exquisite cuisine and
              exceptional service has made us a beloved destination for food
              enthusiasts and connoisseurs alike.
            </p>
            <p>
              We believe that dining is not just about food—it's about creating
              memorable experiences that engage all the senses. Every dish we
              serve is a testament to our commitment to quality, creativity, and
              culinary artistry.
            </p>
          </div>
          <div className="section-image">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600"
              alt="Restaurant Interior"
            />
          </div>
        </section>

        <section className="about-section reverse">
          <div className="section-image">
            <img
              src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=600"
              alt="Chef"
            />
          </div>
          <div className="section-text">
            <h2>Our Philosophy</h2>
            <p>
              At Maison Du Loupe, we source only the finest ingredients from
              local farmers and trusted suppliers. Our chefs combine traditional
              techniques with innovative approaches to create dishes that are
              both timeless and contemporary.
            </p>
            <p>
              We are committed to sustainability and supporting our local
              community. Every ingredient is carefully selected to ensure the
              highest quality while minimizing our environmental impact.
            </p>
          </div>
        </section>

        <section className="values-section">
          <h2>Our Values</h2>
          <div className="values-grid">
            <div className="value-card">
              <h3>🌟 Excellence</h3>
              <p>
                We strive for perfection in every dish, every service, every
                experience.
              </p>
            </div>
            <div className="value-card">
              <h3>🤝 Integrity</h3>
              <p>
                Honesty and transparency guide our relationships with customers
                and suppliers.
              </p>
            </div>
            
            <div className="value-card">
              <h3>💡 Innovation</h3>
              <p>
                We constantly evolve our menu and techniques to deliver fresh,
                exciting experiences.
              </p>
            </div>
          </div>
        </section>

        <section className="team-section">
          <h2>Meet Our Team</h2>
          <div className="team-grid">
            <div className="team-member">
            <img
                src="\images\chef.jpg"
                alt="Chef Gordon Zola"
            />
              <h3>Chef Daniel Popa</h3>
              <p className="role">Executive Chef</p>
              <p>
                With over 20 years of experience in fine dining, Chef Daniel brings
                his passion for culinary excellence with a creative twist.
              </p>
          </div>

          <div className="team-member">
            <img
                src="/images/sommelier.png"
                alt="Master Sommelier"
            />
            <h3>Gabriel Ionescu</h3>
            <p className="role">Head Sommelier</p>
            <p>
              Gabriel's extensive knowledge of wines ensures the perfect pairing for
              every dish on our menu.
            </p>
         </div>

        <div className="team-member">
          <img
              src="/images/generalM.jpg"
              alt="Business Manager"
          />
          <h3>Denis Dumitrescu</h3>
          <p className="role">General Manager</p>
          <p>
            Denis ensures that every guest receives impeccable service and has an
            unforgettable dining experience.
          </p>
        </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;