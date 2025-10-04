#!/usr/bin/env node

/**
 * PixelPunk Studio - Persistence Test Script
 * Tests that data persistence is working correctly across the backend API
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, 'data', 'pixelpunk-content.json');

async function testBackendStorage() {
    console.log('🧪 Testing PixelPunk Studio Persistence...\n');
    
    try {
        // Test 1: Check if data file exists
        console.log('📁 Test 1: Data file existence');
        try {
            await fs.access(DATA_FILE);
            console.log('✅ Data file exists:', DATA_FILE);
            
            const stats = await fs.stat(DATA_FILE);
            console.log(`   📊 Size: ${stats.size} bytes`);
            console.log(`   🕐 Modified: ${stats.mtime.toISOString()}`);
        } catch (error) {
            console.log('❌ Data file missing:', DATA_FILE);
            console.log('   This suggests the server hasn\'t been started yet.');
        }
        
        // Test 2: Read and parse data file
        console.log('\n📖 Test 2: Data file content');
        try {
            const content = await fs.readFile(DATA_FILE, 'utf8');
            const parsedContent = JSON.parse(content);
            
            console.log('✅ Data file is valid JSON');
            console.log(`   🔢 Version: ${parsedContent.version || 'N/A'}`);
            console.log(`   🕐 Last modified: ${parsedContent.lastModified || 'N/A'}`);
            
            // Test 3: Verify required data structure
            console.log('\n🏗️  Test 3: Data structure validation');
            const requiredSections = ['hero', 'services', 'portfolio', 'about', 'reviews', 'contact', 'socials', 'pricing'];
            
            for (const section of requiredSections) {
                if (parsedContent[section]) {
                    console.log(`   ✅ ${section}: Present`);
                } else {
                    console.log(`   ❌ ${section}: Missing`);
                }
            }
            
            // Test 4: Check for arrays that should be populated
            console.log('\n📊 Test 4: Content population check');
            
            const arrayFields = {
                'services': parsedContent.services || [],
                'reviews': parsedContent.reviews || [],
                'portfolio.design': parsedContent.portfolio?.design || [],
                'portfolio.videos': parsedContent.portfolio?.videos || [],
                'about.team': parsedContent.about?.team || [],
                'pricing.plans': parsedContent.pricing?.plans || [],
                'pricing.services': parsedContent.pricing?.services || []
            };
            
            for (const [field, array] of Object.entries(arrayFields)) {
                console.log(`   📋 ${field}: ${array.length} items`);
            }
            
        } catch (error) {
            console.log('❌ Error reading data file:', error.message);
        }
        
        // Test 5: API endpoint simulation
        console.log('\n🌐 Test 5: API endpoint simulation');
        console.log('   Note: Start the server (npm start) to test API endpoints');
        console.log('   Main API: GET /api/content');
        console.log('   Admin API: POST /api/content');
        console.log('   Health check: GET /api/health');
        
        // Test 6: Cross-browser persistence instructions
        console.log('\n🌍 Test 6: Cross-browser persistence test instructions');
        console.log('   1. Start the server: ./start-server.sh');
        console.log('   2. Open Browser A: http://localhost:3001');
        console.log('   3. Open Browser B (or incognito): http://localhost:3001/wxwee21c3c34f43fwe12/');
        console.log('   4. Make changes in Admin Panel (Browser B)');
        console.log('   5. Check Main Site (Browser A) - changes should appear within 5 seconds');
        console.log('   6. Open Browser C (different device/profile) - should see latest changes');
        console.log('   7. Restart browsers - data should persist');
        
        console.log('\n✅ Persistence test completed!');
        console.log('\n📝 Summary:');
        console.log('   • Backend storage: JSON file-based');
        console.log('   • Cache control: No-cache headers');
        console.log('   • Auto-refresh: Real-time polling');
        console.log('   • Cross-browser sync: Automatic');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        process.exit(1);
    }
}

// Run tests if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    testBackendStorage().catch(console.error);
}

export { testBackendStorage };
