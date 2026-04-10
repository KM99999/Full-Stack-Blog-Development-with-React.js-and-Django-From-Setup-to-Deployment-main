import React, { useState, useEffect, useRef } from "react";
import { Helmet } from "react-helmet";
import { Link, useParams } from "react-router-dom";
import Me from "./me.jpeg";
import { BulletList } from "react-content-loader";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useReactToPrint } from "react-to-print";
import {
  TelegramShareButton,
  TelegramIcon,
  TwitterShareButton,
  TwitterIcon,
  EmailShareButton,
  EmailIcon,
  WhatsappIcon,
  WhatsappShareButton,
} from "react-share";
import BlogAPI from "../../API/BlogAPI";
import RecentArticles from "./recentArticles";
import NotFound from "../notFound/NotFound";
import './BlogDetails.css';

export default function BlogDetails() {
  // SCROLL TO TOP
  const scrollToTop = () => {
    window.scrollTo(0, 0);
  };

  const MyBulletListLoader = () => <BulletList />;

  const [error, setError] = useState(false);

  const [blog, setBlog] = useState({});

  const { slug } = useParams();

  const [featuredBlog, setFeaturedBlog] = useState([]);

  const [loading, setLoading] = useState(true);

  const copied = () => toast.success("👏 Copied to Clipboard!", {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
  });

  const print = () => toast.info("📄 Sending to print!", {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
  });

  const [open, setOpen] = useState(false);

  const handleCopyClipBoard = () => {
    setOpen(true);
    navigator.clipboard.writeText(window.location.toString());
  };

  const componentRef = useRef();
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
  });

  useEffect(() => {
    // Loader
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 1000);

    // FeaturedAticle
    const fetchData = async () => {
      try {
        const res = await BlogAPI.get(`/api/blog/featured`);
        // If there are no featured posts
        if (res.data && res.data.length > 0) {
          setFeaturedBlog(res.data[0]);
        }
      } catch (err) {}
    };
    fetchData();

    // BlogPost
    const fetchBlog = async () => {
      try {
        const response = await BlogAPI.get(`/api/blog/${slug}`); // <-- passed to API URL
        setBlog(response.data);
      } catch (err) {
        if (err.response && err.response.status === 404) {
          setError(true);
        } else {
          // Handle other errors, such as network issues
          // console.error(err);
        }
      }
    };
    fetchBlog();
  }, [slug]);

  const createBlog = () => {
    return { __html: blog.body };
  };
  const capitalLetter = (word) => {
    if (!word || typeof word !== 'string') return "";
    return word.charAt(0).toUpperCase() + word.slice(1);
  };

  const shareUrl = `https://www.yourwebsite.com/${slug}`;

  let getTime = (blog) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(blog).toLocaleDateString("en", options);
  };

  return (
    <>
      <Helmet>
        <title>{blog.title ? `${capitalLetter(blog.title)} | Blog` : 'Loading...'}</title>
        <meta name="description" content={blog.body ? blog.body.replace(/<[^>]*>/g, '').substring(0, 160) : ''} />
        <meta name="keywords" content={`${blog.category}, blog, article, ${blog.title}`} />
        <meta property="og:title" content={capitalLetter(blog.title)} />
        <meta property="og:description" content={blog.body ? blog.body.replace(/<[^>]*>/g, '').substring(0, 160) : ''} />
        <meta property="og:image" content={blog.image} />
        <meta property="og:url" content={shareUrl} />
      </Helmet>

      {error ? (
        <div className="animate-fade-in">
          <NotFound />
        </div>
      ) : (
        <div className="blog-detail-container">
          <div className="container mt-5 pt-4">
            <div className="row">
              {/* Main Content */}
              <div className="col-lg-8 mt-3 mb-5">
                {/* Enhanced Breadcrumb */}
                <nav aria-label="breadcrumb" className="animate-slide-in-left">
                  <div className="enhanced-breadcrumb">
                    <Link to="/articles" className="breadcrumb-link">
                      <i className="fas fa-arrow-left"></i>
                      <span>Back to Articles</span>
                    </Link>
                  </div>
                </nav>

                {loading ? (
                  <div className="loading-container animate-fade-in">
                    <div className="blog-article">
                      <div className="blog-header">
                        <div className="loading-shimmer" style={{ height: '40px', marginBottom: '1rem' }}></div>
                        <div className="loading-shimmer" style={{ height: '20px', width: '60%' }}></div>
                      </div>
                      <div className="p-4">
                        <MyBulletListLoader />
                      </div>
                    </div>
                  </div>
                ) : (
                  <article className="blog-article animate-fade-in-up">
                    {/* Article Header */}
                    <header className="blog-header">
                      <h1 className="blog-title animate-fade-in" style={{ animationDelay: '0.2s' }}>
                        {capitalLetter(blog.title)}
                      </h1>
                      
                      <div className="blog-meta animate-fade-in" style={{ animationDelay: '0.4s' }}>
                        <div className="blog-meta-item">
                          <i className="fas fa-calendar-alt"></i>
                          <span>{getTime(blog.updated)}</span>
                        </div>
                        <div className="blog-meta-item">
                          <i className="fas fa-clock"></i>
                          <span>{blog.readTime || 5} min read</span>
                        </div>
                        <div className="blog-meta-item">
                          <i className="fas fa-tag"></i>
                          <span>{capitalLetter(blog.category)}</span>
                        </div>
                        {blog.featured && (
                          <div className="blog-meta-item" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white' }}>
                            <i className="fas fa-star"></i>
                            <span>Featured</span>
                          </div>
                        )}
                      </div>
                    </header>

                    {/* Print Section */}
                    <section
                      ref={componentRef}
                      removeAfterPrint={true}
                      documentTitle="Blog Article"
                    >
                      {/* Featured Image */}
                      {blog.image && (
                        <div className="blog-image-container animate-zoom-in" style={{ animationDelay: '0.6s' }}>
                          <img
                            className="blog-image"
                            src={blog.image}
                            alt={blog.title}
                            loading="lazy"
                          />
                          <div className="image-overlay">
                            <div className="image-caption">
                              {capitalLetter(blog.title)}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Article Content */}
                      <div className="blog-content animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
                        <div dangerouslySetInnerHTML={createBlog()} />
                      </div>
                    </section>

                    {/* Enhanced Share Section */}
                    <section className="share-section animate-fade-in-up" style={{ animationDelay: '1s' }}>
                      <div className="share-title">
                        <i className="fas fa-share-alt me-2"></i>
                        Share this amazing article with your network!
                      </div>
                      <p className="text-muted mb-4">Help others discover this content</p>
                      
                      <ul className="share-icons">
                        <li className="share-icon animate-fade-in" style={{ animationDelay: '1.1s' }}>
                          <TwitterShareButton
                            url={shareUrl}
                            title={blog.title}
                            via={"dennismbugua_"}
                            className="social-share-button"
                          >
                            <TwitterIcon size={50} round={true} />
                          </TwitterShareButton>
                        </li>

                        <li className="share-icon animate-fade-in" style={{ animationDelay: '1.2s' }}>
                          <EmailShareButton
                            subject="Check out this amazing article!"
                            url={shareUrl}
                            body={`I found this incredible article and thought you'd love it: ${blog.title}`}
                            className="social-share-button"
                          >
                            <EmailIcon size={50} round={true} />
                          </EmailShareButton>
                        </li>

                        <li className="share-icon animate-fade-in" style={{ animationDelay: '1.3s' }}>
                          <WhatsappShareButton
                            url={shareUrl}
                            title={`Check out this amazing article: ${blog.title}`}
                            separator=" - "
                            className="social-share-button"
                          >
                            <WhatsappIcon size={50} round={true} />
                          </WhatsappShareButton>
                        </li>

                        <li className="share-icon animate-fade-in" style={{ animationDelay: '1.4s' }}>
                          <TelegramShareButton 
                            url={shareUrl} 
                            title={blog.title}
                            className="social-share-button"
                          >
                            <TelegramIcon size={50} round={true} />
                          </TelegramShareButton>
                        </li>

                        <li className="animate-fade-in" style={{ animationDelay: '1.5s' }}>
                          <button
                            className="action-icon print-icon"
                            onClick={() => {
                              handlePrint();
                              print();
                            }}
                            title="Print Article"
                          >
                            <i className="fas fa-print"></i>
                          </button>
                        </li>
                        
                        <li className="animate-fade-in" style={{ animationDelay: '1.6s' }}>
                          <button
                            className="action-icon copy-icon"
                            onClick={() => {
                              handleCopyClipBoard();
                              copied();
                            }}
                            title="Copy Link"
                          >
                            <i className="fas fa-copy"></i>
                          </button>
                        </li>
                      </ul>
                    </section>
                  </article>
                )}
              </div>

              {/* Enhanced Sidebar */}
              <div className="col-lg-4">
                <div className="sidebar sticky-sidebar">
                  {/* Featured Article Card */}
                  <div className="sidebar-card animate-slide-in-right" style={{ animationDelay: '0.3s' }}>
                    <div className="sidebar-card-header">
                      <i className="fas fa-star me-2"></i>
                      Featured Article
                    </div>
                    <div className="sidebar-card-body">
                      {loading ? (
                        <div className="loading-shimmer" style={{ height: '80px' }}></div>
                      ) : featuredBlog && Object.keys(featuredBlog).length > 0 ? (
                        <Link
                          to={`/articles/${featuredBlog.slug}`}
                          onClick={scrollToTop}
                          className="featured-link"
                        >
                          <div className="d-flex align-items-start">
                            <div className="me-3">
                              <i className="fas fa-bookmark text-primary fs-4"></i>
                            </div>
                            <div>
                              <h6 className="mb-1">{capitalLetter(featuredBlog.title)}</h6>
                              <small className="text-muted">
                                <i className="fas fa-clock me-1"></i>
                                {featuredBlog.readTime || 5} min read
                              </small>
                            </div>
                          </div>
                        </Link>
                      ) : (
                        <div className="no-featured">
                          <i className="fas fa-hourglass-half mb-3 fs-2"></i>
                          <p>Stay tuned for our upcoming featured articles!</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Recent Articles Card */}
                  <div className="sidebar-card animate-slide-in-right" style={{ animationDelay: '0.5s' }}>
                    <div className="sidebar-card-header">
                      <i className="fas fa-clock me-2"></i>
                      Recent Articles
                    </div>
                    <div className="sidebar-card-body p-0">
                      <RecentArticles />
                    </div>
                  </div>

                  {/* Newsletter Signup Card */}
                  <div className="sidebar-card animate-slide-in-right" style={{ animationDelay: '0.7s' }}>
                    <div className="sidebar-card-header">
                      <i className="fas fa-envelope me-2"></i>
                      Stay Updated
                    </div>
                    <div className="sidebar-card-body text-center">
                      <p className="mb-3">Get the latest articles delivered to your inbox</p>
                      <button className="btn btn-primary btn-sm rounded-pill px-4">
                        <i className="fas fa-bell me-2"></i>
                        Subscribe
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  );
}
