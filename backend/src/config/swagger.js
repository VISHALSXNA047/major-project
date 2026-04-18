const swaggerJsdoc = require('swagger-jsdoc');
const config = require('../config');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'College ERP SaaS API',
      version: '1.0.0',
      description: 'Enterprise-level backend for College ERP',
    },
    servers: [
      {
        url: `http://localhost:${config.port}/api/v1`,
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/modules/**/*.routes.js', './src/modules/**/*.model.js'], // Files containing annotations
};

const specs = swaggerJsdoc(options);

module.exports = specs;
