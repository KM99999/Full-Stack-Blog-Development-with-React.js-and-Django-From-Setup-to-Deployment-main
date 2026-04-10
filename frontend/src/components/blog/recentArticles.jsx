import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BulletList } from "react-content-loader";
import BlogAPI from "../../API/BlogAPI";
import './recentArticles.css';

export default function RecentArticles() {
  // SCROLL TO TOP
  const scrollToTop = () => {
    window.scrollTo(0, 0);
  };

  const MyBulletListLoader = () => (
    <div className="loading-container">
      <div className="shimmer shimmer-line"></div>
      <div className="shimmer shimmer-line"></div>
      <div className="shimmer shimmer-line"></div>
    </div>
  );

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const capitalLetter = (word) => {
    if (!word || typeof word !== 'string') return "";
    return `${word.charAt(0).toUpperCase()}${word.slice(1)}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No date';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const calculateReadTime = (content) => {
    if (!content) return 3;
    const wordsPerMinute = 200;
    const wordCount = content.replace(/<[^>]*>/g, '').split(' ').length;
    return Math.ceil(wordCount / wordsPerMinute) || 3;
  };

  useEffect(() => {
    // Enhanced loader with realistic timing
    setLoading(true);

    const fetchBlogs = async () => {
      try {
        const res = await BlogAPI.get(`/api/blog`);
        setBlogs(res.data);
        // Simulate network delay for better UX
        setTimeout(() => {
          setLoading(false);
        }, 1200);
      } catch (err) {
        console.error('Error fetching recent articles:', err);
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  const getBlogs = () => {
    if (loading) {
      return Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="recent-article-item animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
          <MyBulletListLoader />
        </div>
      ));
    }

    if (blogs.length === 0) {
      return (
        <div className="no-articles animate-fade-in">
          <div className="no-articles-icon">
            <i className="fas fa-newspaper"></i>
          </div>
          <p>No recent articles available</p>
        </div>
      );
    }

    return blogs.slice(0, 3).map((blogPost, index) => (
      <article 
        key={blogPost.id || index} 
        className="recent-article-item animate-slide-up" 
        style={{ animationDelay: `${index * 0.15}s` }}
      >
        <Link
          to={`/articles/${blogPost.slug}`}
          onClick={scrollToTop}
          className="article-link"
        >
          {capitalLetter(blogPost.title)}
        </Link>
        
        <div className="article-meta">
          <span className="meta-item">
            <i className="fas fa-calendar-alt"></i>
            {formatDate(blogPost.publish)}
          </span>
          <span className="meta-item">
            <i className="fas fa-clock"></i>
            {calculateReadTime(blogPost.body)} min read
          </span>
          {blogPost.category && (
            <span className="meta-item">
              <i className="fas fa-tag"></i>
              {capitalLetter(blogPost.category)}
            </span>
          )}
        </div>

        {index < blogs.slice(0, 3).length - 1 && (
          <hr className="article-separator" />
        )}
      </article>
    ));
  };

  return (
    <div className="recent-articles-container animate-fade-in">
      {/* <h3 className="recent-articles-title animate-fade-in">
        <i className="fas fa-clock title-icon"></i>
        Recent Articles
      </h3> */}
      <div className="articles-list">
        {getBlogs()}
      </div>
    </div>
  );
}
