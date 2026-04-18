const swaggerJsdoc = require('swagger-jsdoc');
const config = require('../config');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'College ERP SaaS API',
      version: '1.0.0',
      description: 'Enterprise-level API for a College ERP SaaS Platform',
    },
    servers: [
      {
        url: `http://localhost:${config.port}/api/v1`,
      },
    ],
  },
  apis: ['./src/modules/**/*.routes.js'], // Pointing to route files for documentation
};

const specs = swaggerJsdoc(options);
module.exports = specs;
