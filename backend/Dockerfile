# Use LTS version of Node.js
FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm install --production

# Bundle app source
COPY . .

# Set permissions
RUN chown -R node:node /usr/src/app
USER node

# Expose port
EXPOSE 5000

# Start application
CMD ["node", "src/server.js"]
