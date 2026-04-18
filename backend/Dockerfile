FROM node:18-alpine

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install --production

COPY . .

# Set non-root user for security
RUN chown -R node:node /usr/src/app
USER node

EXPOSE 5000

CMD ["node", "src/server.js"]
