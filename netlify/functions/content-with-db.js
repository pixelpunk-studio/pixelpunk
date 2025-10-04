// Example: Content function with database integration
// This shows how to integrate with FaunaDB for true persistence

import { Client } from 'faunadb';

// Initialize FaunaDB client
const client = new Client({
    secret: process.env.FAUNADB_SECRET_KEY,
    domain: 'db.us.fauna.com'
});

const { Get, Ref, Collection, Create, Update, Delete } = client.query;

export async function handler(event, context) {
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
        'Content-Type': 'application/json'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    try {
        if (event.httpMethod === 'GET') {
            // Get content from FaunaDB
            const result = await client.query(
                Get(Ref(Collection('content'), 'pixelpunk'))
            );
            
            return {
                statusCode: 200,
                headers,
                body: JSON.stringify(result.data)
            };
        } else if (event.httpMethod === 'POST') {
            // Save content to FaunaDB
            const newContent = JSON.parse(event.body);
            newContent.version = (newContent.version || 0) + 1;
            newContent.lastModified = new Date().toISOString();
            
            const result = await client.query(
                Update(Ref(Collection('content'), 'pixelpunk'), {
                    data: newContent
                })
            );
            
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
        }
    } catch (error) {
        console.error('Database error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: 'Database error' })
        };
    }
}

// To use this version:
// 1. Create a FaunaDB database
// 2. Create a 'content' collection
// 3. Add initial document with id 'pixelpunk'
// 4. Set FAUNADB_SECRET_KEY environment variable
// 5. Replace content.js with this file
