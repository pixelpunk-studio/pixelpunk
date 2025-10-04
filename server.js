import express from 'express';
import fs from 'fs/promises';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_FILE = path.join(__dirname, 'data', 'pixelpunk-content.json');

// Enable CORS for all origins
app.use(cors());
app.use(express.json());

// Create data directory if it doesn't exist
async function ensureDataDirectory() {
    const dataDir = path.dirname(DATA_FILE);
    try {
        await fs.access(dataDir);
    } catch {
        await fs.mkdir(dataDir, { recursive: true });
    }
}

// Initialize default content if file doesn't exist
async function initializeDefaultContent() {
    try {
        await fs.access(DATA_FILE);
    } catch {
        const defaultContent = {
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
            lastModified: new Date().toISOString(),
            version: 1
        };
        
        await fs.writeFile(DATA_FILE, JSON.stringify(defaultContent, null, 2));
        console.log('Default content initialized');
    }
}

// GET endpoint to fetch content
app.get('/api/content', async (req, res) => {
    try {
        const content = await fs.readFile(DATA_FILE, 'utf8');
        const parsedContent = JSON.parse(content);
        
        // Add cache-busting parameter
        res.set({
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
            'Last-Modified': parsedContent.lastModified
        });
        
        res.json(parsedContent);
    } catch (error) {
        console.error('Error reading content:', error);
        res.status(500).json({ error: 'Failed to read content' });
    }
});

// POST endpoint to save content
app.post('/api/content', async (req, res) => {
    try {
        const content = req.body;
        
        // Add metadata
        content.lastModified = new Date().toISOString();
        content.version = (content.version || 0) + 1;
        
        // Write to file
        await fs.writeFile(DATA_FILE, JSON.stringify(content, null, 2));
        
        console.log(`Content saved successfully. Version: ${content.version}`);
        res.json({ 
            success: true, 
            message: 'Content saved successfully',
            version: content.version,
            lastModified: content.lastModified
        });
    } catch (error) {
        console.error('Error saving content:', error);
        res.status(500).json({ error: 'Failed to save content' });
    }
});

// GET endpoint to check for updates (polling endpoint)
app.get('/api/content/check', async (req, res) => {
    try {
        const content = await fs.readFile(DATA_FILE, 'utf8');
        const parsedContent = JSON.parse(content);
        
        res.set({
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
        });
        
        res.json({
            version: parsedContent.version || 1,
            lastModified: parsedContent.lastModified,
            hasUpdates: false
        });
    } catch (error) {
        console.error('Error checking content:', error);
        res.status(500).json({ error: 'Failed to check content' });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version || '1.0.0'
    });
});

// Serve static files
app.use(express.static(path.join(__dirname)));

// Handle all routes (for SPA)
app.get('*', (req, res) => {
    const indexPath = path.join(__dirname, 'index.html');
    res.sendFile(indexPath);
});

// Initialize and start server
async function startServer() {
    await ensureDataDirectory();
    await initializeDefaultContent();
    
    app.listen(PORT, () => {
        console.log(`PixelPunk Studio server running on port ${PORT}`);
        console.log(`Data file: ${DATA_FILE}`);
    });
}

startServer().catch(console.error);
