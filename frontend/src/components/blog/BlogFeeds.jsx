import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BulletList } from "react-content-loader";
import BlogAPI from "../../API/BlogAPI";
import './BlogFeeds.css'; // We'll create this for custom animations

export default function BlogFeeds() {
  // SCROLL TO TOP
  const scrollToTop = () => {
    window.scrollTo(0, 0);
  };

  const MyBulletListLoader = () => <BulletList />;

  const [blogs, setBlogs] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const searchText = (event) => {
    setFilter(event.target.value);
  };

  const dataSearch = blogs.filter((blogPost) => {
    return Object.keys(blogPost).some((key) => {
      const value = blogPost[key];
      // Only search through string values
      if (typeof value === 'string') {
        return value.toLowerCase().includes(filter.toLowerCase());
      }
      return false;
    });
  });

  const capitalLetter = (word) => {
    if (!word || typeof word !== 'string') return "";
    return `${word.charAt(0).toUpperCase()}${word.slice(1)}`;
  };

  useEffect(() => {
    // Loader with more realistic timing
    setLoading(true);
    
    const fetchBlogs = async () => {
      try {
        const res = await BlogAPI.get(`/api/blog`);
        setBlogs(res.data);
        // Simulate network delay for better UX
        setTimeout(() => {
          setLoading(false);
        }, 1000);
      } catch (err) {
        console.error('Error fetching blogs:', err);
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const getBlogs = () => {
    return dataSearch.map((blogPost, i) => (
      <React.Fragment key={i}>
        <article 
          className="blog-card animate-fade-in-up" 
          style={{ animationDelay: `${i * 0.1}s` }}
        >
          <div className="card h-100 border-0 shadow-hover transition-all">
            {loading ? (
              <div className="p-4">
                <MyBulletListLoader />
              </div>
            ) : (
              <>
                {blogPost.image && (
                  <div className="card-img-top-wrapper overflow-hidden">
                    <img 
                      src={blogPost.image} 
                      alt={blogPost.title}
                      className="card-img-top blog-image transition-transform"
                      style={{ height: '250px', objectFit: 'cover' }}
                    />
                    <div className="image-overlay">
                      <div className="category-badge">
                        {capitalLetter(blogPost.category)}
                      </div>
                    </div>
                  </div>
                )}
                <div className="card-body p-4 d-flex flex-column">
                  <div className="blog-meta mb-3">
                    <span className="text-muted small me-3">
                      <i className="fas fa-calendar-alt me-1"></i>
                      {new Date(blogPost.publish).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                    <span className="text-muted small me-3">
                      <i className="fas fa-clock me-1"></i>
                      {blogPost.readTime || 5} min read
                    </span>
                    {blogPost.featured && (
                      <span className="badge bg-primary">Featured</span>
                    )}
                  </div>
                  
                  <Link
                    to={`/articles/${blogPost.slug}`}
                    onClick={scrollToTop}
                    className="text-decoration-none text-dark"
                  >
                    <h3 className="card-title h4 mb-3 blog-title">
                      {capitalLetter(blogPost.title)}
                    </h3>
                  </Link>
                  
                  {blogPost.excerpt && (
                    <p className="card-text text-muted mb-4 blog-excerpt">
                      {blogPost.excerpt.length > 150 
                        ? `${blogPost.excerpt.substring(0, 150)}...` 
                        : blogPost.excerpt}
                    </p>
                  )}
                  
                  <div className="mt-auto d-flex justify-content-between align-items-center">
                    <div className="author-info d-flex align-items-center">
                      <div className="author-avatar me-2">
                        <i className="fas fa-user-circle text-primary fs-4"></i>
                      </div>
                      <small className="text-muted">
                        By {capitalLetter(blogPost.author || 'Admin')}
                      </small>
                    </div>
                    
                    <Link
                      to={`/articles/${blogPost.slug}`}
                      onClick={scrollToTop}
                      className="btn btn-outline-primary btn-sm read-more-btn"
                    >
                      Read More
                      <i className="fas fa-arrow-right ms-1"></i>
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        </article>
      </React.Fragment>
    ));
  };

  return (
    <>
      {/* Compact Hero Section - Navbar Style */}
      <div className="hero-section bg-gradient-primary text-white" style={{ paddingTop: "70px", paddingBottom: "10px", minHeight: "auto" }}>
        <div className="container">
          <div className="row align-items-center" style={{ minHeight: "60px" }}>
            <div className="col-md-6">
              <h1 className="h5 fw-bold mb-1 animate-fade-in">
                Discover Amazing Stories
              </h1>
              <p className="small mb-0 opacity-75 animate-fade-in" style={{ animationDelay: '0.1s' }}>
                Explore insightful articles and latest trends
              </p>
            </div>
            <div className="col-md-6">
              {/* Compact Search Bar */}
              <div className="search-container animate-fade-in" style={{ animationDelay: '0.2s' }}>
                <div className="position-relative">
                  <div className="search-input-wrapper">
                    <i className="fas fa-search search-icon"></i>
                    <input
                      type="text"
                      className="form-control form-control-sm search-input"
                      value={filter}
                      onChange={searchText.bind(this)}
                      placeholder="Search articles..."
                    />
                    {filter && (
                      <button 
                        className="btn btn-link search-clear p-1"
                        onClick={() => setFilter('')}
                      >
                        <i className="fas fa-times small"></i>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      {filter && (
        <div className="container mt-4">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="alert alert-info border-0 animate-fade-in">
                <i className="fas fa-info-circle me-2"></i>
                Found {dataSearch.length} article{dataSearch.length !== 1 ? 's' : ''} for "{filter}"
                {dataSearch.length === 0 && (
                  <span className="d-block mt-2 small">
                    Try adjusting your search terms or browse all articles below.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Blog Posts Grid */}
      <div className="container px-4 px-lg-5 py-5">
        <div className="row g-4">
          {loading ? (
            // Loading skeleton
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="col-lg-4 col-md-6">
                <div className="card h-100 border-0 shadow-sm">
                  <div className="card-body p-4">
                    <MyBulletListLoader />
                  </div>
                </div>
              </div>
            ))
          ) : dataSearch.length > 0 ? (
            dataSearch.map((blogPost, i) => (
              <div key={i} className="col-lg-4 col-md-6">
                <article 
                  className="blog-card animate-fade-in-up h-100" 
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <div className="card h-100 border-0 shadow-hover transition-all">
                    {blogPost.image && (
                      <div className="card-img-top-wrapper overflow-hidden">
                        <img 
                          src={blogPost.image} 
                          alt={blogPost.title}
                          className="card-img-top blog-image transition-transform"
                          style={{ height: '250px', objectFit: 'cover' }}
                        />
                        <div className="image-overlay">
                          <div className="category-badge">
                            {capitalLetter(blogPost.category)}
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="card-body p-4 d-flex flex-column">
                      <div className="blog-meta mb-3">
                        <span className="text-muted small me-3">
                          <i className="fas fa-calendar-alt me-1"></i>
                          {blogPost.publish ? new Date(blogPost.publish).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          }) : 'No date'}
                        </span>
                        <span className="text-muted small me-3">
                          <i className="fas fa-clock me-1"></i>
                          {blogPost.readTime || 5} min read
                        </span>
                        {blogPost.featured && (
                          <span className="badge bg-primary">Featured</span>
                        )}
                      </div>
                      
                      <Link
                        to={`/articles/${blogPost.slug}`}
                        onClick={scrollToTop}
                        className="text-decoration-none text-dark"
                      >
                        <h3 className="card-title h5 mb-3 blog-title">
                          {capitalLetter(blogPost.title)}
                        </h3>
                      </Link>
                      
                      {blogPost.body && (
                        <p className="card-text text-muted mb-4 blog-excerpt">
                          {blogPost.body.replace(/<[^>]*>/g, '').length > 150 
                            ? `${blogPost.body.replace(/<[^>]*>/g, '').substring(0, 150)}...` 
                            : blogPost.body.replace(/<[^>]*>/g, '')}
                        </p>
                      )}
                      
                      <div className="mt-auto d-flex justify-content-between align-items-center">
                        <div className="author-info d-flex align-items-center">
                          <div className="author-avatar me-2">
                            <i className="fas fa-user-circle text-primary fs-5"></i>
                          </div>
                          <small className="text-muted">
                            By {capitalLetter(typeof blogPost.author === 'string' ? blogPost.author : 'Admin')}
                          </small>
                        </div>
                        
                        <Link
                          to={`/articles/${blogPost.slug}`}
                          onClick={scrollToTop}
                          className="btn btn-outline-primary btn-sm read-more-btn"
                        >
                          Read More
                          <i className="fas fa-arrow-right ms-1"></i>
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            ))
          ) : (
            // No results found
            <div className="col-12">
              <div className="text-center py-5">
                <div className="animate-fade-in">
                  <i className="fas fa-search fs-1 text-muted mb-3"></i>
                  <h3 className="text-muted mb-3">No articles found</h3>
                  <p className="text-muted mb-4">
                    We couldn't find any articles matching your search criteria.
                  </p>
                  <button 
                    className="btn btn-primary"
                    onClick={() => setFilter('')}
                  >
                    <i className="fas fa-arrow-left me-2"></i>
                    View All Articles
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
