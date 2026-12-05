# The version matches @playwright/test in package.json: the image carries that version's browsers.
FROM mcr.microsoft.com/playwright:v1.65.2-noble
WORKDIR /e2e
COPY package.json ./
RUN npm install --no-audit --no-fund
COPY . .
CMD ["npx", "playwright", "test"]
