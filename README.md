# Shopify Serverless Auth

This project provides a Serverless backend (AWS Lambda, API Gateway, DynamoDB) to handle the OAuth authentication flow for a Shopify App.

## Features
- **`GET /auth`**: Redirects the user to the Shopify app authorization page to install the app.
- **`GET /auth/callback`**: Handles the callback from Shopify after the user grants permissions. Exchanges the temporary `code` for a permanent `access_token` and stores it securely in DynamoDB using the `shop` domain as the primary key.

## Prerequisites
- Node.js (>= 20.x)
- AWS CLI configured with your credentials (`aws configure`)
- Serverless Framework (`npm install -g serverless`)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Environment Variables: Configure these variables in a `.env` file or pass them via your CI/CD pipeline:
   ```env
   SHOPIFY_CLIENT_ID=your_shopify_client_id
   SHOPIFY_CLIENT_SECRET=your_shopify_client_secret
   SHOPIFY_REDIRECT_URI=https://<your-api-id>.execute-api.ap-southeast-1.amazonaws.com/auth/callback
   ```

## Deployment

Deploy the project to AWS:
```bash
serverless deploy
```

**Pro tip**: You won't know the exact API Gateway URL before the first deployment. Run `serverless deploy` once to get the base URL, then update your `SHOPIFY_REDIRECT_URI` environment variable with the new `/auth/callback` endpoint, and run `serverless deploy` one more time to update the Lambda configuration.

## Usage Guide

1. Go to your **Shopify Partner Dashboard** -> Select your App -> **App setup**.
2. Under **App URL**, enter the URL for the `/auth` endpoint (e.g., `https://<your-api-id>.execute-api.ap-southeast-1.amazonaws.com/auth`).
3. Under **Allowed redirection URL(s)**, add the URL for the `/auth/callback` endpoint (e.g., `https://<your-api-id>.execute-api.ap-southeast-1.amazonaws.com/auth/callback`).
4. Install the App on any Development Store. If successful, the screen will display "App installed successfully!" and the `access_token` will be securely stored in your DynamoDB table.
