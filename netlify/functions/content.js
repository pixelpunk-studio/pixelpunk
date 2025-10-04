import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// For Netlify, we'll use a different data storage approach
// Since we can't write to the file system in serverless functions,
// we'll use Netlify's environment variables or a simple in-memory store
// For production, you'd want to use a database like FaunaDB, Supabase, or MongoDB

let contentStore = {
    hero: {
        title: "We are PixelPunk Studio.",
        subtitle: "We craft beautiful, rounded, and modern digital experiences that feel like a smooth pebble in your hand. No hard edges, just pure, fluid design.",
    },
    services: [
        { id: 1, title: "Web Design", description: "Intuitive, beautiful, and responsive websites designed with a user-first approach.", link: "" },
        { id: 2, title: "Video Editing", description: "Engaging, story-driven video content that captures attention and delivers your message.", link: "" },
        { id: 3, title: "Branding", description: "A complete brand identity package to make your business stand out from the crowd.", link: "" },
    ],
    portfolio: {
        design: [
            { id: 1, type: 'image', url: 'https://images.pexels.com/photos/38544/imac-apple-mockup-app-38544.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', desc: 'Minimalist branding for a tech startup.', aspectRatio: '16:9', gridColumnSpan: 1, objectFit: 'cover' },
            { id: 2, type: 'image', url: 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', desc: 'E-commerce UI/UX design.', aspectRatio: '16:9', gridColumnSpan: 1, objectFit: 'cover' },
        ],
        videos: [
            { id: 1, type: 'video', url: 'https://cdn.pixabay.com/video/2020/09/14/50531-459253457_large.mp4', desc: 'Promotional video for a new product.', aspectRatio: '16:9', gridColumnSpan: 1, objectFit: 'cover' },
        ]
    },
    about: {
        title: "About PixelPunk Studio",
        bio: "Founded on the principle of 'soft design,' we believe digital tools should be a joy to use. Our team of designers and developers are passionate about creating interfaces that are not only functional but also delightful. We've been turning sharp corners into smooth curves since 2020.",
        team: [
            { id: 1, name: "Bhavymor09", role: "Lead Designer", avatar: "https://www.gravatar.com/avatar/1?d=identicon", href: "" },
            { id: 2, name: "Hetjagani09", role: "Lead Developer", avatar: "https://www.gravatar.com/avatar/2?d=identicon", href: "" },
        ]
    },
    reviews: [
        { id: 1, name: "Alex Johnson", rating: 5, message: "PixelPunk Studio transformed our online presence. Their attention to detail and modern design sense is unparalleled. Highly recommended!", avatar: "https://www.gravatar.com/avatar/3?d=identicon" },
        { id: 2, name: "Samantha Lee", rating: 5, message: "The video editing was top-notch, delivering a final product that exceeded our expectations. The team was professional and easy to work with.", avatar: "https://www.gravatar.com/avatar/4?d=identicon" },
    ],
    contact: {
        email: "hello@pixelpunk.studio",
        whatsapp: "1234567890",
    },
    socials: {
        instagram: "https://instagram.com",
        youtube: "https://youtube.com",
    },
    pricing: {
        plans: [
            { id: 1, name: 'Basic', price: '99', details: '• For small projects\n• 3 Pages Website\n• Basic SEO', discount: '10%', link: "" },
            { id: 2, name: 'Pro', price: '249', details: '• For growing businesses\n• 10 Pages Website\n• Advanced SEO & Analytics', discount: '15%', link: "" },
        ],
        services: [
            { id: 1, name: 'Logo Design', price: '499', details: '• 3 Initial Concepts\n• Unlimited Revisions\n• Full Copyright Ownership', discount: '', link: "" },
        ]
    },
    version: 1,
    lastModified: new Date().toISOString()
};

// Try to load from environment variable (for persistence across deployments)
if (process.env.PIXELPUNK_CONTENT) {
    try {
        contentStore = JSON.parse(process.env.PIXELPUNK_CONTENT);
    } catch (error) {
        console.error('Error parsing stored content:', error);
    }
}

export async function handler(event, context) {
    // Set CORS headers
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
        'Content-Type': 'application/json'
    };

    // Handle preflight requests
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers,
            body: ''
        };
    }

    try {
        if (event.httpMethod === 'GET') {
            // GET /api/content - Return current content
            return {
                statusCode: 200,
                headers,
                body: JSON.stringify(contentStore)
            };
        } else if (event.httpMethod === 'POST') {
            // POST /api/content - Save new content
            const newContent = JSON.parse(event.body);
            
            // Add metadata
            newContent.version = (contentStore.version || 0) + 1;
            newContent.lastModified = new Date().toISOString();
            
            // Update store
            contentStore = newContent;
            
            // In a real production setup, you'd save this to a database
            // For now, we'll just return success
            console.log(`Content updated to version ${newContent.version}`);
            
            return {
                statusCode: 200,
                headers,
                body: JSON.stringify({
                    success: true,
                    message: 'Content saved successfully',
                    version: newContent.version,
                    lastModified: newContent.lastModified
                })
            };
        } else {
            return {
                statusCode: 405,
                headers,
                body: JSON.stringify({ error: 'Method not allowed' })
            };
        }
    } catch (error) {
        console.error('Error in content function:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: 'Internal server error' })
        };
    }
}
