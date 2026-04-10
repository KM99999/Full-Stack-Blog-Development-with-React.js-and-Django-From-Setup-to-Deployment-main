import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { BulletList } from "react-content-loader";
import BlogAPI from "../../API/BlogAPI";
import './Home.css';

export default function Home() {
  const [featuredBlog, setFeaturedBlog] = useState(null);
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // SCROLL TO TOP
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const capitalLetter = (word) => {
    if (!word || typeof word !== 'string') return "";
    return word.charAt(0).toUpperCase() + word.slice(1);
  };

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString("en", options);
  };

  const truncateText = (text, maxLength) => {
    if (!text) return "";
    const cleanText = text.replace(/<[^>]*>/g, '');
    return cleanText.length > maxLength ? `${cleanText.substring(0, maxLength)}...` : cleanText;
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch featured article
        const featuredRes = await BlogAPI.get(`/api/blog/featured`);
        if (featuredRes.data && featuredRes.data.length > 0) {
          setFeaturedBlog(featuredRes.data[0]);
        }

        // Fetch recent articles
        const recentRes = await BlogAPI.get(`/api/blog`);
        setRecentBlogs(recentRes.data.slice(0, 4)); // Get first 4 articles

        // Simulate loading for smooth animation
        setTimeout(() => {
          setLoading(false);
        }, 1000);
      } catch (err) {
        console.error('Error fetching data:', err);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const LoadingCard = ({ height = "200px" }) => (
    <div className="loading-card">
      <div className="loading-shimmer" style={{ height: '20px', marginBottom: '1rem' }}></div>
      <div className="loading-shimmer" style={{ height: '15px', width: '70%', marginBottom: '1rem' }}></div>
      <div className="loading-shimmer" style={{ height, marginBottom: '1rem' }}></div>
      <div className="loading-shimmer" style={{ height: '15px', width: '50%' }}></div>
    </div>
  );

  return (
    <>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="floating-elements">
          <div className="floating-circle animate-float"></div>
          <div className="floating-circle animate-float"></div>
          <div className="floating-circle animate-float"></div>
        </div>
        
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title animate-fade-in-down">
              Welcome to Our Blog
            </h1>
            <p className="hero-subtitle animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              Discover amazing stories, insights, and knowledge that inspire and educate. 
              Join our community of readers and writers sharing extraordinary content.
            </p>
            <Link 
              to="/articles" 
              className="hero-cta animate-scale-in" 
              style={{ animationDelay: '0.4s' }}
            >
              <span>Explore Articles</span>
              <i className="fas fa-arrow-right"></i>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="main-section">
        <div className="container">
          {/* Featured Article Section */}
          <section className="featured-container">
            <div className="section-header animate-fade-in-up">
              <h2 className="section-title">Featured Article</h2>
              <p className="section-subtitle">
                Don't miss our hand-picked featured content that's making waves in our community
              </p>
            </div>

            {loading ? (
              <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                <LoadingCard height="400px" />
              </div>
            ) : featuredBlog ? (
              <div className="featured-card animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                <div className="row g-0">
                  <div className="col-md-6">
                    <div className="featured-image">
                      <img 
                        src={featuredBlog.image || "https://via.placeholder.com/600x400"} 
                        alt={featuredBlog.title}
                        loading="lazy"
                      />
                      <div className="featured-overlay">
                        <div className="featured-badge animate-pulse">
                          <i className="fas fa-star me-1"></i>
                          Featured
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="featured-content">
                      <div className="featured-meta">
                        <span>
                          <i className="fas fa-calendar-alt me-1"></i>
                          {formatDate(featuredBlog.publish)}
                        </span>
                        <span>
                          <i className="fas fa-clock me-1"></i>
                          {featuredBlog.readTime || 5} min read
                        </span>
                        <span>
                          <i className="fas fa-tag me-1"></i>
                          {capitalLetter(featuredBlog.category)}
                        </span>
                      </div>
                      
                      <h3 className="featured-title">
                        {capitalLetter(featuredBlog.title)}
                      </h3>
                      
                      <p className="featured-excerpt">
                        {truncateText(featuredBlog.body, 200)}
                      </p>
                      
                      <Link
                        to={`/articles/${featuredBlog.slug}`}
                        onClick={scrollToTop}
                        className="featured-cta"
                      >
                        <span>Read Full Article</span>
                        <i className="fas fa-arrow-right"></i>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="featured-card animate-fade-in-up text-center py-5" style={{ animationDelay: '0.2s' }}>
                <div className="featured-content">
                  <i className="fas fa-star fs-1 text-muted mb-3 animate-float"></i>
                  <h3 className="featured-title">Stay Tuned!</h3>
                  <p className="featured-excerpt">
                    We're working on bringing you amazing featured content. Check back soon!
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Recent Articles Section */}
          <section className="recent-container">
            <div className="section-header animate-fade-in-up">
              <h2 className="section-title">Recent Articles</h2>
              <p className="section-subtitle">
                Stay up to date with our latest insights, stories, and expert perspectives
              </p>
            </div>

            <div className="articles-grid">
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <div 
                    key={index} 
                    className="animate-fade-in-up" 
                    style={{ animationDelay: `${0.1 * index}s` }}
                  >
                    <LoadingCard />
                  </div>
                ))
              ) : recentBlogs.length > 0 ? (
                recentBlogs.map((blog, index) => (
                  <article 
                    key={blog.id || index} 
                    className="article-card animate-fade-in-up"
                    style={{ animationDelay: `${0.1 * index}s` }}
                  >
                    <div className="article-image">
                      <img 
                        src={blog.image || "https://via.placeholder.com/400x250"} 
                        alt={blog.title}
                        loading="lazy"
                      />
                    </div>
                    
                    <div className="article-content">
                      <span className="article-category">
                        {capitalLetter(blog.category)}
                      </span>
                      
                      <Link
                        to={`/articles/${blog.slug}`}
                        onClick={scrollToTop}
                        className="article-title"
                      >
                        {capitalLetter(blog.title)}
                      </Link>
                      
                      <p className="article-excerpt">
                        {truncateText(blog.body, 120)}
                      </p>
                      
                      <div className="article-meta">
                        <span>
                          <i className="fas fa-calendar-alt me-1"></i>
                          {formatDate(blog.publish)}
                        </span>
                        <Link
                          to={`/articles/${blog.slug}`}
                          onClick={scrollToTop}
                          className="read-more"
                        >
                          <span>Read More</span>
                          <i className="fas fa-arrow-right"></i>
                        </Link>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="col-12">
                  <div className="text-center py-5 animate-fade-in-up">
                    <i className="fas fa-newspaper fs-1 text-muted mb-3 animate-float"></i>
                    <h3 className="text-muted mb-3">No Articles Yet</h3>
                    <p className="text-muted">
                      We're working on creating amazing content for you. Stay tuned!
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* View All Articles Button */}
            {recentBlogs.length > 0 && (
              <div className="text-center mt-5 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
                <Link to="/articles" className="btn btn-primary btn-lg rounded-pill px-4">
                  <i className="fas fa-list me-2"></i>
                  View All Articles
                </Link>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Call to Action Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title animate-fade-in-up">
              Ready to Dive Deeper?
            </h2>
            <p className="cta-subtitle animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              Join our community of readers and discover more amazing content that inspires, 
              educates, and entertains. Your next favorite read is just a click away.
            </p>
            <Link 
              to="/articles" 
              className="cta-button animate-scale-in" 
              style={{ animationDelay: '0.4s' }}
            >
              <i className="fas fa-rocket me-2"></i>
              <span>Explore All Articles</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
