FROM node:24-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts --no-audit --no-fund && mkdir /data && chown node /data
COPY *.mjs *.html *.css order.json invoice-demo.pdf ./
ENV DB_FILE=/data/buyer.sqlite
USER node
RUN npm test
EXPOSE 8080
CMD ["npm","start"]
