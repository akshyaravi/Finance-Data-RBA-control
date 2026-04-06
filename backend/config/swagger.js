const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Finance Data & Access Control API',
      version: '1.0.0',
      description: 'A secure backend for managing financial records with role-based access control (Admin, Analyst, Viewer).',
      contact: {
        name: 'Backend Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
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
  apis: ['./routes/*.js', './models/*.js'], // Path to the API docs http://localhost:5000/api-docs
};

const specs = swaggerJsdoc(options);

module.exports = specs;
