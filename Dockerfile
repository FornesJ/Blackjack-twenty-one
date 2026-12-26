# Use Node.js image to build the React app
FROM node:26-alpine AS build

# Set working directory
WORKDIR /app

# Copy
COPY black-jack/package.json black-jack/package-lock.json ./

# Install dependencies
RUN npm ci

# Copy the entire project
COPY black-jack/ .

# Build the React app
RUN npm run build

# Use Nginx to serve the build files
FROM nginx:alpine

# Copy the built files from the previous step
COPY --from=build /app/dist /usr/share/nginx/html

# Copy the custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 3000
EXPOSE 3000

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]