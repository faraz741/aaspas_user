const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Base URL of your API
const apiUrl = 'https://your-backend-api.com/api';

// Website base URL
const baseUrl = 'https://aaspas.app';

// Function to fetch data
async function fetchData(endpoint) {
  try {
    const response = await axios.get(`${endpoint}`);
    return response;
  } catch (error) {
    console.error(`Error fetching ${endpoint}:`, error);
    return [];
  }
}

// Function to generate sitemap
async function generateSitemap() {
  // Fetch categories, items, and karigars
  const categories = await fetchData('https://api-246icbhmiq-uc.a.run.app/user/getUserCategoriess');
  const items = await fetchData('https://api-246icbhmiq-uc.a.run.app/admin/getAllItemss');
  const karigars = await fetchData('https://api-246icbhmiq-uc.a.run.app/user/getUserCategoriess');

  // Start the sitemap XML
  let sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  sitemap += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  // Home Page
  sitemap += `  <url>\n    <loc>${baseUrl}/</loc>\n    <priority>1.0</priority>\n  </url>\n`;

  // Search Page
  sitemap += `  <url>\n    <loc>${baseUrl}/search</loc>\n    <priority>0.9</priority>\n  </url>\n`;

  // Dynamically add shops routes based on categories, items, and karigars
  categories.items.forEach((category) => {
    sitemap += `  <url>\n    <loc>${baseUrl}/shops/category/${category.category_image}/${category._id}?image=${category.category_name}</loc>\n    <priority>0.8</priority>\n  </url>\n`;
  });

  items.items.forEach((item) => {
    sitemap += `  <url>\n    <loc>${baseUrl}/shops/item/${item.item_name}/${item._id}</loc>\n    <priority>0.8</priority>\n  </url>\n`;
  });

  karigars.items.forEach((karigar) => {
    if(karigar.type == 'Karigar'){
        sitemap += `  <url>\n    <loc>${baseUrl}/shops/karigar/${karigar.category_image}/${karigar._id}?image=${karigar.category_name}</loc>\n    <priority>0.8</priority>\n  </url>\n`;
    }
  });

  // Close the sitemap XML
  sitemap += `</urlset>`;

  // Save the sitemap to a file
  fs.writeFileSync(path.join(__dirname, 'sitemap.xml'), sitemap, 'utf8');
  console.log('Sitemap generated successfully!');
}

// Call the function to generate the sitemap
module.exports = generateSitemap;