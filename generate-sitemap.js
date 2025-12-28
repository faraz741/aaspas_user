const generateSitemap = require('./generateSitemap'); // Importing generateSitemap function

// Call the function to generate the sitemap
generateSitemap().then(() => {
  console.log('Sitemap generated successfully!');
}).catch((err) => {
  console.error('Error generating sitemap:', err);
});