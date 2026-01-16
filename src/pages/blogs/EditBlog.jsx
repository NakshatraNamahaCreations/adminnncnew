import React, { useState, useEffect } from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from './api';

const EditBlog = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    title: '',
    bannerImage: null,
     extraImage: null,
    metaTitle: '',
    metaDescription: '',
    description: '',
    services: [],
    faqs: [{ question: '', answer: '' }],
            redirectLink: '',      
    city: '',   
 
  });

  const [previewImages, setPreviewImages] = useState({
    bannerImage: null,
     extraImage: null,
  });

  const [loading, setLoading] = useState(false);
  const [showServices, setShowServices] = useState(false);

  const serviceOptions = [
    'Web Development',
    'App Development',
    'Corporate Video Production',
    'Digital Marketing',
    'Graphic Designing',
    '3D Animations',
    'B2B Marketing Service',
    "Others",
  ];

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await axios.get(`https://api.nakshatranamahacreations.in/api/blogs/blog/${id}`);
        const blog = res.data.data;
        setFormData({
          title: blog?.title || '',
          bannerImage: null,
          extraImage: null,
          metaTitle: blog?.metaTitle || '',
          metaDescription: blog?.metaDescription || '',
          description: blog?.description || '',
          services: blog?.services || [],
          faqs: blog?.faqs?.length ? blog.faqs : [{ question: '', answer: '' }],
          redirectLink: blog?.redirectLink || '',
          city: blog?.city || '',
        });

        setPreviewImages({
        bannerImage: blog.bannerImage ? `https://api.nakshatranamahacreations.in/uploads/${blog.bannerImage}` : null,
        extraImage: blog.extraImage ? `https://api.nakshatranamahacreations.in/uploads/${blog.extraImage}` : null, // ✅ preview extra image
      });
      } catch (err) {
        console.error('Failed to fetch blog:', err.message);
        alert('Failed to load blog data.');
      }
    };
    fetchBlog();
  }, [id]);

  const toggleService = (value) => {
    setFormData((prev) => {
      const updatedServices = prev.services.includes(value)
        ? prev.services.filter((item) => item !== value)
        : [...prev.services, value];
      return { ...prev, services: updatedServices };
    });
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (files) {
      const file = files[0];
      setFormData((prev) => ({ ...prev, [name]: file }));
      const previewUrl = URL.createObjectURL(file);
      setPreviewImages((prev) => ({ ...prev, [name]: previewUrl }));
    } else if (name.startsWith('faqs')) {
      const [field, index, subField] = name.split('.');
      const updatedArray = [...formData[field]];
      updatedArray[index][subField] = value;
      setFormData((prev) => ({ ...prev, [field]: updatedArray }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAddFAQ = () => {
    setFormData((prev) => ({
      ...prev,
      faqs: [...prev.faqs, { question: '', answer: '' }],
    }));
  };

  const handleCKEditorChange = (event, editor) => {
    const data = editor.getData();
    setFormData((prev) => ({ ...prev, description: data }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { title, bannerImage, metaTitle, metaDescription, description, services, faqs } = formData;

    if (!title || !metaTitle || !metaDescription || !description) {
      alert('All fields are required.');
      return;
    }

    setLoading(true);
    try {
      const payload = new FormData();
       payload.append('city', formData.city);
      payload.append('title', title);
      payload.append('metaTitle', metaTitle);
      payload.append('metaDescription', metaDescription);
      payload.append('description', description);
      if (bannerImage) {
        payload.append('bannerImage', bannerImage);
      }
      payload.append('services', JSON.stringify(services));
    const filteredFaqs = faqs.filter(
  (faq) => faq.question.trim() !== '' && faq.answer.trim() !== ''
);
payload.append('faqs', JSON.stringify(filteredFaqs));

if (formData.extraImage) {
  payload.append('extraImage', formData.extraImage); // ✅
}
payload.append('redirectLink', formData.redirectLink); // ✅


      const response = await axios.put(`https://api.nakshatranamahacreations.in/api/blogs/blog/${id}`, payload);

      if (response.data.success) {
        alert('Blog updated successfully!');
        navigate('/blogs');
      } else {
        alert('Blog update failed.');
      }
    } catch (err) {
      console.error('Blog update failed:', err);
      alert('Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      padding: '2rem',
      maxWidth: '900px',
      margin: '0 auto',
      marginLeft: '20%',
      backgroundColor: '#f8fafc',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
      fontFamily: 'Arial, sans-serif',
    }}>
      <h2 style={{
        textAlign: 'center',
        marginBottom: '2rem',
        color: '#1e293b',
        fontSize: '2rem',
        fontWeight: '600',
      }}>
        Edit Blog
      </h2>
      <form onSubmit={handleSubmit}>
        {/* Title Input */}
        <div style={{ marginBottom: '1.5rem' }}>
  <label style={{
    display: 'block',
    marginBottom: '0.5rem',
    color: '#1e293b',
    fontWeight: '500',
    fontSize: '1rem',
  }}>
    City *
  </label>
  <select
    name="city"
    value={formData.city}
    onChange={handleChange}
    style={{
      width: '100%',
      padding: '10px',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      fontSize: '1rem',
      outline: 'none',
    }}
    required
  >
    <option value="">Select City</option>
    <option value="Bangalore">Bangalore</option>
    <option value="Mysore">Mysore</option>
  </select>
</div>
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block',
            marginBottom: '0.5rem',
            color: '#1e293b',
            fontWeight: '500',
            fontSize: '1rem',
          }}>
            Blog Title *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter blog title"
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '1rem',
              outline: 'none',
              transition: 'border-color 0.3s ease',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#3b82f6')}
            onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
            required
          />
        </div>

        {/* Banner Image */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block',
            marginBottom: '0.5rem',
            color: '#1e293b',
            fontWeight: '500',
            fontSize: '1rem',
          }}>
            Banner Image *
          </label>
          {previewImages.bannerImage && (
            <img
              src={previewImages.bannerImage}
              alt="Banner"
              style={{
                height: '150px',
                objectFit: 'cover',
                borderRadius: '8px',
                marginBottom: '1rem',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              }}
            />
          )}
          <input
            type="file"
            name="bannerImage"
            accept="image/*"
            onChange={handleChange}
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '1rem',
            }}
          />
        </div>

        {/* Meta Title */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block',
            marginBottom: '0.5rem',
            color: '#1e293b',
            fontWeight: '500',
            fontSize: '1rem',
          }}>
            Meta Title *
          </label>
          <textarea
            name="metaTitle"
            value={formData.metaTitle}
            onChange={handleChange}
            placeholder="Enter meta title"
            rows="2"
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '1rem',
              outline: 'none',
              transition: 'border-color 0.3s ease',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#3b82f6')}
            onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
            required
          />
        </div>

        {/* Meta Description */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block',
            marginBottom: '0.5rem',
            color: '#1e293b',
            fontWeight: '500',
            fontSize: '1rem',
          }}>
            Meta Description *
          </label>
          <textarea
            name="metaDescription"
            value={formData.metaDescription}
            onChange={handleChange}
            placeholder="Enter meta description"
            rows="3"
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '1rem',
              outline: 'none',
              transition: 'border-color 0.3s ease',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#3b82f6')}
            onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
            required
          />
        </div>

        {/* CKEditor */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block',
            marginBottom: '0.5rem',
            color: '#1e293b',
            fontWeight: '500',
            fontSize: '1rem',
          }}>
            Blog Description *
          </label>
          <div style={{
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            overflow: 'hidden',
          }}>
            <CKEditor
              editor={ClassicEditor}
              data={formData.description}
              onChange={handleCKEditorChange}
            />
          </div>
        </div>

        {/* Services - Custom Dropdown with Checkboxes */}
        <div style={{ marginBottom: '1.5rem', position: 'relative' }}>
          <label style={{
            display: 'block',
            marginBottom: '0.5rem',
            color: '#1e293b',
            fontWeight: '500',
            fontSize: '1rem',
          }}>
            Services
          </label>
          <div
            style={{
              border: '1px solid #e2e8f0',
              padding: '10px',
              borderRadius: '8px',
              cursor: 'pointer',
              background: '#ffffff',
              fontSize: '1rem',
              color: formData.services.length > 0 ? '#1e293b' : '#64748b',
              transition: 'border-color 0.3s ease',
            }}
            onClick={() => setShowServices(!showServices)}
            onMouseEnter={(e) => (e.target.style.borderColor = '#3b82f6')}
            onMouseLeave={(e) => (e.target.style.borderColor = '#e2e8f0')}
          >
            {formData.services.length > 0 ? formData.services.join(', ') : 'Select services'}
          </div>
          {showServices && (
            <div
              style={{
                border: '1px solid #e2e8f0',
                background: '#ffffff',
                padding: '12px',
                marginTop: '0.5rem',
                borderRadius: '8px',
                position: 'absolute',
                zIndex: 999,
                width: '100%',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              }}
            >
              {serviceOptions.map((service, index) => (
                <label key={index} style={{
                  display: 'flex',
                  alignItems: 'center',
                  marginBottom: '8px',
                  fontSize: '0.95rem',
                  color: '#1e293b',
                }}>
                  <input
                    type="checkbox"
                    checked={formData.services.includes(service)}
                    onChange={() => toggleService(service)}
                    style={{
                      marginRight: '10px',
                      accentColor: '#3b82f6',
                    }}
                  />
                  {service}
                </label>
              ))}
            </div>
          )}
        </div>

        {/* FAQs */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block',
            marginBottom: '0.5rem',
            color: '#1e293b',
            fontWeight: '500',
            fontSize: '1rem',
          }}>
            FAQs
          </label>
          {formData.faqs.map((faq, index) => (
            <div key={index} style={{
              marginBottom: '1rem',
              padding: '12px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              background: '#ffffff',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
            }}>
              <input
                type="text"
                name={`faqs.${index}.question`}
                value={faq.question}
                onChange={handleChange}
                placeholder="Question"
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  fontSize: '0.95rem',
                  marginBottom: '10px',
                  outline: 'none',
                  transition: 'border-color 0.3s ease',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#3b82f6')}
                onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
              />
              <textarea
                name={`faqs.${index}.answer`}
                value={faq.answer}
                onChange={handleChange}
                placeholder="Answer"
                rows="3"
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  fontSize: '0.95rem',
                  outline: 'none',
                  transition: 'border-color 0.3s ease',
                }}
                onFocus={(e) => (e.target.style.borderColor = '#3b82f6')}
                onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={handleAddFAQ}
            style={{
              padding: '8px 16px',
              background: '#3b82f6',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.95rem',
              transition: 'background-color 0.3s ease',
            }}
            onMouseEnter={(e) => (e.target.style.backgroundColor = '#2563eb')}
            onMouseLeave={(e) => (e.target.style.backgroundColor = '#3b82f6')}
          >
            Add FAQ
          </button>
        </div>
                {/* Extra Image (Optional) */}
<div style={{ marginBottom: '1.5rem' }}>
  <label style={{
    display: 'block',
    marginBottom: '0.5rem',
    color: '#1e293b',
    fontWeight: '500',
    fontSize: '1rem',
  }}>
    Extra Image 
  </label>
  {previewImages.extraImage && (
    <img
      src={previewImages.extraImage}
      alt="Extra"
      style={{
        height: '150px',
        objectFit: 'cover',
        borderRadius: '8px',
        marginBottom: '1rem',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
      }}
    />
  )}
  <input
    type="file"
    name="extraImage"
    accept="image/*"
    onChange={handleChange}
    style={{
      width: '100%',
      padding: '10px',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      fontSize: '1rem',
    }}
  />
</div>
{/* Redirect Link (Optional) */}
<div style={{ marginBottom: '1.5rem' }}>
  <label style={{
    display: 'block',
    marginBottom: '0.5rem',
    color: '#1e293b',
    fontWeight: '500',
    fontSize: '1rem',
  }}>
    Redirect Link
  </label>
  <input
    type="url"
    name="redirectLink"
    value={formData.redirectLink}
    onChange={handleChange}
    placeholder="https://example.com/read-more"
    style={{
      width: '100%',
      padding: '10px',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      fontSize: '1rem',
      outline: 'none',
      transition: 'border-color 0.3s ease',
    }}
    onFocus={(e) => (e.target.style.borderColor = '#3b82f6')}
    onBlur={(e) => (e.target.style.borderColor = '#e2e8f0')}
  />
</div>

        {/* Submit */}
        <div style={{ textAlign: 'center' }}>
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '12px 24px',
              background: loading ? '#9ca3af' : '#10b981',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '1rem',
              fontWeight: '500',
              transition: 'background-color 0.3s ease',
            }}
            onMouseEnter={(e) => !loading && (e.target.style.backgroundColor = '#059669')}
            onMouseLeave={(e) => !loading && (e.target.style.backgroundColor = '#10b981')}
          >
            {loading ? 'Updating...' : 'Update Blog'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditBlog;