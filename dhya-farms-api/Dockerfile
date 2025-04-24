#Use official Node.js image with specific version
FROM node:22-alpine3.19
 
#Set working directory
WORKDIR /app

#Set environment variables
ENV NODE_ENV=develop
ENV DATABASE_URL="postgresql://postgres:root@host.docker.internal:5432/dhya_farms_db"
ENV JWT_SECRET="supersecret"
ENV PORT=3000
 
#Copy package.json first
COPY package*.json ./

#Copy source files
COPY . .

# Install build dependencies and npm packages
RUN apk add --no-cache python3 make g++ \
    && npm install \
    && npm rebuild bcrypt --build-from-source
 
#Generate Prisma client
ENV PRISMA_GENERATE_SKIP_AUTOINSTALL=1
RUN npx prisma generate

#Run migrations and seed the database
RUN node node_modules/prisma/build/index.js migrate dev --name init
RUN node ./node_modules/prisma/build/index.js db seed
 
#Expose port
EXPOSE 3000
 
#Start the server
CMD ["node", "server.js"]